'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type ProductItem = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  mrp: number;
  stock: number;
  category: string;
};

type OrderItem={
  _id:string;
  orderNo:string;
  status:string;
  createdAt:string;
  estimatedDelivery?:string;
  carrier?:string;
  trackingNo?:string;
  isGiftWrapped?:boolean;
  giftMessage?:string;
  total:number;
  address:{name:string,phone:string,line:string,city:string,state:string,pin:string};
  payment:{status:string};
  items:{name:string,qty:number,size?:string,colour?:string}[];
};

const stages=['Processing','Packed','Shipped','Out for delivery','Delivered'];
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders'>('overview');

  const [products,setProducts]=useState<ProductItem[]>([]);
  const [orders,setOrders]=useState<OrderItem[]>([]);
  const [notice,setNotice]=useState('');
  const [saving,setSaving]=useState(false);
  const [stats,setStats]=useState({totalOrders:0,totalSales:0});

  async function api(path:string,method='GET',body?:object){
    const response=await fetch(API_BASE+'/api/v1/'+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
    if(response.status===401||response.status===403){handleLogout();throw Error('Please sign in as admin.')}
    if(response.status===204)return;
    const data=await response.json();
    if(!response.ok) throw Error(data.error || 'Unable to save');
    return data;
  }

  async function refresh(){
    try{
      const [o,p,stat]=await Promise.all([api('orders'),api('products?limit=48'),api('admin/stats')]);
      setOrders(o.orders);setStats(stat);
      setProducts(p.items.map((x:ProductItem & {category:{name:string}})=>({...x,category:x.category?.name||''})));
    }catch(e){setError((e as Error).message)}
  }

  useEffect(()=>{if(token)void refresh()},[token,activeTab]);

  async function saveOrder(e:React.FormEvent<HTMLFormElement>,o:OrderItem){
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    const status=fields.get('status');
    const carrier=fields.get('carrier');
    const trackingNo=fields.get('trackingNo');

    if(status==='Cancelled'&&!confirm('Cancel '+o.orderNo+' and return stock?'))return;
    setSaving(true);setNotice('');setError('');
    try{
      await api('orders/'+o._id+'/status','PATCH',{
        status,
        estimatedDelivery:fields.get('eta')||undefined,
        carrier: carrier ? String(carrier) : undefined,
        trackingNo: trackingNo ? String(trackingNo) : undefined,
      });
      setNotice('Updated '+o.orderNo);await refresh();
    }catch(e){setError((e as Error).message)}finally{setSaving(false)}
  }

  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Sarees');
  const [newProdStock, setNewProdStock] = useState('10');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('ss_admin_token');
    if (savedToken) setToken(savedToken);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data=await res.json();
      if(!res.ok||data.user?.role!=='admin'||!data.token)throw Error();
      setToken(data.token);localStorage.setItem('ss_admin_token',data.token);setPassword('');
    }catch{
      setError('Check your admin login and API connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('ss_admin_token');
  };

  async function handleAddProduct(e:React.FormEvent){
    e.preventDefault();
    try{
      const {categories}=await api('categories');
      const category=categories.find((c:{name:string})=>c.name===newProdCategory)?._id;
      await api('products','POST',{name:newProdName,category,price:Number(newProdPrice),mrp:Number(newProdPrice),stock:Number(newProdStock)});
      setShowAddModal(false);setNewProdName('');setNewProdPrice('');await refresh();
    } catch(e){alert((e as Error).message)}
  }

  async function handleDeleteProduct(id:string){
    if(!confirm('Remove this product from the shop?'))return;
    try{await api('products/'+id,'DELETE');await refresh()}catch(e){setError((e as Error).message)}
  }

  async function stock(p:ProductItem){
    const value=prompt('Available quantity for '+p.name,String(p.stock));
    if(value===null||!/^\d+$/.test(value))return;
    try{await api('products/'+p._id,'PATCH',{stock:Number(value)});await refresh()}catch(e){setError((e as Error).message)}
  }

  if (!token) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md border border-line bg-white p-8 shadow-md">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-plum">SHIVANI SILKS</h1>
            <p className="mt-1 text-sm text-muted">Admin Control Panel Login</p>
          </div>

          {error && <div className="mb-4 rounded bg-red-50 p-3 text-xs text-red-600">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-line p-2.5 text-sm outline-none focus:border-plum"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-line p-2.5 text-sm outline-none focus:border-plum"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-plum py-3 text-xs font-semibold tracking-widest text-white hover:bg-plum/90 disabled:opacity-50"
            >
              {loading ? 'LOGGING IN...' : 'LOG IN TO ADMIN PANEL'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold text-plum md:text-3xl">Admin Dashboard</h1>
          <p className="text-sm text-muted">Manage products, orders, and store inventory</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="border border-line px-4 py-2 text-xs font-semibold text-plum hover:bg-plum hover:text-white">
            View Store
          </Link>
          <button
            onClick={handleLogout}
            className="bg-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="mb-6 flex gap-2 border-b border-line">
        <button
          onClick={() => setActiveTab('overview')}
          className={`border-b-2 px-5 py-2.5 text-sm font-semibold ${
            activeTab === 'overview' ? 'border-plum text-plum' : 'border-transparent text-muted hover:text-charcoal'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`border-b-2 px-5 py-2.5 text-sm font-semibold ${
            activeTab === 'products' ? 'border-plum text-plum' : 'border-transparent text-muted hover:text-charcoal'
          }`}
        >
          Products ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`border-b-2 px-5 py-2.5 text-sm font-semibold ${
            activeTab === 'orders' ? 'border-plum text-plum' : 'border-transparent text-muted hover:text-charcoal'
          }`}
        >
          Orders ({orders.length})
        </button>
      </div>

      {error&&<p role="alert" className="my-4 text-red-800">{error}</p>}
      {notice&&<p role="status" className="my-4 text-green-800">{notice}</p>}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="border border-line bg-white p-5">
              <span className="text-xs uppercase text-muted">Total Revenue</span>
              <p className="mt-1 text-2xl font-bold text-plum">₹{stats.totalSales.toLocaleString('en-IN')}</p>
            </div>
            <div className="border border-line bg-white p-5">
              <span className="text-xs uppercase text-muted">Total Orders</span>
              <p className="mt-1 text-2xl font-bold text-plum">{stats.totalOrders}</p>
            </div>
            <div className="border border-line bg-white p-5">
              <span className="text-xs uppercase text-muted">Total Products</span>
              <p className="mt-1 text-2xl font-bold text-plum">{products.length}</p>
            </div>
            <div className="border border-line bg-white p-5">
              <span className="text-xs uppercase text-muted">Stock Items</span>
              <p className="mt-1 text-2xl font-bold text-[#2f7a4d]">{products.reduce((n,p)=>n+p.stock,0)}</p>
            </div>
          </div>

          <div className="border border-line bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-plum">Recent Orders</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-ivory/50 text-xs font-semibold uppercase text-muted">
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0,5).map((o) => (
                    <tr key={o.orderNo} className="border-b border-line hover:bg-ivory/20">
                      <td className="p-3 font-semibold text-plum">{o.orderNo}</td>
                      <td className="p-3">{o.address.name}</td>
                      <td className="p-3 font-medium">₹{o.total.toLocaleString()}</td>
                      <td className="p-3">
                        <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3 text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-plum">Product Management</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gold px-4 py-2 text-xs font-bold tracking-wider text-charcoal hover:bg-[#e6bb82]"
            >
              + ADD NEW PRODUCT
            </button>
          </div>

          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-ivory/50 text-xs font-semibold uppercase text-muted">
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">MRP</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b border-line hover:bg-ivory/20">
                    <td className="p-3 font-medium">{p.name}</td>
                    <td className="p-3 text-muted">{p.category}</td>
                    <td className="p-3 font-semibold text-plum">₹{p.price.toLocaleString()}</td>
                    <td className="p-3 text-muted line-through">₹{p.mrp.toLocaleString()}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.stock} left <button className="underline" onClick={()=>stock(p)}>Edit</button>
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteProduct(p._id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab==='orders' && <section className="space-y-4">
        <button onClick={refresh} className="font-semibold text-plum underline">Refresh orders</button>
        {!orders.length&&<p>No orders to show.</p>}
        {orders.map(o=>{
          const next=stages[stages.indexOf(o.status)+1];
          const closed=['Cancelled','Delivered'].includes(o.status);
          return <article key={o._id+o.status+o.estimatedDelivery} className="border border-line bg-white p-5 rounded shadow-sm space-y-2">
            <div className="flex justify-between items-start">
              <h2 className="text-lg font-bold text-plum">{o.orderNo} · {o.status}</h2>
              {o.isGiftWrapped && <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded font-semibold">🎁 Gift Wrapped</span>}
            </div>
            <p className="text-sm">{new Date(o.createdAt).toLocaleDateString('en-IN')} · ₹{o.total} · Payment {o.payment.status}</p>
            {o.giftMessage && <p className="text-xs bg-amber-50 p-2 rounded text-amber-900 border border-amber-200">Message: "{o.giftMessage}"</p>}
            <p className="my-2 text-sm">{o.items.map(i=>[i.name,i.colour,i.size,'× '+i.qty].filter(Boolean).join(' ')).join(', ')}</p>
            <p className="text-sm text-stone-600">{Object.values({name:o.address.name,phone:o.address.phone,line:o.address.line,city:o.address.city,state:o.address.state,pin:o.address.pin}).join(', ')}</p>

            {!closed&&<form onSubmit={e=>saveOrder(e,o)} className="mt-4 pt-3 border-t border-line flex flex-wrap items-end gap-3 text-sm">
              <label>Status<select name="status" defaultValue={o.status} className="block border border-line p-2 mt-1">
                <option>{o.status}</option>{next&&<option>{next}</option>}<option>Cancelled</option>
              </select></label>

              <label>Courier Carrier<input className="block border border-line p-2 mt-1 text-sm" placeholder="Delhivery" name="carrier" defaultValue={o.carrier || 'Delhivery'}/></label>
              <label>AWB Tracking No<input className="block border border-line p-2 mt-1 text-sm" placeholder="AWB123456" name="trackingNo" defaultValue={o.trackingNo || ''}/></label>
              <label>Estimated delivery<input className="block border border-line p-2 mt-1 text-sm" type="date" name="eta" defaultValue={o.estimatedDelivery}/></label>

              <button disabled={saving} className="bg-plum px-5 py-2 text-white font-medium hover:bg-plum/90">Save Update</button>
            </form>}
          </article>
        })}
      </section>}

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/60 p-4">
          <div className="w-full max-w-md border border-line bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-plum">Add New Product</h3>
              <button onClick={() => setShowAddModal(false)} className="text-xl font-bold text-muted">✕</button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Kanchipuram Brocade Silk Saree"
                  className="w-full border border-line p-2.5 outline-none focus:border-plum"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="9999"
                    className="w-full border border-line p-2.5 outline-none focus:border-plum"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Initial Stock *</label>
                  <input
                    type="number"
                    required
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    placeholder="10"
                    className="w-full border border-line p-2.5 outline-none focus:border-plum"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Category</label>
                <select
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value)}
                  className="w-full border border-line p-2.5 outline-none focus:border-plum"
                >
                  <option value="Sarees">Sarees</option>
                  <option value="Sudithar">Sudithar</option>
                  <option value="Kids Wear">Kids Wear</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-gold py-3 text-xs font-bold tracking-wider text-charcoal hover:bg-[#e6bb82]"
                >
                  SAVE PRODUCT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
