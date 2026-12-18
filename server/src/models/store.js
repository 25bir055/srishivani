import { randomBytes } from 'node:crypto';
import { query } from '../config/db.js';
import { HttpError } from '../utils/http.js';

const id = () => randomBytes(12).toString('hex');
const now = () => new Date().toISOString();
const refs = {user:'users', product:'products', category:'categories'};
const operators = {$ne:'<>',$gte:'>=',$lte:'<=',$gt:'>',$lt:'<'};
function path(key) {
  if (!/^[A-Za-z_]+(\.[A-Za-z_]+)*$/.test(key)) throw Error('Invalid field');
  return "'{" + key.replaceAll('.',',') + "}'";
}
function field(key) {
  if (key === '_id') return 'id';
  const expr = 'data #>> ' + path(key);
  return ['stock','price','mrp'].includes(key) ? '('+expr+')::numeric' : '('+expr+')';
}
function where(filter,args) {
  const bind = v => '$'+args.push(v instanceof Date ? v.toISOString() : typeof v==='boolean'?String(v):v);
  return Object.entries(filter).map(([k,v])=>{
    const col = field(k);
    if(k==='items.product') return "data->'items' @> "+bind(JSON.stringify([{product:v}]))+"::jsonb";
    if(k==='sizes') return "(data->'sizes') ? "+bind(v);
    if(v && typeof v==='object'){
      if(v.$in) return v.$in.length ? col+' IN ('+v.$in.map(bind).join(',')+')' : 'false';
      if(v.$regex) return col+' ~* '+bind(v.$regex);
      return Object.entries(v).map(([op,x])=>{
        if(!Object.hasOwn(operators,op)) throw Error('Invalid comparison');
        return col+' '+operators[op]+' '+bind(x);
      }).join(' AND ');
    }
    return col+' = '+bind(v);
  }).join(' AND ') || 'true';
}
function project(d,fields){
  if(!fields) return d;
  const keys=fields.split(' ');
  if(fields.startsWith('-')) { for(const k of keys) delete d[k.slice(1)]; return d; }
  return Object.fromEntries(['_id',...keys].map(k=>[k,d[k]]));
}
export function repository(table,defaults={}) {
  const name='silk.'+table;
  function document(data){
    if(!data) return null;
    if(data.expiresAt) data.expiresAt=new Date(data.expiresAt);
    const original=JSON.parse(JSON.stringify(data));
    Object.defineProperties(data,{
      id:{value:data._id},
      set:{value:patch=>Object.assign(data,patch)},
      toJSON:{value:()=>{const {passwordHash,resetTokenHash,resetTokenExpires,...safe}=data;return safe;}},
      save:{value:async()=>{
        if(table==='users') for(const a of data.addresses||[]) a._id??=id();
        const changes=Object.fromEntries(Object.entries(data).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(original[k])));
        const saved=await update({_id:data._id,updatedAt:original.updatedAt},changes);
        if(!saved) throw new HttpError(409,'Record changed. Refresh and retry.');
        data.updatedAt=saved.updatedAt;
      }}
    });
    return data;
  }
  function find(filter={},single=false){
    const joins=[];
    let order='',limit=single?' LIMIT 1':'',offset='',fields;
    return {
      select(s){fields=s;return this;},
      sort(s){
        const [key,dir]=typeof s==='string'?[s.replace(/^-/,'') ,s.startsWith('-')?-1:1]:Object.entries(s)[0];
        order=' ORDER BY '+field(key)+(dir===-1?' DESC':' ASC')+', id';return this;
      },
      limit(n){limit=' LIMIT '+Number(n);return this;},
      skip(n){offset=' OFFSET '+Number(n);return this;},
      populate(k,f){joins.push([k,f]);return this;},
      async run(){
        const args=[];
        const rows=await query('SELECT data FROM '+name+' WHERE '+where(filter,args)+order+limit+offset,args);
        const docs=rows.map(r=>document(project(r.data,fields)));
        for(const [k,f] of joins){
          const records=await repository(refs[k]).find({_id:{$in:[...new Set(docs.map(d=>d[k]))]}}).select(f);
          const map=new Map(records.map(r=>[r.id,r]));
          for(const d of docs) d[k]=map.get(d[k])||null;
        }
        return single?docs[0]||null:docs;
      },
      then(ok,fail){return this.run().then(ok,fail);}
    };
  }
  async function create(input){
    const d={...structuredClone(defaults),...input,_id:id(),createdAt:now(),updatedAt:now()};
    if(d.code) d.code=d.code.toUpperCase();
    await query('INSERT INTO '+name+' (id,data) VALUES ($1,$2::jsonb)',[d._id,JSON.stringify(d)]);
    return document(d);
  }
  async function update(filter,patch,options={}){
    if(options.upsert) return (await find(filter,true)) || create(patch);
    const args=[];
    let expr='data';
    for(let [k,v] of Object.entries({...patch.$set||patch,updatedAt:now()})){
      if(k==='$inc') continue;
      if(k==='code') v=v.toUpperCase();
      expr=v===undefined?'('+expr+' #- '+path(k)+')':'jsonb_set('+expr+','+path(k)+',$'+args.push(JSON.stringify(v))+'::jsonb)';
    }
    if(patch.$inc) expr="jsonb_set("+expr+",'{stock}',to_jsonb((data->>'stock')::int + $"+args.push(patch.$inc.stock)+"::int))";
    const rows=await query('UPDATE '+name+' SET data='+expr+' WHERE '+where(filter,args)+' RETURNING data',args);
    return document(rows[0]?.data);
  }
  return {find,findOne:f=>find(f,true),findById:_id=>find({_id},true),create,exists:f=>find(f,true),
    findOneAndUpdate:update,findByIdAndUpdate:(_id,p)=>update({_id},p),
    updateOne:async(f,p)=>({modifiedCount:(await update(f,p))?1:0}),
    async findByIdAndDelete(key){return document((await query('DELETE FROM '+name+' WHERE id=$1 RETURNING data',[key]))[0]?.data);},
    async countDocuments(filter){const args=[];return (await query('SELECT count(*)::int AS n FROM '+name+' WHERE '+where(filter,args),args))[0].n;}
  };
}
