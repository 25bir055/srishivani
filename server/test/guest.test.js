import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
test('guest checkout isolates order ownership between browser sessions',async t=>{
 Object.assign(process.env,{NODE_ENV:'test',DATABASE_URL:'memory',JWT_SECRET:'z'.repeat(40),RAZORPAY_KEY_ID:'demo',RAZORPAY_KEY_SECRET:'demo'});
 const {connectDb,disconnect}=await import('../src/config/db.js');
 const {default:app}=await import('../src/app.js');
 const {Product}=await import('../src/models/Product.js');
 await connectDb();
 t.after(disconnect);
 const p=await Product.create({name:'Demo',slug:'demo',price:100,mrp:120,stock:3});
 const key=crypto.randomUUID();
 const r=await request(app).post('/api/v1/orders').set('X-Guest-Key',key).send({items:[{productId:p.id,qty:1}],address:{name:'Demo',phone:'9876543210',line:'12 road',city:'Erode',state:'Tamil Nadu',pin:'638001'},paymentMethod:'online'});
 assert.equal(r.status,201);
 const verify=k=>request(app).post('/api/v1/payments/razorpay/verify').set('X-Guest-Key',k).send({orderId:r.body.order._id,razorpay_order_id:'o',razorpay_payment_id:'p',razorpay_signature:'s'});
 assert.equal((await verify(crypto.randomUUID())).status,404);
 assert.equal((await verify(key)).status,400);
});
