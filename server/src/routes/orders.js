import { rateLimit } from 'express-rate-limit';
const indiaDay = (time=Date.now()) => new Date(time+19800000).toISOString().slice(0,10);
function estimate(time){
  let remaining=5;
  while(remaining){
    time+=86400000;
    const weekday=new Date(time+19800000).getUTCDay();
    if(weekday>0 && weekday<6) remaining--;
  }
  return indiaDay(time);
}
import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { checkoutAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { findValidCoupon } from './coupons.js';
import { restoreStock } from '../utils/stock.js';
import { sendWhatsAppNotification } from '../utils/whatsapp.js';
import { sendEmailReceipt, sendOrderStatusEmail } from '../utils/email.js';
import { getCarrierTrackingUrl } from '../utils/shipping.js';

const router = Router();
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const FREE_SHIPPING_FROM = 1999, SHIPPING_FEE = 99, GIFT_WRAP_FEE = 50;

const createSchema = z.object({
  items: z.array(z.object({
    productId: oid, qty: z.number().int().min(1).max(10),
    size: z.string().trim().max(10).optional(), colour: z.string().trim().max(30).optional(),
  })).min(1).max(30),
  address: z.object({
    name: z.string().trim().min(2).max(80), phone: z.string().regex(/^[6-9]\d{9}$/),
    line: z.string().trim().min(5).max(200), city: z.string().trim().min(2).max(60),
    state: z.string().trim().min(2).max(60), pin: z.string().regex(/^[1-9]\d{5}$/),
  }),
  paymentMethod: z.enum(['online', 'cod']),
  coupon: z.string().trim().max(20).optional(),
  isGiftWrapped: z.boolean().optional(),
  giftMessage: z.string().trim().max(200).optional(),
});


router.post('/', checkoutAuth, validate(createSchema), asyncHandler(async (req, res) => {
  const { items, address, paymentMethod, coupon, isGiftWrapped, giftMessage } = req.body;
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: ids }, active: true });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines = items.map((i) => {
    const p = byId.get(i.productId);
    if (!p) throw new HttpError(400, 'A product in your bag is no longer available');
    if (p.sizes.length && !p.sizes.includes(i.size)) throw new HttpError(400, `Choose a valid size for ${p.name}`);
    return { product: p._id, name: p.name, price: p.price, qty: i.qty, size: i.size, colour: i.colour };
  });
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  let discount = 0, code;
  if (coupon) {
    const c = await findValidCoupon(coupon, subtotal);
    discount = Math.round((subtotal * c.pct) / 100); code = c.code;
  }
  const shipping = subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const giftWrapFee = isGiftWrapped ? GIFT_WRAP_FEE : 0;
  const total = subtotal - discount + shipping + giftWrapFee;

  const reserved = [];
  for (const l of lines) {
    const r = await Product.updateOne({ _id: l.product, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
    if (r.modifiedCount !== 1) {
      await restoreStock(reserved);
      throw new HttpError(409, `Sorry, ${l.name} does not have enough stock`);
    }
    reserved.push(l);
  }
  try {
    const order = await Order.create({
      user: req.user._id, orderNo: `SS${Date.now().toString().slice(-8)}${crypto.randomInt(10, 99)}`,
      estimatedDelivery:estimate(Date.now()), history:[{status:"Processing",at:new Date().toISOString()}],
      items: lines, address, subtotal, discount, shipping, isGiftWrapped: !!isGiftWrapped, giftWrapFee, giftMessage: giftMessage || '',
      total, coupon: code,
      payment: { method: paymentMethod, status: paymentMethod === 'cod' ? 'cod' : 'pending' },
    });

    // Send notifications asynchronously
    sendWhatsAppNotification({
      phone: address.phone,
      orderNo: order.orderNo,
      status: 'Order Placed (Processing)'
    }).catch(() => {});

    if (req.user?.email) {
      sendEmailReceipt({
        email: req.user.email,
        orderNo: order.orderNo,
        items: lines,
        total: order.total,
        shippingAddress: address,
        isGiftWrapped: !!isGiftWrapped,
        giftMessage: giftMessage || ''
      }).catch(() => {});
    }

    res.status(201).json({ order });
  } catch (e) {
    await restoreStock(reserved);
    throw e;
  }
}));

router.post('/track', rateLimit({windowMs:60000,limit:20}), validate(z.object({
  orderNo:z.string().trim().toUpperCase().regex(/^SS[0-9]{10}$/),
  phone:z.string().trim().regex(/^[6-9][0-9]{9}$/)
})), asyncHandler(async(req,res)=>{
  const o=await Order.findOne({orderNo:req.body.orderNo,'address.phone':req.body.phone});
  if(!o) throw new HttpError(404,'Check your order number and phone number.');
  const history=o.history || [{status:'Processing',at:o.createdAt}];
  if(history.at(-1)?.status!==o.status) history.push({status:o.status,at:o.updatedAt});
  const trackingUrl = getCarrierTrackingUrl(o.carrier, o.trackingNo);

  res.set('Cache-Control','no-store').json({
    orderNo:o.orderNo,status:o.status,history,
    payment:o.payment.status,estimatedDelivery:o.estimatedDelivery || estimate(Date.parse(o.createdAt)),
    carrier: o.carrier || 'Delhivery',
    trackingNo: o.trackingNo || null,
    trackingUrl,
    isGiftWrapped: !!o.isGiftWrapped,
    giftMessage: o.giftMessage || '',
    items:o.items.map(({name,qty})=>({name,qty}))
  });
}));

router.get('/mine', requireAuth, asyncHandler(async (req, res) =>
  res.json({ orders: await Order.find({ user: req.user._id }).sort('-createdAt') })));

router.get('/', requireAdmin, asyncHandler(async (req, res) => {
  const status = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  res.json({ orders: await Order.find(status).populate('user', 'name email').sort('-createdAt').limit(200) });
}));

router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  oid.parse(req.params.id);
  const o = await Order.findById(req.params.id);
  if (!o || (o.user.toString() !== req.user.id && req.user.role !== 'admin')) throw new HttpError(404, 'Order not found');
  res.json({ order: o });
}));

router.patch('/:id/status', requireAdmin, validate(z.object({
  status: z.enum(ORDER_STATUSES),
  estimatedDelivery: z.iso.date().optional(),
  carrier: z.string().trim().max(50).optional(),
  trackingNo: z.string().trim().max(50).optional(),
})), asyncHandler(async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) throw new HttpError(404, 'Order not found');
  const {status, estimatedDelivery, carrier, trackingNo}=req.body;
  if(['Delivered','Cancelled'].includes(o.status)) throw new HttpError(409,'Order already closed');
  if(status!==o.status && status!=='Cancelled' && ORDER_STATUSES.indexOf(status)!==ORDER_STATUSES.indexOf(o.status)+1)
    throw new HttpError(409,'Choose the next delivery step');
  if(status!==o.status && status!=='Cancelled' && o.payment.method==='online' && o.payment.status!=='paid')
    throw new HttpError(409,'Payment has not been verified');
  if(estimatedDelivery && estimatedDelivery<indiaDay() && estimatedDelivery!==o.estimatedDelivery)
    throw new HttpError(400,'Choose today or a later date');

  o.estimatedDelivery=estimatedDelivery || o.estimatedDelivery || estimate(Date.parse(o.createdAt));
  if (carrier) o.carrier = carrier;
  if (trackingNo) o.trackingNo = trackingNo;

  o.history ||= [{status:'Processing',at:o.createdAt}];
  if(status!==o.status) o.history.push({status,at:new Date().toISOString()});
  o.status=status;
  await o.save();
  if(status==='Cancelled') await restoreStock(o.items);

  // Send WhatsApp & Email updates
  if (o.address?.phone) {
    sendWhatsAppNotification({
      phone: o.address.phone,
      orderNo: o.orderNo,
      status: o.status
    }).catch(() => {});
  }

  res.json({order:o});
}));

export default router;
