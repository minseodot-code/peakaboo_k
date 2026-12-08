/* 먹은 책 모음 페이지 (archive.html)
   여우가 먹은 책 기록(localStorage 'peakaboo-archive')과 받은 꽃다발('peakaboo-bouquets')을 보여줌.
   책을 누르면 index.html#book-제목 으로 가서 그 책의 꿈을 바로 펼침. 꽃 모양·색은 main.js 와 같은 계산 */
const ARCHIVE_KEY='peakaboo-archive', BOUQUET_KEY='peakaboo-bouquets', PILE_KEY='peakaboo-pile', MEMO_KEY='peakaboo-memo';
const FLOWER_AR={f1:.493,f2:.31,f3:.403,f4:.303,f5:.923,f6:.573,f7:.863,f8:.43,f9:.947};
const PALETTE=['#8FA2B3','#7D8FA0','#A9B6C0','#C9A46A','#D6BF95','#E2D3B4','#C79A8E','#B48478','#A4AE92','#8E9C85','#9C7C5E','#B39573','#7F9894','#A7A196'];
const $=s=>document.querySelector(s);
function hash(str){ let h=2166136261; for (const ch of str){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
/* 기록마다 이름표: 보통은 책 이름(띄어쓰기는 -). 같은 책을 여러 번 기록하면 '책-이름~2', '~3'… (b.id에 저장) */
function titleSlug(b){ return String(b.title||'').normalize('NFC').trim().replace(/\s+/g,'-'); }
function bookSlug(b){ return typeof b.id==='string' && b.id ? b.id : titleSlug(b); }
function bookColor(b){ return b && typeof b.color==='string' && CSS.supports('color', b.color) ? b.color : null; }
function esc(s){ return String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function readList(k){ try { const v=JSON.parse(localStorage.getItem(k)||'[]'); return Array.isArray(v)?v:[]; } catch(e){ return []; } }
const dateFmt=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric'});
/* 꽃 색: 책 색의 색조만 살리고 채도를 올림 (흐린 책 색을 그대로 곱하면 꽃이 시든 색이 됨).
   꽃잎에는 mix-blend-mode:color 로 입혀서 밝기·결은 원래 꽃 그림을 따름 */
function bloomColor(css){
  const c=document.createElement('canvas').getContext('2d'); c.fillStyle='#b39573'; c.fillStyle=css; const h=c.fillStyle;
  if (!/^#[0-9a-f]{6}$/i.test(h)) return css;
  const r=parseInt(h.slice(1,3),16)/255, g=parseInt(h.slice(3,5),16)/255, b=parseInt(h.slice(5,7),16)/255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn; let hu=0, s=0;
  if (d){ s=d/(1-Math.abs(2*l-1)); hu=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; hu*=60; if (hu<0) hu+=360; }
  return `hsl(${hu.toFixed(0)} ${Math.round(Math.min(.7,Math.max(.5,s*1.8))*100)}% ${Math.round(Math.min(.6,Math.max(.5,l))*100)}%)`;
}
/* 꽃 모양은 장르로 (js/genre.js genreFlower, main.js flowerType 과 같음). 장르가 없으면 '그 밖에' 꽃 */
function flowerHTML(slug, color, h, genre){
  color=bloomColor(color);
  const f=genreFlower(genre), w=Math.round(h*FLOWER_AR[f]);
  return `<span class="fl" style="width:${w}px;height:${h}px;background-image:url(assets/flowers/${f}.webp);--c:${color}"><i style="-webkit-mask-image:url(assets/flowers/${f}m.webp);mask-image:url(assets/flowers/${f}m.webp)"></i></span>`;
}
/* 검색: 띄어쓰기로 나눈 낱말이 모두 들어 있는 기록만 보여줌 (책 이름·작가·구절·메모, 대소문자 무시) */
function ordinal(n){ return (['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'][n-1]||n)+' 번째'; }
function norm(s){ return String(s||'').normalize('NFC').toLowerCase(); }
let total=0;
/* 장르로 골라 보기: 전체 · 소설 · 시 · 에세이 · 그 밖에 (먹은 책 카드, 검색과 함께 적용) */
let genreSel='all';
function applySearch(){
  const words=norm($('#q').value).split(/\s+/).filter(Boolean); let n=0;
  for (const c of document.querySelectorAll('#books .card')){ const ok=words.every(w=>c.dataset.q.includes(w)) && (genreSel==='all'||c.dataset.genre===genreSel); c.hidden=!ok; if (ok) n++; }
  $('#found').textContent = !words.length ? (genreSel!=='all' && !n ? `${genreLabel(genreSel)} 기록이 아직 없어요` : '') : n ? `'${$('#q').value.trim()}' 검색 결과 ${n}개` : `'${$('#q').value.trim()}'이(가) 들어간 기록이 없어요`;
}
$('#genreBar').innerHTML=[{k:'all',label:'전체'},...GENRES].map(g=>`<button type="button" class="gb" data-g="${g.k}" aria-pressed="${g.k==='all'}">${g.label}</button>`).join('');
$('#genreBar').addEventListener('click', e=>{
  const b=e.target.closest('.gb'); if (!b) return; genreSel=b.dataset.g;
  $('#genreBar').querySelectorAll('.gb').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
  applySearch();
});
$('#q').addEventListener('input', applySearch);
$('#q').addEventListener('keydown', e=>{ if (e.key==='Escape' && $('#q').value){ $('#q').value=''; applySearch(); } });
async function main(){
  const V=await viewReady;   // 보기 전용 링크면 그 내용만 보여주고 아무것도 저장·삭제하지 않음
  let BOOKS=[];
  const mine = V ? (Array.isArray(V.k)&&V.k.length?V.k:null) : (()=>{ try { const v=JSON.parse(localStorage.getItem('peakaboo-books')||'null'); return Array.isArray(v)&&v.length?v:null; } catch(e){ return null; } })();
  BOOKS = mine || [];   // 내가 기록한 책 (예시 책 없음)
  const bySlug=new Map(BOOKS.map((b,i)=>[bookSlug(b),{b,i}]));
  const color=sl=>{ const r=bySlug.get(sl); return r ? (bookColor(r.b)||PALETTE[(r.i*5)%PALETTE.length]) : '#B39573'; };
  // 예전 방문에서 쌓인 더미도 기록에 포함
  const arch=V ? V.a.map(([s,t])=>({s,t})) : readList(ARCHIVE_KEY), seen=new Set(arch.map(r=>r.s));
  for (const s of (V ? V.p : readList(PILE_KEY))) if (!seen.has(s)){ arch.push({s,t:0}); seen.add(s); }
  let memos={}; if (V) memos=V.m; else try { memos=JSON.parse(localStorage.getItem(MEMO_KEY)||'{}')||{}; } catch(e){}
  for (const b of BOOKS){ const sl=bookSlug(b); if (!seen.has(sl)){ arch.push({s:sl,t:b.t||0}); seen.add(sl); } }   // 기록한 책은 모두 모음에
  const rows=arch.filter(r=>bySlug.has(r.s)).sort((a,b)=>b.t-a.t);
  $('#sum').textContent = rows.length
    ? `여우가 먹고 꿈꾼 기록 ${rows.length}개. 책을 누르면 그 꿈을 다시 펼쳐요.`
    : '아직 기록한 책이 없어요. 풀밭으로 돌아가 책장의 책을 눌러 여우에게 먹여 보세요.';
  // 같은 책을 여러 번 기록했으면 먹은 순서대로 'n번째 기록'
  const nth=new Map(), seenT=new Map(), groups=new Map();
  for (const r of rows) { const k=titleSlug(bySlug.get(r.s).b); groups.set(k,(groups.get(k)||0)+1); }
  for (const r of rows.slice().reverse()) { const k=titleSlug(bySlug.get(r.s).b); if (groups.get(k)>1){ const n=(seenT.get(k)||0)+1; seenT.set(k,n); nth.set(r.s,n); } }
  $('#books').innerHTML=rows.map(r=>{
    const {b}=bySlug.get(r.s), q=(b.quotes&&b.quotes[0])||{t:'',p:''}, c=color(r.s);
    const memo=memos[r.s]!=null?memos[r.s]:(b.note||'');
    const hay=[b.title,b.author,...(b.quotes||[]).map(x=>x&&x.t),memo].filter(Boolean).join('\n');
    return `<a class="card" href="${viewHome()}#book-${encodeURIComponent(r.s)}" style="--c:${c}" data-q="${esc(norm(hay))}" data-genre="${bookGenre(b)}">
      <span class="flw">${flowerHTML(r.s,c,92,bookGenre(b))}</span>
      <span class="txt">
        <strong>${esc(b.title)}</strong>
        <em>${esc(b.author||'')}</em>
        <q>${esc(q.t)}</q>
        ${(memos[r.s]||b.note)?`<span class="memo">메모 · ${esc(memos[r.s]!=null?memos[r.s]:b.note)}</span>`:''}
        <small>${nth.has(r.s)?ordinal(nth.get(r.s))+' 기록 · ':''}${r.t?dateFmt.format(r.t)+'에 먹음 · ':''}구절 ${(b.quotes||[]).length}개</small>
      </span></a>`;
  }).join('');
  $('#searchBox').hidden=!rows.length; total=rows.length; applySearch();
  const bqs=(V ? V.b : readList(BOUQUET_KEY)).slice().reverse();
  if (bqs.length){
    $('#bqSec').hidden=false;
    $('#bouquets').innerHTML=bqs.map(q=>{
      const sl=(q.b||[]).filter(s=>bySlug.has(s));
      return `<li><span class="bunch" aria-hidden="true">${sl.map((s,k)=>`<span style="transform:rotate(${((k-(sl.length-1)/2)*12).toFixed(0)}deg)">${flowerHTML(s,color(s),58,bookGenre(bySlug.get(s).b))}</span>`).join('')}</span>
        <span><b>${dateFmt.format(q.t)} · ${sl.length}송이</b><br><small>${sl.map(s=>esc(bySlug.get(s).b.title)).join(' · ')}</small></span></li>`;
    }).join('');
  }
  $('#clear').hidden=V || !(rows.length||bqs.length);
  if (V) renderMine(V); else renderGifts();
  if (V){ document.querySelector('.back').href=viewHome(); document.title='여우가 먹은 책 · 보기 전용'; if (!rows.length) $('#sum').textContent='아직 여우가 먹은 책이 없어요.'; }
}
/* 보기 전용: '내가 남긴 것' = 이 브라우저에서 선물한 책(peakaboo-mygifts) + 밑줄 그은 문장(peakaboo-liked-info). 서버의 손님 책·밑줄 수와 맞춰 보여줌
   선물한 책은 여기서 지울 수 있음(서버가 선물한 브라우저인지 확인) */
function visitorId(){ try { return localStorage.getItem('peakaboo-visitor')||''; } catch(e){ return ''; } }
function readObj(k,d){ try { const v=JSON.parse(localStorage.getItem(k)||d); return v&&typeof v==='object'?v:JSON.parse(d); } catch(e){ return JSON.parse(d); } }


/* 선물 카드를 누르면 그 선물을 sessionStorage로 넘겨, 첫 화면이 목록을 기다리지 않고 바로 꿈을 엶 (guest.js guestFromHashSure) */
let GIFT_BY_ID=new Map();
document.addEventListener('click', e=>{
  const a=e.target.closest && e.target.closest('.card.mine .cover'); if (!a) return;
  const id=decodeURIComponent((a.getAttribute('href')||'').split('#book-g~')[1]||''); const g=GIFT_BY_ID.get(id);
  if (g) try { sessionStorage.setItem('peakaboo-opengift', JSON.stringify(g)); } catch(err){}
});

/* 주인 화면: 받은 선물 (방문자가 여우에게 선물한 책 전부, 최근 것부터). 주인 기기면 지우기 */
function ownerTok(){ try { return localStorage.getItem('peakaboo-owner')||''; } catch(e){ return ''; } }
async function renderGifts(){
  let G={g:[],l:{}};
  try { const r=await fetch('/api/garden?do=guests',{cache:'no-store'}); if (r.ok) G=await r.json(); } catch(e){ return; }
  const list=(G.g||[]).slice().sort((a,b)=>b.t-a.t);
  for (const g of list) GIFT_BY_ID.set(g.id,g);
  let read=0; try { read=+localStorage.getItem('peakaboo-giftsread')||0; } catch(e){}
  const sec=$('#gifts');
  sec.hidden=!list.length && location.hash!=='#gifts';
  $('#giftsN').textContent=list.length?list.length+'권':'';
  const canDel=(()=>{ try { return localStorage.getItem('peakaboo-owned')==='1'; } catch(e){ return false; } })();
  $('#giftList').innerHTML = list.length ? list.map(g=>{
    const sl='g~'+g.id, n=(G.l||{})[sl+'#'+hash(String(g.quote)).toString(36)]||0;
    return `<div class="card mine" style="--c:${esc(g.color)}" data-genre="${genreOf(g)}">
      <a class="cover" href="./#book-${encodeURIComponent(sl)}" aria-label="${esc(g.title)} 꿈 보기"></a>
      <span class="flw">${flowerHTML(sl,g.color,92,g.genre)}</span>
      <span class="txt">
        ${g.t>read?'<span class="new">새 선물</span>':''}
        <strong>${esc(g.title)}</strong>
        <em>${esc(g.author||'')}</em>
        <q>${esc(g.quote)}</q>
        <small>${esc(g.name)}님 · ${dateFmt.format(g.t)}${g.page?' · '+esc(/^\d+$/.test(g.page)?'p. '+g.page:g.page):''}${n?` · 나도 밑줄 ${n}`:''}</small>
        ${canDel?`<button type="button" class="link del" data-id="${esc(g.id)}">이 선물 지우기</button>`:''}
      </span></div>`;
  }).join('') : '<p class="mine-sub">아직 받은 선물이 없어요. 보기 전용 링크를 친구에게 보내 보세요.</p>';
  if (list.length) try { localStorage.setItem('peakaboo-giftsread', String(list[0].t)); } catch(e){}
  $('#giftList').querySelectorAll('.del').forEach(btn=>btn.addEventListener('click', async ()=>{
    if (btn.dataset.armed!=='1'){ btn.dataset.armed='1'; btn.textContent='정말 지울까요? 한 번 더 누르면 언덕의 꽃도 사라져요'; return; }
    btn.disabled=true;
    try {
      const r=await fetch('/api/garden?do=delgift',{method:'POST',headers:{'Content-Type':'application/json','x-garden-owner':ownerTok()},body:JSON.stringify({id:btn.dataset.id})});
      if (!r.ok) throw 0;
      renderGifts();
    } catch(e){ btn.disabled=false; btn.dataset.armed='1'; btn.textContent='지우지 못했어요 · 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요'; }
  }));
  if (location.hash==='#gifts' && !sec.hidden) sec.scrollIntoView({block:'start'});
}
async function renderMine(V){
  let G={g:[],l:{}};
  try { const r=await fetch('/api/garden?do=guests',{cache:'no-store'}); if (r.ok) G=await r.json(); } catch(e){}
  const live=new Map((G.g||[]).map(g=>[g.id,g]));
  for (const [k,g] of live) GIFT_BY_ID.set(k,g);
  const mine=readObj('peakaboo-mygifts','[]').filter(x=>live.has(x.id)).sort((a,b)=>b.t-a.t).map(x=>live.get(x.id));
  const likes=Object.entries(readObj('peakaboo-liked-info','{}')).filter(([k,v])=>v&&v.t).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  $('#mine').hidden=false;
  $('#myGiftsBox').hidden=!mine.length; $('#myLikesBox').hidden=!likes.length; $('#mineEmpty').hidden=!!(mine.length||likes.length);
  $('#myGiftsN').textContent=mine.length?mine.length+'권':''; $('#myLikesN').textContent=likes.length?likes.length+'개':'';
  $('#myGifts').innerHTML=mine.map(g=>{
    const sl='g~'+g.id, n=(G.l||{})[sl+'#'+hash(String(g.quote)).toString(36)]||0;
    return `<div class="card mine" style="--c:${esc(g.color)}" data-genre="${genreOf(g)}">
      <a class="cover" href="${viewHome()}#book-${encodeURIComponent(sl)}" aria-label="${esc(g.title)} 꿈 보기"></a>
      <span class="flw">${flowerHTML(sl,g.color,92,g.genre)}</span>
      <span class="txt">
        <strong>${esc(g.title)}</strong>
        <em>${esc(g.author||'')}</em>
        <q>${esc(g.quote)}</q>
        <small>${dateFmt.format(g.t)}에 선물 · ${esc(g.name)}${n?` · 나도 밑줄 ${n}`:''}</small>
        <button type="button" class="link del" data-id="${esc(g.id)}">이 선물 지우기</button>
      </span></div>`;
  }).join('');
  $('#myLikes').innerHTML=likes.map(([k,v])=>{
    const n=(G.l||{})[k]||0;
    return `<li><a href="${viewHome()}#book-${encodeURIComponent(v.s)}"><q>${esc(v.t)}</q>
      <small>${esc(v.b)}${v.a?' · '+esc(v.a):''}${v.by?` · ${esc(v.by)}님의 선물`:''}${n?` · ${n}명이 밑줄`:''}</small></a></li>`;
  }).join('');
  $('#myGifts').querySelectorAll('.del').forEach(btn=>btn.addEventListener('click', async ()=>{
    if (btn.dataset.armed!=='1'){ btn.dataset.armed='1'; btn.textContent='정말 지울까요? 한 번 더 누르면 언덕의 꽃도 사라져요'; return; }
    btn.disabled=true;
    try {
      const r=await fetch('/api/garden?do=delgift',{method:'POST',headers:{'Content-Type':'application/json','x-garden-visitor':visitorId()},body:JSON.stringify({id:btn.dataset.id})});
      if (!r.ok) throw 0;
      renderMine(V);
    } catch(e){ btn.disabled=false; btn.textContent='지우지 못했어요 · 다시 눌러 주세요'; btn.dataset.armed='1'; }
  }));
}
$('#clearAsk').addEventListener('click',()=>{ $('#clearAsk').hidden=true; $('#clearConfirm').hidden=false; $('#clearNo').focus(); });
$('#clearNo').addEventListener('click',()=>{ $('#clearConfirm').hidden=true; $('#clearAsk').hidden=false; $('#clearAsk').focus(); });
$('#clearYes').addEventListener('click',()=>{
  try { [ARCHIVE_KEY,BOUQUET_KEY,PILE_KEY,MEMO_KEY].forEach(k=>localStorage.removeItem(k)); } catch(e){}
  if (isOwner()) schedulePublish();   // 주인 기기면 서버 꽃밭(다른 기기·/view)도 비움
  $('#clearConfirm').hidden=true; $('#clearAsk').hidden=false; main();
});
main();
