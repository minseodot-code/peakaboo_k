/* 보기 전용·여러 기기:
   - 주인(나)은 어느 기기·브라우저에서든 기록할 수 있음: 처음 기기에서 '다른 기기 연결 비밀번호'를 정하고, 새 기기에서 링크 버튼 → 비밀번호
     주인 기기는 열 때마다 서버의 최신 꽃밭을 받아오고(pullGarden), 기록할 때마다 올림(schedulePublish). 동시에 바꾼 건 합침(mergeGarden)
   보기 전용: 다른 사람이 내 꽃밭을 보기만 하는 화면. 아무것도 저장하지 않고, 책을 먹거나 꽃을 자를 수 없음
   - 고정 주소 /view (모음 페이지는 /archive?view): 서버(/api/garden)에 올려 둔 최신 꽃밭을 읽음
     주인 화면에서 링크 버튼을 처음 누르면 그 브라우저가 주인으로 등록되고, 그 뒤로 책을 먹거나 메모를 쓸 때마다 자동으로 올라감
   - 예전 링크 ?view=<압축한 내용> 도 계속 열림 (그 링크를 만든 순간의 모습) */
const VIEW_RAW=new URLSearchParams(location.search).get('view');
const VIEW_SERVER=/^\/view(\/|$)/.test(location.pathname) || VIEW_RAW==='';
const VIEW=VIEW_SERVER || VIEW_RAW!=null;
function b64u(bytes){ let s=''; for (const b of bytes) s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function unb64u(str){ const s=atob(str.replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(s,c=>c.charCodeAt(0)); }
async function packView(obj){
  const raw=new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream==='undefined') return 'j'+b64u(raw);
  const buf=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return 'z'+b64u(new Uint8Array(buf));
}
async function unpackView(str){
  try {
    const kind=str[0], bytes=unb64u(str.slice(1));
    let raw=bytes;
    if (kind==='z') raw=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const o=JSON.parse(new TextDecoder().decode(raw));
    return { p:Array.isArray(o.p)?o.p:[], a:Array.isArray(o.a)?o.a:[], m:(o.m&&typeof o.m==='object')?o.m:{}, b:Array.isArray(o.b)?o.b:[], k:Array.isArray(o.k)?o.k:null };
  } catch(e){ return {p:[],a:[],m:{},b:[]}; }
}
let viewLoadFailed=false;   // /view 에서 꽃밭을 못 불러왔을 때 (저장소 미연결·네트워크) 안내용
async function fetchGarden(){
  try { const r=await fetch('/api/garden',{cache:'no-store'}); if (!r.ok) throw 0; const o=await r.json();
    return { p:Array.isArray(o.p)?o.p:[], a:Array.isArray(o.a)?o.a:[], m:(o.m&&typeof o.m==='object')?o.m:{}, b:Array.isArray(o.b)?o.b:[], k:Array.isArray(o.k)?o.k:null };
  } catch(e){ viewLoadFailed=true; return {p:[],a:[],m:{},b:[]}; }
}
/* 지금 이 기기의 꽃밭 (주인 화면에서 서버로 올릴 내용) */
function gardenSnapshot(){
  const get=(k,d)=>{ try { return JSON.parse(localStorage.getItem(k)||d); } catch(e){ return JSON.parse(d); } };
  const p=get('peakaboo-pile','[]'), arch=get('peakaboo-archive','[]'), memos=get('peakaboo-memo','{}'), bq=get('peakaboo-bouquets','[]');
  const k=get('peakaboo-books','null');   // 사이트에서 직접 쓴 책 목록
  const keep=new Set([...p,...arch.map(r=>r.s),...(Array.isArray(k)?k.map(gSlug):[])]), m={};
  for (const s in memos) if (keep.has(s) && String(memos[s]).trim()) m[s]=memos[s];
  return {p, a:arch.map(r=>[r.s,r.t]), m, b:bq.map(q=>({t:q.t,b:q.b})), ...(Array.isArray(k)?{k}:{})};
}
function gSlug(b){ return typeof b.id==='string' && b.id ? b.id : String(b.title||'').normalize('NFC').trim().replace(/\s+/g,'-'); }
/* 서버 꽃밭을 이 기기에 그대로 내려받음 */
function applyGarden(o){
  const wr=(k,v)=>{ try { localStorage.setItem(k,JSON.stringify(v)); } catch(e){} };
  wr('peakaboo-books', Array.isArray(o.k)?o.k:[]);
  wr('peakaboo-pile', Array.isArray(o.p)?o.p:[]);
  wr('peakaboo-archive', (Array.isArray(o.a)?o.a:[]).map(([s,t])=>({s,t})));
  wr('peakaboo-memo', o.m&&typeof o.m==='object'?o.m:{});
  wr('peakaboo-bouquets', Array.isArray(o.b)?o.b:[]);
  setSynced(o.t||0);
}
/* 두 기기에서 따로 바꾼 꽃밭 합치기: 서버(s) 내용에 이 기기(l)의 내용을 더함. 같은 책 기록·메모는 이 기기 쪽이 이김 */
function mergeGarden(s, l){
  const sk=Array.isArray(s.k)?s.k:[], lk=Array.isArray(l.k)?l.k:[], have=new Set(lk.map(gSlug));
  const k=[...lk, ...sk.filter(b=>!have.has(gSlug(b)))].map((b,i)=>[b,i]).sort((x,y)=>((+y[0].t||0)-(+x[0].t||0))||(x[1]-y[1])).map(x=>x[0]);   // 새 기록이 앞(책장 맨 앞 칸)
  const a=new Map(); for (const [sl,t] of [...(s.a||[]), ...(l.a||[])]) a.set(sl, a.has(sl)?Math.min(a.get(sl),t||a.get(sl)):t);
  const b=new Map(); for (const q of [...(s.b||[]), ...(l.b||[])]) b.set(q.t, q);
  return { k, p:[...new Set([...(l.p||[]), ...(s.p||[])])], a:[...a], m:{...(s.m||{}), ...(l.m||{})}, b:[...b.values()].sort((x,y)=>x.t-y.t), t:s.t };
}
/* 이 기기의 '꽃밭 주인 표'. 주인 기기들(처음 링크 버튼을 누른 기기 + 비밀번호로 연결한 기기)은 기록할 때마다 서버에 올리고, 열 때마다 서버에서 받아옴 */
const OWNER_STORE='peakaboo-owner', OWNED_STORE='peakaboo-owned', SYNC_STORE='peakaboo-synced', DIRTY_STORE='peakaboo-dirty';
function ownerToken(){
  try { let t=localStorage.getItem(OWNER_STORE);
    if (!t){ t=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2))+Math.random().toString(36).slice(2); localStorage.setItem(OWNER_STORE,t); }
    return t; } catch(e){ return null; }
}
function isOwner(){ try { return localStorage.getItem(OWNED_STORE)==='1'; } catch(e){ return false; } }
function setOwned(v){ try { v?localStorage.setItem(OWNED_STORE,'1'):localStorage.removeItem(OWNED_STORE); } catch(e){} }
function getSynced(){ try { const v=localStorage.getItem(SYNC_STORE); return v==null?null:+v; } catch(e){ return null; } }
function setSynced(t){ try { localStorage.setItem(SYNC_STORE,String(t||0)); localStorage.removeItem(DIRTY_STORE); } catch(e){} }
function isDirty(){ try { return localStorage.getItem(DIRTY_STORE)==='1' || localStorage.getItem(SYNC_STORE)==null; } catch(e){ return false; } }
function markDirty(){ try { localStorage.setItem(DIRTY_STORE,'1'); } catch(e){} }
/* 서버에 올리기. 결과: 'ok' | 'not-owner' | 'not-set-up' | 'fail'. 다른 기기가 그 사이 바꿨으면(409) 합쳐서 한 번 더 올림 */
async function publishGarden(){
  const tok=ownerToken(); if (!tok) return 'fail';
  try {
    for (let tries=0; tries<2; tries++){
      const h={'Content-Type':'application/json','x-garden-owner':tok}, base=getSynced();
      if (base!=null) h['x-garden-base']=String(base);
      const r=await fetch('/api/garden',{method:'POST',headers:h,body:JSON.stringify(gardenSnapshot())});
      if (r.ok){ const o=await r.json().catch(()=>({})); setOwned(true); setSynced(o.t||Date.now()); return 'ok'; }
      if (r.status===409){ const o=await r.json(); applyGarden(mergeGarden(o.garden, gardenSnapshot())); markDirty(); continue; }
      if (r.status===403){ setOwned(false); return 'not-owner'; }
      if (r.status===503) return 'not-set-up';
      return 'fail';
    }
    return 'fail';
  } catch(e){ return 'fail'; }
}
let pubTimer=0;
function schedulePublish(){      // 꽃밭이 바뀔 때마다 (주인 기기에서만) 조금 기다렸다 올림
  if (VIEW || !isOwner()) return;
  markDirty();
  clearTimeout(pubTimer); pubTimer=setTimeout(()=>publishGarden(), 1500);
}
addEventListener('pagehide', ()=>{ if (pubTimer && isDirty() && isOwner()){ clearTimeout(pubTimer); pubTimer=0;   // 창을 닫기 직전 못 올린 게 있으면 바로 올림
  try { fetch('/api/garden',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','x-garden-owner':ownerToken(),'x-garden-base':String(getSynced()??'')},body:JSON.stringify(gardenSnapshot())}); } catch(e){} } });
/* 열 때: 주인 기기면 서버의 최신 꽃밭을 받아옴 (다른 기기에서 쓴 기록 반영). 이 기기에 아직 못 올린 기록이 있으면 합쳐서 올림. 최대 4초만 기다림 */
async function pullGarden(){
  if (VIEW || !isOwner()) return;
  try {
    const r=await fetch('/api/garden',{cache:'no-store'}); if (!r.ok) return;
    const o=await r.json(), t=+o.t||0, mine=getSynced();
    if (isDirty()){ applyGarden(mergeGarden(o, gardenSnapshot())); markDirty(); publishGarden(); }
    else if (t>(mine||0)) applyGarden(o);
  } catch(e){}
}
/* 다른 기기 연결: 비밀번호가 맞으면 이 기기도 주인이 되고 서버 꽃밭을 받아옴. 결과: 'ok' | 'wrong-key' | 'too-many' | 'not-set-up' | 'fail' */
async function loginDevice(key){
  try {
    const r=await fetch('/api/garden?do=login',{method:'POST',headers:{'x-garden-owner':ownerToken(),'x-garden-key':key}});
    if (r.ok){ const o=await r.json(); const local=gardenSnapshot(), hadLocal=(local.k&&local.k.length)||local.a.length;
      setOwned(true);
      if (hadLocal){ applyGarden(mergeGarden(o.garden, local)); markDirty(); await publishGarden(); } else applyGarden(o.garden);
      return 'ok'; }
    if (r.status===403) return 'wrong-key';
    if (r.status===429) return 'too-many';
    if (r.status===503) return 'not-set-up';
    return 'fail';
  } catch(e){ return 'fail'; }
}
async function gardenStatus(){
  try { const r=await fetch('/api/garden?do=status',{cache:'no-store',headers:{'x-garden-owner':ownerToken()}}); if (r.status===503) return {notSetUp:true}; if (!r.ok) return null; return await r.json(); } catch(e){ return null; }
}
async function setDevicePass(pass){
  try { const r=await fetch('/api/garden?do=pass',{method:'POST',headers:{'Content-Type':'application/json','x-garden-owner':ownerToken()},body:JSON.stringify({pass})});
    return r.ok?'ok':r.status===403?'not-owner':r.status===400?'short':'fail'; } catch(e){ return 'fail'; }
}
/* 열어 둔 탭으로 돌아올 때: 다른 기기에서 바뀐 게 있으면 받아와 다시 그림 (꿈·쓰는 중이 아닐 때만) */
document.addEventListener('visibilitychange', async ()=>{
  if (document.visibilityState!=='visible' || VIEW || !isOwner() || isDirty()) return;
  try { const r=await fetch('/api/garden',{cache:'no-store'}); if (!r.ok) return; const o=await r.json();
    if ((+o.t||0)>(getSynced()||0) && !isDirty() && typeof refreshFromStorage==='function' && refreshFromStorage(true)){ applyGarden(o); refreshFromStorage(); }
  } catch(e){}
});
const viewReady = !VIEW ? Promise.race([pullGarden(), new Promise(r=>setTimeout(r,4000))]).then(()=>null) : VIEW_SERVER ? fetchGarden() : unpackView(VIEW_RAW);
const VIEW_URL=location.origin+'/view';
function viewQuery(){ return !VIEW ? '' : VIEW_SERVER ? '?view' : '?view='+encodeURIComponent(VIEW_RAW); }
function viewHome(){ return !VIEW ? './' : VIEW_SERVER ? '/view' : './'+viewQuery(); }
