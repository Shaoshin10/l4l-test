// Nur lokaler Browser-Speicher. Keine Server-Schnittstelle.
const NAME = 'l4l-local-demo-v1';
let dbPromise;
function openDB(){
  if(!dbPromise) dbPromise = new Promise((resolve,reject)=>{
    const request = indexedDB.open(NAME,1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains('entries')) db.createObjectStore('entries',{keyPath:'day'});
      if(!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    };
    request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();dbPromise=undefined};resolve(db)};
    request.onerror=()=>{dbPromise=undefined;reject(request.error)};
    request.onblocked=()=>{dbPromise=undefined;reject(new Error('Bitte andere L4L-Fenster schließen.'))};
  });
  return dbPromise;
}
async function run(store,mode,operation){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(store,mode);let req;
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req?.error||new Error('Speicherung abgebrochen'));
    try{req=operation(tx.objectStore(store))}catch(e){tx.abort();reject(e)}
  });
}
export const getEntry=day=>run('entries','readonly',s=>s.get(day));
export const allEntries=()=>run('entries','readonly',s=>s.getAll());
export const addEntry=entry=>run('entries','readwrite',s=>s.add(entry));
export const deleteEntry=day=>run('entries','readwrite',s=>s.delete(day));
export const getName=async()=>await run('settings','readonly',s=>s.get('nickname'))||'';
export const setName=name=>run('settings','readwrite',s=>s.put(name,'nickname'));
export async function clearAll(){
  const db=await openDB();return new Promise((resolve,reject)=>{
    const tx=db.transaction(['entries','settings'],'readwrite');
    tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.objectStore('entries').clear();tx.objectStore('settings').clear();
  });
}
