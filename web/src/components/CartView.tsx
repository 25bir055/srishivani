'use client';

import photoMap from '@/lib/photos.json';
const covers:Record<string,string> = Object.fromEntries(Object.entries(photoMap).map(([k,v])=>[k,v[0].url]));
covers['grey-handloom-saree']='/images/products/grey-handloom-saree/3.webp';
import Link from 'next/link';
import { useState } from 'react';
import { fill, formatPrice, placeholderBackground } from '@/lib/format';
import { MAX_QTY } from '@/lib/cartLogic';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';

const checkoutHeaders = () => {
  let key = sessionStorage.getItem('silkGuest');
  if (!key) { key = crypto.randomUUID(); sessionStorage.setItem('silkGuest',key); }
  return { 'Content-Type':'application/json', 'X-Guest-Key':key };
};
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export function CartView() {
  const { t } = useI18n();
  const { items, totals, setQty, remove, clear, ready } = useStore();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isGiftWrapped, setIsGiftWrapped] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [orderPlaced, setOrderPlaced] = useState<{
    id: string;
    eta: string;
    total: number;
    address: string;
    paymentMethod: string;
    paymentStatus: string;
  } | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Chennai');
  const [pincode, setPincode] = useState('600001');
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('online');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!ready) return <div className="h-64 animate-pulse bg-white/60" aria-busy="true" />;

  const giftWrapFee = isGiftWrapped ? 50 : 0;
  const grandTotal = totals.total + giftWrapFee;

  if (orderPlaced) {
    return (
      <div className="mx-auto max-w-lg border border-line bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#2f7a4d]/10 text-2xl text-[#2f7a4d]">
          ✓
        </div>
        <h2 className="text-2xl font-bold text-plum">Order Confirmed!</h2>
        <p className="mt-2 text-sm text-muted">Thank you for shopping with Shivani Silks.</p>

        <div className="my-6 rounded border border-line bg-ivory/50 p-4 text-left text-sm space-y-2">
          <div className="flex justify-between border-b border-line pb-2 font-medium">
            <span>Order Number:</span>
            <span className="font-semibold text-plum">{orderPlaced.id}</span>
          </div>
          <div className="flex justify-between border-b border-line py-2">
            <span>Payment Method:</span>
            <span className="font-semibold text-charcoal">{orderPlaced.paymentMethod}</span>
          </div>
          <div className="flex justify-between border-b border-line py-2">
            <span>Payment Status:</span>
            <span className={`font-semibold ${orderPlaced.paymentStatus.includes('PAID') ? 'text-[#2f7a4d]' : 'text-amber-700'}`}>
              {orderPlaced.paymentStatus}
            </span>
          </div>
          <div className="flex justify-between border-b border-line py-2">
            <span>Total Paid:</span>
            <span className="font-semibold text-plum">{formatPrice(orderPlaced.total)}</span>
          </div>
          <div className="pt-2">
            <span className="block text-muted">Delivery Address:</span>
            <span className="font-medium">{orderPlaced.address}</span>
          </div>
        </div>

        <p className="mb-4">Estimated delivery · {new Date(orderPlaced.eta).toLocaleDateString('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'})}</p>
        <Link className="inline-block px-6 py-3 font-semibold text-plum underline" href={'/track?order='+orderPlaced.id}>Track this order</Link>
        <Link href="/shop" onClick={() => setOrderPlaced(null)} className="inline-block bg-plum px-8 py-3 text-[13px] font-semibold tracking-[.12em] text-white">
          {t.c.continueShopping}
        </Link>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="border border-dashed border-line bg-white px-5 py-16 text-center">
        <h2 className="text-2xl text-plum">{t.cart.empty}</h2>
        <p className="mt-2 text-muted">{t.cart.emptyHelp}</p>
        <Link href="/shop" className="mt-6 inline-block bg-plum px-8 py-3 text-[13px] font-semibold tracking-[.12em] text-white">
          {t.c.continueShopping}
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      setError('Please fill in all delivery details.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      setError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setIsProcessing(true);

    const fullAddress = `${name}, ${address}, ${city} - ${pincode} (Ph: ${phone})`;
    let generatedOrderNo = '', eta = '';
    let savedTotal = grandTotal;

    // 1. CASH ON DELIVERY (COD)
    if (paymentMethod === 'cod') {
      try {
        const saved = await fetch(`${API_BASE}/api/v1/orders`, {
          method: 'POST',
          headers: checkoutHeaders(),
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, qty: i.qty, size: i.size, colour: i.colour })),
            address: { name, phone, line: address, city, state: 'Tamil Nadu', pin: pincode },
            paymentMethod: 'cod',
            isGiftWrapped,
            giftMessage: isGiftWrapped ? giftMessage : ''
          }),
        });
        if (!saved.ok) throw Error();
        const {order} = await saved.json();
        generatedOrderNo = order.orderNo; eta=order.estimatedDelivery;
        savedTotal = order.total;
      } catch {
        setIsProcessing(false);
        setError('Could not save the order. Check the address and stock, then retry.');
        return;
      }

      clear();
      setIsProcessing(false);
      setShowCheckout(false);
      setOrderPlaced({
        id: generatedOrderNo, eta,
        total: savedTotal,
        address: fullAddress,
        paymentMethod: 'Cash on Delivery (COD)',
        paymentStatus: 'COD_PENDING',
      });
      return;
    }

    // 2. ONLINE PAYMENT (RAZORPAY STANDARD CHECKOUT)
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded && typeof window !== 'undefined' && !(window as any).Razorpay) {
      setIsProcessing(false);
      setError('Razorpay SDK failed to load. Please check internet connection.');
      return;
    }

    let backendOrderId = '';
    let razorpayOrderId = '';
    let keyId = '';
    let amountInPaise = Math.round(grandTotal * 100);

    try {
      const orderRes = await fetch(`${API_BASE}/api/v1/orders`, {
        method: 'POST',
        headers: checkoutHeaders(),
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty, size: i.size, colour: i.colour })),
          address: { name, phone, line: address, city, state: 'Tamil Nadu', pin: pincode },
          paymentMethod: 'online',
          isGiftWrapped,
          giftMessage: isGiftWrapped ? giftMessage : ''
        }),
      });

      if (orderRes.ok) {
        const orderData = await orderRes.json();
        backendOrderId = orderData.order._id;
        generatedOrderNo = orderData.order.orderNo; eta=orderData.order.estimatedDelivery;
        savedTotal = orderData.order.total;

        const rpRes = await fetch(`${API_BASE}/api/v1/payments/razorpay/order`, {
          method: 'POST',
          headers: checkoutHeaders(),
          body: JSON.stringify({ orderId: backendOrderId }),
        });

        if (rpRes.ok) {
          const rpData = await rpRes.json();
          keyId = rpData.keyId || keyId;
          razorpayOrderId = rpData.razorpayOrderId;
          amountInPaise = rpData.amount || amountInPaise;
        }
      }
    } catch (err) {
      setIsProcessing(false);
      setError('Unable to start payment. Your bag is saved.');
      return;
    }
    if (!razorpayOrderId || !keyId) {
      setIsProcessing(false);
      setError('Online payment unavailable. Your bag is saved.');
      return;
    }

    setIsProcessing(false);

    const options: any = {
      key: keyId,
      amount: amountInPaise,
      currency: 'INR',
      name: 'SHIVANI SILKS',
      description: `Purchase Payment - ${items.length} item(s)`,
      prefill: {
        name: name,
        contact: phone,
        email: 'customer@shivanisilks.com',
      },
      theme: {
        color: '#54283B',
      },
      handler: async function (response: any) {
        if (backendOrderId) {
          try {
            const verified = await fetch(`${API_BASE}/api/v1/payments/razorpay/verify`, {
              method: 'POST',
              headers: checkoutHeaders(),
              body: JSON.stringify({
                orderId: backendOrderId,
                razorpay_order_id: response.razorpay_order_id || razorpayOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (!verified.ok) throw Error();
          } catch {
            setError('Payment confirmation pending for ' + generatedOrderNo + '. Contact the shop before retrying.');
            return;
          }
        }

        clear();
        setShowCheckout(false);
        setOrderPlaced({
          id: generatedOrderNo, eta,
          total: savedTotal,
          address: fullAddress,
          paymentMethod: `Razorpay Payment (${response.razorpay_payment_id || 'ID Verified'})`,
          paymentStatus: 'PAID (Verified)',
        });
      },
      modal: {
        ondismiss: function () {
          setError('Payment cancelled by customer. Your cart items remain saved.');
        },
      },
    };

    if (razorpayOrderId && !razorpayOrderId.startsWith('order_test_')) {
      options.order_id = razorpayOrderId;
    }

    try {
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        setError(`Payment Failed: ${resp.error?.description || 'Transaction declined'}. Cart preserved for retry.`);
      });
      rzp.open();
    } catch (rzpErr) {
      setError('Could not open Razorpay checkout. Please try again.');
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="border border-line bg-white p-5">
        {items.map((i) => {
          const key = { productId: i.productId, size: i.size, colour: i.colour };
          return (
            <li key={`${i.productId}-${i.size}-${i.colour}`} className="grid grid-cols-[72px_1fr] gap-4 border-b border-line py-4 first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[84px_1fr_auto]">
              <Link href={`/product/${i.slug}`} className="aspect-[3/4] w-[72px] sm:w-[84px]" style={{ background: covers[i.slug] ? 'center / cover url('+covers[i.slug]+')' : i.slug === 'semi-taar-sky-blue' ? 'center / cover url(/images/products/semi-taar-sky-blue/3.webp)' : placeholderBackground(`${i.slug}0`) }} aria-label={i.name} />
              <div>
                <Link href={`/product/${i.slug}`} className="font-medium hover:text-plum">
                  {i.name}
                </Link>
                <div className="text-sm text-muted">
                  {[i.size && `${t.c.size}: ${i.size === 'Free size' ? t.c.freeSize : i.size}`, i.colour && `${t.c.colour}: ${i.colour}`].filter(Boolean).join(' · ')}
                </div>
                <div className="mt-2 flex items-center gap-4">
                  <div className="inline-flex border border-line">
                    <button aria-label="−" disabled={i.qty <= 1} onClick={() => setQty(key, i.qty - 1)} className="h-10 w-10 disabled:opacity-40">
                      −
                    </button>
                    <span className="grid w-9 place-items-center">{i.qty}</span>
                    <button aria-label="+" disabled={i.qty >= Math.min(MAX_QTY, i.stock)} onClick={() => setQty(key, i.qty + 1)} className="h-10 w-10 disabled:opacity-40">
                      +
                    </button>
                  </div>
                  <button onClick={() => remove(key)} className="min-h-10 text-sm text-plum underline">
                    {t.c.remove}
                  </button>
                </div>
              </div>
              <div className="col-start-2 font-semibold text-plum sm:col-start-3 sm:text-right">
                {formatPrice(i.price * i.qty)}
                {i.mrp > i.price && <s className="block text-[13px] font-normal text-muted">{formatPrice(i.mrp * i.qty)}</s>}
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="border border-line bg-white p-5">
        <h2 className="mb-3 text-xl text-plum">{t.cart.summary}</h2>
        <Row label={`${t.c.subtotal} (${fill(t.cart.items, { n: totals.count })})`} value={formatPrice(totals.subtotal)} />
        {totals.savings > 0 && <Row label={t.c.savings} value={`− ${formatPrice(totals.savings)}`} green />}
        <Row label={t.c.shipping} value={totals.shipping ? formatPrice(totals.shipping) : t.c.free} />
        {isGiftWrapped && <Row label="🎁 Gift Wrap Fee" value={formatPrice(50)} />}

        {/* Gift Wrapping Section */}
        <div className="my-3 border-t border-b border-line py-3 space-y-2">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isGiftWrapped}
              onChange={e => setIsGiftWrapped(e.target.checked)}
              className="rounded border-line text-plum focus:ring-plum"
            />
            <span className="font-semibold text-sm text-plum">🎁 Add Gift Wrapping (+₹50)</span>
          </label>
          {isGiftWrapped && (
            <textarea
              rows={2}
              maxLength={200}
              value={giftMessage}
              onChange={e => setGiftMessage(e.target.value)}
              placeholder="Enter gift message for recipient (optional)..."
              className="w-full text-xs border border-line p-2 rounded focus:outline-none focus:border-plum"
            />
          )}
        </div>

        <div className="mt-2 flex justify-between border-t border-line pt-3 text-lg font-semibold">
          <span>{t.c.total}</span>
          <span>{formatPrice(grandTotal)}</span>
        </div>
        <button type="button" onClick={() => setShowCheckout(true)} className="mt-4 min-h-12 w-full bg-plum text-[13px] font-semibold tracking-[.12em] text-white hover:bg-plum/90">
          PROCEED TO CHECKOUT
        </button>
        <Link href="/shop" className="mt-3 block text-center text-sm text-plum underline">
          {t.c.continueShopping}
        </Link>
      </aside>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/60 p-4">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto border border-line bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-xl font-bold text-plum">Delivery & Payment</h3>
                <p className="text-xs text-muted">SHIVANI SILKS Secure Checkout</p>
              </div>
              <button type="button" onClick={() => setShowCheckout(false)} className="text-xl font-bold text-muted hover:text-charcoal">
                ✕
              </button>
            </div>

            {error && <div className="mb-4 rounded bg-red-50 p-3 text-xs text-red-600 border border-red-200">{error}</div>}

            <form onSubmit={handlePlaceOrder} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium mb-1">Full Name *</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sundaram" className="w-full border border-line p-2.5 outline-none focus:border-plum" />
              </div>
              <div>
                <label className="block font-medium mb-1">Mobile Number (10 digits) *</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 9876543210" className="w-full border border-line p-2.5 outline-none focus:border-plum" />
              </div>
              <div>
                <label className="block font-medium mb-1">Flat / Street Address *</label>
                <textarea required rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Door No, Street Name, Area" className="w-full border border-line p-2.5 outline-none focus:border-plum" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">City / Town *</label>
                  <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Chennai" className="w-full border border-line p-2.5 outline-none focus:border-plum" />
                </div>
                <div>
                  <label className="block font-medium mb-1">PIN Code *</label>
                  <input type="text" required value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="6-digit PIN" className="w-full border border-line p-2.5 outline-none focus:border-plum" />
                </div>
              </div>

              <div className="pt-2">
                <label className="block font-medium mb-2">Select Payment Method</label>
                <div className="space-y-2">
                  <label className="flex items-start gap-3 rounded border border-plum/30 bg-ivory/30 p-3 cursor-pointer">
                    <input type="radio" name="payment" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="mt-0.5" />
                    <div>
                      <span className="block font-semibold text-plum">Razorpay Payment Gateway</span>
                      <span className="block text-xs text-muted">UPI (GPay/PhonePe), Credit/Debit Cards, Net Banking, Wallets</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 rounded border border-line p-3 cursor-pointer">
                    <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-0.5" />
                    <div>
                      <span className="block font-semibold text-charcoal">Cash on Delivery (COD)</span>
                      <span className="block text-xs text-muted">Pay in cash when order is delivered</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="border-t border-line pt-4 mt-4">
                <div className="flex justify-between text-base font-bold text-plum mb-4">
                  <span>Total Amount Payable:</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-gold py-3 text.sm font-bold tracking-wider text-charcoal hover:bg-[#e6bb82] disabled:opacity-50"
                >
                  {isProcessing ? 'PROCESSING ORDER...' : paymentMethod === 'online' ? 'PROCEED TO PAY (RAZORPAY)' : 'PLACE COD ORDER'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const Row = ({ label, value, green }: { label: string; value: string; green?: boolean }) => (
  <div className={`flex justify-between py-1.5 text-sm ${green ? 'text-[#2f7a4d]' : ''}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);
