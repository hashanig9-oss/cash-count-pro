const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('cash-count-pro',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('sessions',{keyPath:'id'});
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function run(mode,fn){const db=await open();return new Promise((ok,no)=>{
 const t=db.transaction('sessions',mode),req=fn(t.objectStore('sessions'));
 t.oncomplete=()=>{db.close();ok(req?.result)};t.onerror=t.onabort=()=>{db.close();no(t.error)}})}
export const all=()=>run('readonly',s=>s.getAll());
export const put=x=>run('readwrite',s=>s.put(x));
export const remove=id=>run('readwrite',s=>s.delete(id));
export const putMany=list=>run('readwrite',s=>{list.forEach(x=>s.put(x))});
