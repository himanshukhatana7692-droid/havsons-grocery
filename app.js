const cfgOK=window.HAVSONS_SUPABASE_URL?.startsWith('https://')&&!window.HAVSONS_SUPABASE_URL.includes('PASTE_')&&window.HAVSONS_SUPABASE_ANON_KEY&&!window.HAVSONS_SUPABASE_ANON_KEY.includes('PASTE_');
const db=cfgOK?supabase.createClient(window.HAVSONS_SUPABASE_URL,window.HAVSONS_SUPABASE_ANON_KEY):null;
let all=[],basket=[],category='All';
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function load(){if(!db){document.querySelector('#products').innerHTML='<p class="muted">Website setup pending. Add your Supabase URL and public anon key in config.js, then run database/setup.sql.</p>';return}
const {data,error}=await db.from('products').select('*').eq('active',true).order('created_at',{ascending:false});
if(error){document.querySelector('#products').textContent='Could not load products. Check database setup.';return}all=data||[];draw();}
function draw(){const cats=['All',...new Set(all.map(p=>p.category).filter(Boolean))];document.querySelector('#categories').innerHTML=cats.map(c=>`<button class="chip ${c===category?'active':''}" onclick="pickCategory('${esc(c)}')">${esc(c)}</button>`).join('');
const q=document.querySelector('#search').value.toLowerCase();const list=all.filter(p=>(category==='All'||p.category===category)&&(`${p.name} ${p.category}`).toLowerCase().includes(q));
document.querySelector('#products').innerHTML=list.length?list.map(p=>`<article class="product"><img src="${esc(p.image_url||'https://placehold.co/500x400?text=Havsons')}" alt="${esc(p.name)}"><h3>${esc(p.name)}</h3><p>${esc(p.category||'Grocery')}</p><div class="price">${money(p.price)} ${p.unit?'/ '+esc(p.unit):''}</div><button onclick="add('${p.id}')">Add to basket</button></article>`).join(''):'<p class="muted">No products found in this category yet.</p>';}
window.pickCategory=c=>{category=c;draw()};window.add=id=>{const p=all.find(x=>x.id===id);if(p){basket.push(p);drawBasket()}};
function drawBasket(){document.querySelector('#cartcount').textContent=basket.length;document.querySelector('#basketitems').innerHTML=basket.length?basket.map((p,i)=>`<div class="basketrow"><span>${esc(p.name)}</span><b>${money(p.price)} <button type="button" onclick="removeItem(${i})">×</button></b></div>`).join(''):'Your basket is empty.';document.querySelector('#subtotal').textContent=money(basket.reduce((s,p)=>s+Number(p.price),0));}
window.removeItem=i=>{basket.splice(i,1);drawBasket()};
document.querySelector('#search').addEventListener('input',draw);
document.querySelector('#orderform').addEventListener('submit',async e=>{e.preventDefault();if(!db){alert('Website setup is not complete yet.');return}if(!basket.length){alert('Please add products first.');return}
const f=new FormData(e.target);const items=basket.map(p=>({product_id:p.id,name:p.name,price:Number(p.price),qty:1}));
const payload={customer_name:f.get('name'),phone:f.get('phone'),address:f.get('address'),payment_method:f.get('payment'),items,total:items.reduce((s,p)=>s+p.price,0),status:'New'};
const {error}=await db.from('orders').insert(payload);if(error){alert('Order could not be submitted. Please try again later.');return}alert('Order request submitted. The store will contact you to confirm.');basket=[];drawBasket();e.target.reset();});
load();