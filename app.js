import{ALL,fmt,parseEuro,totals,validQty}from'./calculations.js';
import*as db from'./database.js';
const $=s=>document.querySelector(s),qty={};
const day=t=>new Date(t).toLocaleDateString('en-CA');
const dmy=t=>day(t).split('-').reverse().join('.');
const dl=(el,t)=>el.innerHTML=[['Bankënotat',t.notes],['Monedhat',t.coins],['Totali',t.total],['Bakshishi (i përfshirë)',t.tip],['Pa bakshish',t.net]].map(([k,v])=>`<dt>${k}</dt><dd>${fmt(v)}</dd>`).join('');
function calc(){ALL.forEach(v=>$(`#o${v}`).value=fmt(v*(qty[v]||0)));
 const tip=parseEuro($('#tip').value),t=totals(qty,tip??0);dl($('#sum'),t);
 const bad=tip===null?'Shkruaj bakshishin si numër, p.sh. 27,00.':t.net<0?'Bakshishi nuk mund ta kalojë totalin.':ALL.some(v=>!validQty(qty[v]||0))?'Sasia duhet të jetë numër i plotë, jo negativ.':'';
 $('#err').textContent=bad;$('#save').disabled=!!bad||!t.total;return t}
function set(v,n){qty[v]=n;$(`#i${v}`).value=n;calc()}
ALL.forEach(v=>{const d=document.createElement('div');d.className='row';
 d.innerHTML=`<b>${fmt(v)}</b><button aria-label="Minus">−</button><input id="i${v}" type="number" min="0" value="0" aria-label="Sasia ${fmt(v)}"><button aria-label="Plus">+</button><output id="o${v}"></output>`;
 const[m,p]=d.querySelectorAll('button'),i=d.querySelector('input');
 m.onclick=()=>set(v,Math.max(0,(qty[v]||0)-1));p.onclick=()=>set(v,(qty[v]||0)+1);
 i.oninput=()=>{qty[v]=Number(i.value);calc()};i.onfocus=()=>i.select();$('#rows').append(d)});
function clear(){ALL.forEach(v=>set(v,0));$('#tip').value=$('#note').value='';calc()}
async function render(){const list=(await db.all()).sort((a,b)=>b.time-a.time);
 const today=list.filter(x=>day(x.time)===day(Date.now()));
 const q={};today.forEach(x=>ALL.forEach(v=>q[v]=(q[v]||0)+(x.qty[v]||0)));
 const t=totals(q,today.reduce((a,x)=>a+x.tip,0));$('#today').value=fmt(t.total);dl($('#stats'),t);
 $('#stats').insertAdjacentHTML('beforeend',`<dt>Numërime sot</dt><dd>${today.length}</dd>`);
 const f=$('#filter').value;$('#list').replaceChildren(...list.filter(x=>!f||day(x.time)===f).map(x=>{
  const s=totals(x.qty,x.tip),a=document.createElement('article');
  a.innerHTML=`<b>${dmy(x.time)} ${new Date(x.time).toTimeString().slice(0,5)}</b><dl></dl><p></p><p></p><button>Fshi</button>`;
  dl(a.querySelector('dl'),s);const[p,n]=a.querySelectorAll('p');
  p.textContent=ALL.filter(v=>x.qty[v]).map(v=>`${fmt(v)} × ${x.qty[v]}`).join(', ');n.textContent=x.note;
  a.querySelector('button').onclick=async()=>{if(confirm('Ta fshij këtë numërim?')){await db.remove(x.id);render()}};return a}));
 if(!$('#list').children.length)$('#list').textContent='Nuk ka numërime.'}
function go(id){document.querySelectorAll('main section').forEach(s=>s.hidden=s.id!==id);scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('#tip').oninput=calc;$('#filter').oninput=render;
$('#reset').onclick=()=>{if(confirm('Ta zbraz numërimin?'))clear()};
$('#save').onclick=async()=>{const t=calc();if($('#save').disabled||!confirm(`Ta ruaj ${fmt(t.total)}?`))return;
 $('#save').disabled=true;
 try{await db.put({id:crypto.randomUUID(),time:Date.now(),qty:{...qty},tip:t.tip,note:$('#note').value,verified:true});clear();await render();go('history')}
 catch{calc();$('#err').textContent='Ruajtja dështoi. Provo përsëri.'}};
$('#backup').onclick=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(await db.all())],{type:'application/json'}));a.download=`cash-count-${day(Date.now())}.json`;a.click()};
$('#restore').onchange=async e=>{try{const list=JSON.parse(await e.target.files[0].text());
 const ok=x=>typeof x.id==='string'&&Number.isFinite(x.time)&&x.qty&&ALL.every(v=>validQty(x.qty[v]||0))&&Number.isInteger(x.tip)&&x.tip>=0&&totals(x.qty,x.tip).net>=0;
 if(!Array.isArray(list)||!list.every(ok))throw 0;await db.putMany(list);await render();alert('Të dhënat u rikthyen.')}
 catch{alert('Skedari nuk është kopje e vlefshme.')}e.target.value=''};
clear();render().catch(()=>alert('Baza e të dhënave nuk u hap.'));
navigator.serviceWorker?.register('service-worker.js');
