/* 방문자 참여: 여우에게 책 선물하기(손님 꽃) + 나도 밑줄
   - 서버: /api/garden?do=guests (손님 책 g, 밑줄 수 l) · ?do=gift · ?do=like · ?do=delgift(주인만)
   - 손님 책은 BOOKS·pile 에 넣지 않음(주인 꽃밭 저장·꽃 자르기와 섞이지 않게). 꽃은 gardenEl 안 .bflower.guest(data-g), 누르면 dreamGuest()
   - 선물하면 여우가 선물 버튼 쪽에서 날아온 책을 받아 앉아 먹고 → 꿈(그 문장) → 깨면 언덕에 손님 꽃이 핌(afterGuestWake)
   - 나도 밑줄: 꿈속 문장마다 버튼. 이 브라우저가 누른 문장은 localStorage 'peakaboo-liked', 한 사람 한 번은 서버가 x-garden-visitor 로 막음
     밑줄이 많을수록 그 문장 아래 연필 밑줄이 진해짐(--ul)
   - 주인 기기에서 손님 책 꿈을 열면 '이 선물 지우기' */
let GUESTS=[], LIKES={}, guestToBloom=null;
const LIKED_STORE='peakaboo-liked', VISITOR_STORE='peakaboo-visitor', GIFTNAME_STORE='peakaboo-giftname';
/* 내가 남긴 것 (모음 페이지 '내가 남긴 것'이 읽음): 내가 선물한 책 [{id,t}], 내가 밑줄 그은 문장 {키:{s:이름표, b:책 이름, a:작가, t:문장, at:시각}} */
const MYGIFTS_STORE='peakaboo-mygifts', LIKEDINFO_STORE='peakaboo-liked-info';
function rememberGift(g){ try { const a=JSON.parse(localStorage.getItem(MYGIFTS_STORE)||'[]'); a.push({id:g.id,t:g.t}); localStorage.setItem(MYGIFTS_STORE,JSON.stringify(a.slice(-500))); } catch(e){} }
function rememberLike(k, info){ try { const m=JSON.parse(localStorage.getItem(LIKEDINFO_STORE)||'{}'); if (info) m[k]=info; else delete m[k]; localStorage.setItem(LIKEDINFO_STORE,JSON.stringify(m)); } catch(e){} }
function visitorId(){
  try { let v=localStorage.getItem(VISITOR_STORE);
    if (!v){ v=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2))+Math.random().toString(36).slice(2); localStorage.setItem(VISITOR_STORE,v); }
    return v; } catch(e){ return 'anon-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2); }
}
function likedSet(){ try { return new Set(JSON.parse(localStorage.getItem(LIKED_STORE)||'[]')); } catch(e){ return new Set(); } }
function saveLiked(s){ try { localStorage.setItem(LIKED_STORE, JSON.stringify([...s].slice(-2000))); } catch(e){} }

async function loadGuests(){
  try {
    const r=await Promise.race([fetch('/api/garden?do=guests',{cache:'no-store'}), new Promise((_,rej)=>setTimeout(rej,4000))]);
    if (!r.ok) return; const o=await r.json();
    GUESTS=Array.isArray(o.g)?o.g:[]; LIKES=o.l&&typeof o.l==='object'?o.l:{};
  } catch(e){}
  updateGiftsBadge();
}
/* 주인 화면: 지난번 이후 새로 온 선물이 있으면 알려 줌 (이 기기에서 마지막으로 본 선물 시각 'peakaboo-giftseen') */
function noticeNewGifts(){
  updateGiftsBadge();
  if (VIEW || !GUESTS.length) return;
  let seen=0; try { seen=+localStorage.getItem('peakaboo-giftseen')||0; } catch(e){}
  const fresh=GUESTS.filter(g=>g.t>seen);
  try { localStorage.setItem('peakaboo-giftseen', String(Math.max(...GUESTS.map(g=>g.t)))); } catch(e){}
  if (!fresh.length) return;
  const names=[...new Set(fresh.map(g=>g.name))];
  setTimeout(()=>flash(`새 선물 꽃 ${fresh.length}송이가 피었어요 · ${names.slice(0,3).join(', ')}${names.length>3?' 외':''}님이 보냈어요`, 4500), 2600);
  document.querySelectorAll('.bflower.guest').forEach(el=>{ if (fresh.some(g=>g.id===el.dataset.g)){ el.classList.add('blooming'); setTimeout(()=>el.classList.remove('blooming'),1700/SPD); } });
}
function guestBook(g){
  return {guest:true, gid:g.id, id:'g~'+g.id, title:g.title, author:g.author||'', by:g.name, color:g.color, t:g.t, genre:genreOf(g),
          quotes:[{t:g.quote, p:g.page||''}]};
}
function guestById(id){ const g=GUESTS.find(x=>x.id===id); return g?guestBook(g):null; }
function guestFromHash(){
  const h=location.hash; if (!h.startsWith('#book-g~')) return null;
  return guestById(decodeURIComponent(h.slice(8)));
}
/* 선물 꿈 링크(#book-g~id)로 들어왔을 때: 모음 페이지에서 누른 선물은 sessionStorage에 같이 넘어오니 바로 엶.
   그게 없고 목록도 아직 안 왔으면(느린 연결) 목록을 한 번 더 기다렸다(최대 12초) 엶. 지워진 선물이면 알려 줌 */
async function guestFromHashSure(){
  const h=location.hash; if (!h.startsWith('#book-g~')) return null;
  const id=decodeURIComponent(h.slice(8));
  let gb=guestById(id);
  if (!gb){ try { const g=JSON.parse(sessionStorage.getItem('peakaboo-opengift')||'null'); if (g && g.id===id){ if (!GUESTS.some(x=>x.id===id)) GUESTS.push(g); gb=guestBook(g); } } catch(e){} }
  if (!gb){
    try { const r=await Promise.race([fetch('/api/garden?do=guests',{cache:'no-store'}), new Promise((_,rej)=>setTimeout(rej,12000))]);
      if (r.ok){ const o=await r.json(); if (Array.isArray(o.g)){ GUESTS=o.g; LIKES=o.l||LIKES; renderGarden(); updateGiftsBadge(); } } } catch(e){}
    gb=guestById(id);
  }
  if (!gb){ flash('이 선물은 지워졌거나 찾을 수 없어요', 3500); try { history.replaceState(null,'',location.pathname+location.search); } catch(e){} }
  return gb;
}

/* ---------- 손님 꽃 ---------- */
function guestFlower(gb){
  const el=flowerEl(gb, gb.id, gb.color);
  el.dataset.g=gb.gid; el.classList.add('guest');
  el.title=`${gb.by}님의 선물 · ${gb.title}`;
  el.setAttribute('aria-label',`${gb.by}님이 선물한 ${gb.title} 꽃: 꿈꾸기`);
  return el;
}
function renderGuestFlowers(){ for (const g of GUESTS) gardenEl.appendChild(guestFlower(guestBook(g))); }
function dreamGuest(id){ const gb=guestById(id); if (gb) dreamAgain(null, gb); }

/* ---------- 나도 밑줄 ---------- */
function likeKey(slug,q){ return slug+'#'+hash(String(q.t)).toString(36); }
function underlineLevel(slug,q){ const n=LIKES[likeKey(slug,q)]||0; return n ? Math.min(1, .32+.13*n).toFixed(2) : 0; }
function likeButton(slug,q){
  const k=likeKey(slug,q), on=likedSet().has(k), n=LIKES[k]||0;
  return `<button type="button" class="ul-btn" data-k="${esc(k)}" aria-pressed="${on}" aria-label="나도 여기 밑줄 (지금 ${n}명)">`+
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c4-1.2 11-1.6 16-1"/><path d="m14.5 4.5 3 3L9 16l-3.6.6.6-3.6Z"/></svg>`+
    `<span>나도 밑줄</span><b>${n||''}</b></button>`;
}
let likeBusy=new Set();
async function toggleLike(btn){
  const k=btn.dataset.k; if (likeBusy.has(k)) return; likeBusy.add(k);
  const s=likedSet(), on=!s.has(k), q=btn.closest('.q');
  const show=n=>{ LIKES[k]=n; btn.querySelector('b').textContent=n||''; btn.setAttribute('aria-pressed',String(s.has(k)));
    btn.setAttribute('aria-label',`나도 여기 밑줄 (지금 ${n}명)`); if (q) q.style.setProperty('--ul', n?Math.min(1,.32+.13*n).toFixed(2):0); };
  on ? s.add(k) : s.delete(k); saveLiked(s); show(Math.max(0,(LIKES[k]||0)+(on?1:-1)));   // 먼저 보여주고
  const qt=q && q.querySelector('.qt');
  rememberLike(k, on && likeBook ? {s:bookSlug(likeBook), b:likeBook.title, a:likeBook.author||'', by:likeBook.by||'', t:qt?qt.textContent:'', at:Date.now()} : null);
  if (on && q){ q.classList.remove('ul-pop'); void q.offsetWidth; q.classList.add('ul-pop'); }
  try {
    const r=await fetch('/api/garden?do=like',{method:'POST',headers:{'Content-Type':'application/json','x-garden-visitor':visitorId()},body:JSON.stringify({k,on})});
    if (r.ok){ const o=await r.json(); show(+o.n||0); }
    else { on ? s.delete(k) : s.add(k); saveLiked(s); if (on) rememberLike(k,null); show(Math.max(0,(LIKES[k]||0)+(on?-1:1))); flash(r.status===429?'잠시 뒤에 다시 눌러 주세요':'밑줄을 남기지 못했어요'); }
  } catch(e){ flash('밑줄을 남기지 못했어요'); }
  likeBusy.delete(k);
}
let likeBook=null;   // 지금 꿈의 책 (밑줄 그은 문장을 '내가 남긴 것'에 적어 둘 때 씀)
function bindGuestDream(b){
  likeBook=b;
  dreamInner.querySelectorAll('.ul-btn').forEach(btn=>btn.addEventListener('click', ()=>toggleLike(btn)));
  /* 주인 화면: 받은 선물의 장르 바꾸기 → 언덕의 그 꽃 모양도 바뀜 */
  dreamInner.querySelectorAll('input[name="giftGenre"]').forEach(inp=>inp.addEventListener('change', async ()=>{
    const genre=genreOf(inp.value), prev=b.genre;
    try {
      const r=await fetch('/api/garden?do=setgenre',{method:'POST',headers:{'Content-Type':'application/json','x-garden-owner':ownerToken()},body:JSON.stringify({id:b.gid, genre})});
      if (!r.ok) throw 0;
      b.genre=genre; const g=GUESTS.find(x=>x.id===b.gid); if (g) g.genre=genre;
      renderGarden(); flash(`장르를 '${genreLabel(genre)}'(으)로 바꿨어요 · 언덕의 꽃 모양도 바뀌어요`);
    } catch(e){
      const back=dreamInner.querySelector(`input[name="giftGenre"][value="${genreOf(prev)}"]`); if (back) back.checked=true;
      flash('장르를 바꾸지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요');
    }
  }));
  const del=dreamInner.querySelector('#delGift');
  if (del) del.addEventListener('click', async ()=>{
    if (del.dataset.armed!=='1'){ del.dataset.armed='1'; del.textContent='정말 지울까요? 한 번 더 누르면 지워져요'; return; }
    del.disabled=true;
    try {
      const r=await fetch('/api/garden?do=delgift',{method:'POST',headers:{'Content-Type':'application/json','x-garden-owner':ownerToken()},body:JSON.stringify({id:b.gid})});
      if (!r.ok) throw 0;
      GUESTS=GUESTS.filter(g=>g.id!==b.gid); flash('선물을 지웠어요');
      await wake(); renderGarden();
    } catch(e){ del.disabled=false; flash('지우지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요'); }
  });
}

/* ---------- 여우에게 책 선물하기 ---------- */
const giftBtn=document.getElementById('gift'), giftForm=document.getElementById('giftForm'), gf=giftForm.querySelector('form'), gfMsg=giftForm.querySelector('.gf-msg');
const GIFT_COLORS=['#8FA2B3','#C9A46A','#C79A8E','#A4AE92','#9C7C5E','#7F9894','#B48478','#D6BF95'];
giftForm.querySelector('.gf-genre').insertAdjacentHTML('beforeend', genrePicker('genre','etc'));
giftForm.querySelector('.gf-colors').insertAdjacentHTML('beforeend', GIFT_COLORS.map((c,k)=>
  `<label class="gf-sw" style="--sw:${c}"><input type="radio" name="color" value="${c}"${k?'':' checked'} aria-label="책 색 ${k+1}"><span></span></label>`).join(''));
/* 주인 화면: '받은 선물 모아 보기' 버튼 (모음 페이지 #gifts). 모음 페이지에서 마지막으로 본 뒤 새로 온 선물 수를 배지로 ('peakaboo-giftsread') */
function updateGiftsBadge(){
  const btn=document.getElementById('toGifts'); if (!btn || VIEW) return;
  btn.hidden=!GUESTS.length;
  let read=0; try { read=+localStorage.getItem('peakaboo-giftsread')||0; } catch(e){}
  const n=GUESTS.filter(g=>g.t>read).length, b=btn.querySelector('.badge');
  b.hidden=!n; b.textContent=n>9?'9+':String(n);
  btn.setAttribute('aria-label', n?`받은 선물 모아 보기 (새 선물 ${n}개)`:'받은 선물 모아 보기');
}
if (VIEW){ giftBtn.hidden=false; const tip=document.querySelector('#toArchive .tip'); if (tip) tip.textContent='먹은 책 · 내가 남긴 것 보기'; }
function openGift(){
  gfMsg.textContent=''; giftForm.hidden=false; document.body.classList.add('gifting'); giftBtn.setAttribute('aria-expanded','true');
  try { const n=localStorage.getItem(GIFTNAME_STORE); if (n && !gf.name.value) gf.name.value=n; } catch(e){}
  setTimeout(()=>gf.title.focus(), 30);
}
function closeGift(){ giftForm.hidden=true; document.body.classList.remove('gifting'); giftBtn.setAttribute('aria-expanded','false'); }
giftBtn.addEventListener('click', ()=>giftForm.hidden?openGift():closeGift());
giftForm.querySelector('.gf-no').addEventListener('click', ()=>{ closeGift(); giftBtn.focus(); });
giftForm.addEventListener('click', e=>{ if (e.target===giftForm){ closeGift(); giftBtn.focus(); } });   // 바깥(어두운 곳)을 누르면 닫힘
giftForm.addEventListener('keydown', e=>{ if (e.key==='Escape'){ e.stopPropagation(); closeGift(); giftBtn.focus(); } });
gf.addEventListener('submit', async e=>{
  e.preventDefault();
  const v=n=>String(gf[n].value||'').trim();
  const body={title:v('title'), author:v('author'), quote:v('quote'), page:v('page'), name:v('name'), color:(gf.querySelector('input[name=color]:checked')||{}).value, genre:pickedGenre(gf,'genre')};
  if (!body.title){ gfMsg.textContent='책 이름을 적어 주세요'; gf.title.focus(); return; }
  if (!body.quote){ gfMsg.textContent='밑줄 친 문장을 하나 적어 주세요'; gf.quote.focus(); return; }
  if (!body.name){ gfMsg.textContent='이름(닉네임)을 적어 주세요'; gf.name.focus(); return; }
  const sb=gf.querySelector('button[type=submit]'); sb.disabled=true; gfMsg.textContent='여우에게 건네는 중…';
  try {
    const r=await fetch('/api/garden?do=gift',{method:'POST',headers:{'Content-Type':'application/json','x-garden-visitor':visitorId()},body:JSON.stringify(body)});
    const o=await r.json().catch(()=>({}));
    if (!r.ok){ gfMsg.textContent = r.status===429 ? '선물은 한 시간에 여섯 권까지예요. 조금 뒤에 다시 해 주세요' : r.status===507 ? '언덕이 꽃으로 가득 찼어요' : r.status===503 ? '아직 꽃밭 저장소가 연결되지 않았어요' : '선물하지 못했어요. 잠시 뒤 다시 해 주세요'; sb.disabled=false; return; }
    try { localStorage.setItem(GIFTNAME_STORE, body.name); } catch(e){}
    rememberGift(o.gift);
    sb.disabled=false; gf.reset(); gf.querySelector('input[name=color]').checked=true; gf.querySelector('input[name=genre][value=etc]').checked=true; closeGift();
    receiveGift(o.gift);
  } catch(err){ gfMsg.textContent='선물하지 못했어요. 인터넷 연결을 확인해 주세요'; sb.disabled=false; }
});
/* 여우가 선물 버튼 쪽에서 날아온 책을 받아 → 앉아서 읽고 → 먹고 잠들어 그 꿈을 꿈 → 깨면 손님 꽃 */
async function receiveGift(g){
  resetSpeed();
  const gb=guestBook(g);
  for (let k=0; k<60 && mode!=='idle' && mode!=='dream'; k++) await wait(250);   // 여우가 걸어오는 중이면 끝날 때까지 (최대 15초)
  if (mode!=='idle' || !imgOK || !POSES.carry){ GUESTS.push(g); renderGarden(); flash(`${g.name}님의 꽃이 언덕에 피었어요`); return; }
  mode='busy'; run++; stopMove(); hideHint(); following=false;
  if (cam>0) await rollCam(-cam);
  setPose('walk'); await moveTo(SEAT.x, SEAT.z, 170);
  face('right'); setPose('stand'); await wait(250);
  const r=giftBtn.getBoundingClientRect();
  held.style.setProperty('--cover', gb.color); held.className='';
  const t=poseAnchor('carry', POSES.carry.bookAt), bw=32*t.k, bh=46*t.k;
  const fly=makeFlyBook(gb.color, ['c','b','c']);
  Object.assign(fly.style,{left:r.left+'px',top:r.top+'px',width:'30px',height:'42px'});
  document.body.appendChild(fly); swapViews(fly, 900/SPD);
  await fly.animate([
    {left:r.left+'px',top:r.top+'px',width:'30px',height:'42px',transform:'rotate(0deg)'},
    {left:((r.left+t.x)/2)+'px',top:(Math.min(r.top,t.y)-90)+'px',width:bw+'px',height:bh+'px',transform:'rotate(-200deg)',offset:.55},
    {left:(t.x-bw/2)+'px',top:(t.y-bh/2)+'px',width:bw+'px',height:bh+'px',transform:'rotate(-360deg)'}
  ],{duration:900/SPD,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'}).finished;
  setPose('carry'); fly.animate([{opacity:1},{opacity:0}],{duration:160}).finished.then(()=>fly.remove());
  await bob.animate([{transform:'translateY(0)'},{transform:'translateY(-10px)'},{transform:'none'}],{duration:420/SPD,easing:'ease-out'}).finished;
  face('left'); setPose('sit'); await wait(550);
  held.className=''; await wait(2200);
  guestToBloom=g;
  await eatAndSleep(gb);
}
function afterGuestWake(){
  if (!guestToBloom) return;
  const g=guestToBloom; guestToBloom=null;
  if (!GUESTS.some(x=>x.id===g.id)) GUESTS.push(g);
  const el=guestFlower(guestBook(g)); gardenEl.appendChild(el); placeGarden();
  el.classList.add('blooming'); setTimeout(()=>el.classList.remove('blooming'), 1700/SPD);
  flash(`${g.name}님의 꽃이 언덕에 피었어요 · 내가 남긴 것은 책 버튼에서 모아 볼 수 있어요`);
  if (VIEW) hint.textContent = matchMedia('(pointer:coarse)').matches ? '꽃을 누르면 그 책의 꿈을 꿔요 · 오른쪽 선물 버튼으로 여우에게 책을 선물해요' : '커서를 움직이면 여우가 따라와요 · 꽃을 누르면 그 책의 꿈을 꿔요 · 오른쪽 선물 버튼으로 여우에게 책을 선물해요';
}
