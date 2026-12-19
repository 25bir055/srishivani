import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';

test('grey gallery and COD order through delivery',async t=>{
 Object.assign(process.env,{NODE_ENV:'test',DATABASE_URL:'memory',JWT_SECRET:'z'.repeat(40),GREY_HANDLOOM_STOCK:'3'});
 const {connectDb,disconnect}=await import('../src/config/db.js');
 const {default:app}=await import('../src/app.js');
 const {User}=await import('../src/models/User.js');
 const {addSemiTaar}=await import('../src/catalogue.js');
 await connectDb(); t.after(disconnect);
 await addSemiTaar();await addSemiTaar();
 const {product:p}=(await request(app).get('/api/v1/products/grey-handloom-saree')).body;
 assert.equal(p.price,1900);assert.equal(p.images.length,4);
 const admin=await User.create({email:'admin@example.com',role:'admin'});
 const auth='Bearer '+jwt.sign({sub:admin.id},process.env.JWT_SECRET);
 const changed=await request(app).patch('/api/v1/products/'+p._id).set('Authorization',auth).send({stock:4});
 assert.equal(changed.body.product.images.length,4);
 assert.equal(changed.body.product.colours[0].name,'Charcoal Grey');
 const {Order}=await import('../src/models/User.js').then(async () => import('../src/models/Order.js'));
 const r=await request(app).post('/api/v1/orders').set('X-Guest-Key',crypto.randomUUID()).send({items:[{productId:p.id||p._id,qty:1,size:'Free size'}],address:{name:'Demo',phone:'9876543210',line:'12 road',city:'Erode',state:'Tamil Nadu',pin:'638001'},paymentMethod:'online'});
 assert.equal(r.status,201);
 const {orderNo,_id,estimatedDelivery}=r.body.order;
 await Order.findOneAndUpdate({_id}, {'payment.status': 'paid'});
 assert.match(estimatedDelivery,/^\d{4}-\d{2}-\d{2}$/);
 const track=phone=>request(app).post('/api/v1/orders/track').send({orderNo,phone});
 assert.equal((await track('9999999999')).status,404);
 const patch=status=>request(app).patch('/api/v1/orders/'+_id+'/status').set('Authorization',auth).send({status,estimatedDelivery:'2099-01-02'});
 assert.equal((await patch('Delivered')).status,409);
 for(const status of ['Packed','Shipped','Out for delivery','Delivered']){
  assert.equal((await patch(status)).status,200);
  const {body}=await track('9876543210');
  assert.equal(body.status,status);assert.equal(body.estimatedDelivery,'2099-01-02');
  assert.equal(body.address,undefined);assert.equal(body.history.at(-1).status,status);
 }
 assert.equal((await patch('Cancelled')).status,409);
});
