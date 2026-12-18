'use client';
import { useState, useEffect } from 'react';

const steps=['Processing','Packed','Shipped','Out for delivery','Delivered'];
const label=(s:string)=>s==='Processing'?'Order placed':s;
const date=(s:string)=>new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'});
type Tracking={orderNo:string,status:string,estimatedDelivery:string,payment:string,items:{name:string,qty:number}[],history:{status:string,at:string}[]};

export default function Track(){
  const [id,setId]=useState('');
  const [result,setResult]=useState<Tracking>();
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{setId(new URLSearchParams(location.search).get('order')||'')},[]);
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const phone=new FormData(e.currentTarget).get('phone');
    setBusy(true);setError('');setResult(undefined);
    try{
      const res=await fetch((process.env.NEXT_PUBLIC_API_URL||'http://localhost:5000')+'/api/v1/orders/track',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderNo:id,phone})});
      if(!res.ok) throw Error(res.status===429?'Please wait a minute and try again.':res.status>=500?'Tracking temporarily unavailable.':'Check the order number and phone number used at checkout.');
      setResult(await res.json());
    }catch(err){setError(err instanceof TypeError?'Unable to reach the store. Please retry.':(err as Error).message)}
    finally{setBusy(false)}
  }
  const closed=result?.status==='Cancelled'||result?.status==='Delivered';
  return <main className="mx-auto max-w-3xl px-5 py-12 text-charcoal">
    <h1 className="font-display text-4xl text-plum">Track your order</h1>
    <p className="mt-2 text-sm text-muted">Use the number on your confirmation and the mobile number entered at checkout.</p>
    <form onSubmit={submit} className="my-7 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
      <label className="text-sm">Order number<input required value={id} onChange={e=>setId(e.target.value.toUpperCase())} placeholder="SS1234567890" className="mt-2 w-full border border-line bg-white p-3"/></label>
      <label className="text-sm">Mobile number<input required type="tel" inputMode="numeric" name="phone" pattern="[6-9][0-9]{9}" placeholder="10 digits" className="mt-2 w-full border border-line bg-white p-3"/></label>
      <button disabled={busy} className="bg-plum px-6 py-3 text-white">{busy?'Checking…':result?'Refresh':'Track order'}</button>
    </form>
    {error&&<p role="alert" className="text-red-800">{error}</p>}
    {result&&<section aria-live="polite" className="border border-line bg-white">
      <div className="bg-plum p-6 text-white">
        <p className="text-sm">{result.orderNo} · {result.payment==='cod'?'Cash on delivery':'Payment '+result.payment}</p>
        <h2 className="my-2 font-display text-3xl">{label(result.status)}</h2>
        {closed?<p>{date(result.history[result.history.length-1].at)}</p>:<p>Estimated delivery · {date(result.estimatedDelivery)} {result.estimatedDelivery<new Date(Date.now()+19800000).toISOString().slice(0,10)&&' · Awaiting a revised date'}</p>}
      </div>
      <div className="p-6">{result.items.map((i,n)=><p key={n}>{i.name} × {i.qty}</p>)}
      <ol className="mt-6 border-t border-line pt-5">{(result.status==='Cancelled'?result.history.map(h=>h.status):steps).map(s=>{
        const event=result.history.find(h=>h.status===s);
        const done=!!event||steps.indexOf(s)<steps.indexOf(result.status);
        return <li key={s} aria-current={s===result.status?'step':undefined} className="flex items-center gap-3 py-3">
          <span className={'grid h-7 w-7 place-items-center rounded-full '+(done?'bg-plum text-white':'border border-line')}>{done?'✓':''}</span>
          <span className={s===result.status?'font-bold text-plum':'text-muted'}>{label(s)}</span>
          {event&&<time className="ml-auto text-sm" dateTime={event.at}>{date(event.at)}</time>}</li>
      })}</ol></div>
    </section>}
  </main>
}
