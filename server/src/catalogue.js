import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {connectDb,disconnect} from './config/db.js';
import {Product} from './models/Product.js';
import {Category} from './models/Category.js';

export async function addSemiTaar(){
  const item=JSON.parse(readFileSync(new URL('./semi-taar.json',import.meta.url),'utf8'));
  const stock=Number(process.env.SEMI_TAAR_STOCK || 0);
  if(!Number.isSafeInteger(stock)||stock<0) throw Error('Invalid SEMI_TAAR_STOCK');
  const category=await Category.findOneAndUpdate({slug:'sarees'},{name:'Sarees',slug:'sarees'},{upsert:true});
  const grey=JSON.parse(readFileSync(new URL('./grey.json',import.meta.url),'utf8'));
  grey.stock=Number(process.env.GREY_HANDLOOM_STOCK || 0);
  if(!Number.isSafeInteger(grey.stock)||grey.stock<0) throw Error('Invalid GREY_HANDLOOM_STOCK');
  await Product.findOneAndUpdate({slug:grey.slug},{...grey,category:category.id},{upsert:true});
  const photos=JSON.parse(readFileSync(new URL('./photos.json',import.meta.url),'utf8'));
  for(const [slug,images] of Object.entries(photos)){
    const product=await Product.findOne({slug});
    if(product && !product.images?.length){product.images=images;await product.save();}
  }
  return Product.findOneAndUpdate({slug:item.slug},{...item,category:category.id,stock},{upsert:true});
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  await connectDb();
  try { console.log('Catalogue ready:',(await addSemiTaar()).slug); }
  finally { await disconnect(); }
}
