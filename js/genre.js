/* 책 장르: 소설 · 시 · 에세이 · 그 밖에. 장르마다 꽃 모양이 하나로 정해짐 (꽃 색은 책 색 그대로)
   - 내 책은 b.genre, 손님 선물은 g.genre 에 키('novel'|'poem'|'essay'|'etc')로 저장
   - 장르가 없는 예전 선물은 '그 밖에', 장르가 없는 예전 내 책은 '소설'로 봄 (bookGenre). 지금까지 기록한 책이 모두 소설이라서
   - main.js(언덕 꽃)·archive.js(모음 페이지 꽃) 둘 다 genreFlower()로 같은 꽃을 그림
   - 나중에 소설을 세부 장르로 나누면 남는 꽃 그림(f2 f4 f7 f8 f9)을 쓰면 됨 */
const GENRES=[
  {k:'novel', label:'소설',   f:'f5'},
  {k:'poem',  label:'시',     f:'f3'},
  {k:'essay', label:'에세이', f:'f6'},
  {k:'etc',   label:'그 밖에', f:'f1'},
];
const GENRE_KEYS=GENRES.map(g=>g.k);
function genreOf(x){ const k=x && typeof x==='object' ? x.genre : x; return GENRE_KEYS.includes(k) ? k : 'etc'; }
/* 책 하나의 장르: 손님 선물(guest)은 없으면 '그 밖에', 내 책은 없으면 '소설' */
function bookGenre(b){ if (!b) return 'etc'; if (b.guest) return genreOf(b); return GENRE_KEYS.includes(b.genre) ? b.genre : 'novel'; }
function genreLabel(k){ return GENRES.find(g=>g.k===genreOf(k)).label; }
function genreFlower(k){ return GENRES.find(g=>g.k===genreOf(k)).f; }
/* 장르 고르는 버튼 묶음 (라디오). name: input 이름, cur: 지금 장르 */
function genrePicker(name, cur, cls){
  cur=genreOf(cur);
  return `<span class="genre-pick${cls?' '+cls:''}">${GENRES.map(g=>
    `<label class="gp"><input type="radio" name="${name}" value="${g.k}"${g.k===cur?' checked':''}><span>${g.label}</span></label>`).join('')}</span>`;
}
function pickedGenre(root, name){ const i=root.querySelector(`input[name="${name}"]:checked`); return genreOf(i&&i.value); }
