/* 한국어 / English / Français 전환 (라이브러리 없음)
   - 언어: 주소 ?lang=ko|en|fr > 이 브라우저에서 고른 언어(localStorage 'peakaboo-lang') > 브라우저 언어(프랑스어면 Français, 한국어가 아니면 English)
   - 코드 곳곳의 한국어 문구는 그대로 두고, 화면에 나타나는 글자(텍스트·aria-label·title·placeholder)를 이 사전으로 바꿈.
     MutationObserver가 새로 그려지는 글자도 바로 바꿈. 한국어로 돌리면 원래 글자로 되돌림
   - ' · '로 이어진 문구는 조각마다 바꿈 → 책 이름·이름 같은 직접 쓴 글은 사전에 없으니 그대로 남음
   - 책 이름·작가·밑줄 문장·메모·선물 내용은 번역하지 않음(NO_TR). 새 화면 문구를 더하면 DICT_EN·DICT_FR(또는 PAT_EN·PAT_FR)에 꼭 함께 넣을 것 */
(function(){
const DICT_EN={
  // 첫 화면
  '밑줄 먹는 여우 · 프로토타입':'The Fox Who Eats Underlines','밑줄 먹는 여우':'The Fox Who Eats Underlines','프로토타입':'prototype',
  '밑줄 먹는 여우 · 보기 전용':'The Fox Who Eats Underlines · view only','보기 전용':'view only',
  '책장을 펼치는 중…':'Opening the bookshelf…',
  '커서를 움직이면 여우가 따라와요':'The fox follows your cursor','안쪽에 커서를 두면 더 깊이 들어가요':'rest it deep inside to walk further in',
  '책장을 누르면 책을 먹어요':'click the shelf and it eats a book','꽃을 누르면 그 책의 꿈을 꿔요':'tap a flower to dream that book',
  '풀밭의 꽃을 누르면 그 책의 꿈을 꿔요':'tap a flower to dream that book',
  '오른쪽 선물 버튼으로 여우에게 책을 선물해요':'use the gift button to give the fox a book',
  '아직 핀 꽃이 없어요':'No flowers yet','오른쪽 선물 버튼으로 여우에게 첫 책을 선물해 주세요':'give the fox its first book with the gift button',
  '꽃밭을 불러오지 못했어요':"Couldn't load the garden",'잠시 뒤 새로고침해 주세요':'please refresh in a moment',
  '보기 전용이에요':"You're viewing", '풀밭의 꽃을 누르면 그 책을 볼 수 있어요':'tap a flower to see its book',
  '책을 들고 앉았어요':'Sitting with the book','2를 누르면 먹어요':'press 2 to eat it',
  '책 데이터를 불러오지 못했어요':"Couldn't load the books",'data/books.json 을 확인해 주세요.':'Please check data/books.json.',
  '책장. 누르면 여우가 책을 한 권 꺼내 먹어요':'Bookshelf. Click and the fox takes a book and eats it','책장 (보기 전용)':'Bookshelf (view only)',
  '여우가 먹은 책 더미':'Pile of books the fox ate','그릴 준비':'getting ready',
  // 도구 버튼
  '여우의 언덕 도구':"Fox's hill tools",'먹은 책 모아 보기':'All the books it ate','받은 선물 모아 보기':'Gifts received',
  '여우에게 책 선물하기':'Give the fox a book','보기 전용 링크 · 다른 기기 연결':'View-only link · connect a device',
  '먹은 책 · 내가 남긴 것 보기':'Books eaten · what I left','꽃 잘라 꽃다발 받기':'Cut flowers for a bouquet','꽃 자르기':'Cut flowers',
  '한국어로 보기':'한국어로 보기','View in English':'View in English',
  // 비밀번호·기기 연결
  '이 꽃밭의 주인이라면':'If this garden is yours,','비밀번호를 넣어 주세요':'enter your password',
  '이 기기에서도 책을 기록하고, 다른 기기에서 쓴 기록도 함께 볼 수 있어요.':'You can record books on this device too and see entries from your other devices.',
  '보기 전용 링크를 복사했어요':'View-only link copied',
  '휴대폰·다른 컴퓨터에서도 기록하려면 비밀번호를 정해 두세요. 그 기기에서 이 버튼을 누르고 넣으면 돼요.':'To record from your phone or another computer, set a password. Then press this button on that device and enter it.',
  '연결하기':'Connect','닫기':'Close','비밀번호':'Password','비밀번호 정하기':'Set password','새 비밀번호 (4자 이상)':'New password (4+ characters)',
  '다른 기기에서 기록하기':'Record from another device','다른 기기 연결 비밀번호':'Password for other devices','다른 기기 연결 비밀번호 정하기':'Set a password for other devices',
  '비밀번호를 이미 정해 뒀어요. 새로 넣으면 바뀌어요.':"A password is already set. Enter a new one to change it.",
  '아직 비밀번호를 정하지 않았어요.':"No password set yet.",
  '아직 비밀번호가 없어요. 처음 쓰던 기기에서 이 버튼을 눌러 비밀번호를 먼저 정해 주세요.':'No password yet. Set one first by pressing this button on the device you started with.',
  '저장하는 중…':'Saving…','확인하는 중…':'Checking…',
  '비밀번호를 정했어요. 다른 기기에서 이 버튼을 누르고 넣으면 돼요.':'Password set. Press this button on another device and enter it.',
  '4자 이상으로 정해 주세요':'Please use at least 4 characters','저장하지 못했어요. 잠시 뒤 다시 해 주세요':"Couldn't save. Please try again in a moment",
  '연결했어요! 내 꽃밭을 불러올게요':'Connected! Loading your garden','이 기기에서도 기록할 수 있어요':'You can record on this device too',
  '비밀번호가 달라요. 다시 확인해 주세요':"That password doesn't match. Please check it",'너무 여러 번 틀렸어요. 15분 뒤에 다시 해 주세요':'Too many tries. Please try again in 15 minutes',
  '보기 전용 링크:':'View-only link:','꽃밭이 바뀌면 같은 링크에 자동으로 보여요':'changes show up at the same link automatically',
  '아직 꽃밭 저장소가 연결되지 않았어요 (README의 /view 설정을 봐 주세요)':'Garden storage is not connected yet (see /view setup in the README)',
  '아직 꽃밭 저장소가 연결되지 않았어요':'Garden storage is not connected yet',
  '꽃밭을 올리지 못했어요. 잠시 뒤 다시 눌러 주세요':"Couldn't upload the garden. Please try again in a moment",
  // 꽃 자르기·꽃다발
  '풀밭에 핀 꽃':'Flowers in bloom: ','송이 중':'. Cut','송이를 잘라':'of them and','여우가 꽃다발로 만들어 줄까요?':'let the fox make you a bouquet?',
  '먼저 핀 꽃부터 잘라요. 먹은 책 기록은 모음 페이지에 그대로 남아요.':'Oldest flowers are cut first. Your records stay on the archive page.',
  '잘라 주세요':'Cut them','그만둘래요':'Never mind','자를 꽃 송이 수':'Number of flowers to cut',
  '여우가 하던 일을 마치면 다시 눌러 주세요':'Try again once the fox is done','아직 핀 꽃이 없어요. 여우가 책을 먹으면 꽃이 피어요':'No flowers yet. They bloom when the fox eats a book',
  '꽃다발 받기':'Take the bouquet','여우가 건넨 꽃다발':'Bouquet from the fox','여우가 꽃다발을 건네요':'The fox hands you a bouquet',
  '꽃다발을 받았어요. 풀밭은 다시 고요해졌어요':'Bouquet received. The meadow is quiet again',
  // 꿈 화면
  '인상 깊은 문장':'Underlined lines','메모':'Memo','블로그 서평 읽기':'Read the blog review','고쳐 쓰기':'Edit','이 선물 지우기':'Delete this gift',
  '이 꿈 링크 복사':'Copy link to this dream','꿈에서 깨기':'Wake up','이 꿈의 링크를 복사했어요':'Dream link copied',
  '방금 먹은 책을 기록해 주세요':'Record the book the fox just ate','기록 고쳐 쓰기':'Edit this entry','책 이름':'Book title','작가':'Author',
  '페이지는 적지 않아도 돼요':'page numbers are optional','+ 구절 더하기':'+ Add a line','이 책에 대해 짧게 남겨 두세요':'Leave a short note about this book',
  '기록하기':'Save entry','저장':'Save','그만 고치기':'Stop editing','이 책 지우기':'Delete this book','마음에 남은 문장':'A line that stayed with you',
  '구절':'Line','페이지':'Page','페이지 (선택)':'Page (optional)','이 구절 빼기':'Remove this line',
  '책 이름을 적어 주세요':'Please enter the book title','저장하지 못했어요 (브라우저 저장 공간을 확인해 주세요)':"Couldn't save (check your browser storage)",
  '기록했어요':'Saved','깨어나면 언덕에 꽃이 피어요':'a flower will bloom on the hill when you wake','깨어나면 꽃이 하나 더 피어요':'another flower will bloom when you wake',
  '고친 내용을 저장했어요':'Changes saved','정말 지울까요? 한 번 더 누르면 지워져요':'Really delete? Press again to delete','기록을 지웠어요':'Entry deleted',
  '책 이름을 적어야 기록돼요':'Add a title to save it','그냥 깨려면 한 번 더 눌러요':'press again to just wake up',
  // 나도 밑줄·선물
  '나도 밑줄':'Underline too','잠시 뒤에 다시 눌러 주세요':'Please try again in a moment','밑줄을 남기지 못했어요':"Couldn't add your underline",
  '선물을 지웠어요':'Gift deleted','지우지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요':"Couldn't delete. Check that this device is connected as the garden's owner",
  '마음에 남은 문장 하나와 함께 책을 건네면, 여우가 먹고 그 꿈을 꾼 뒤 언덕에 당신의 꽃이 피어요.':'Hand the fox a book with one line that stayed with you. It will eat it, dream it, and your flower will bloom on the hill.',
  '선택':'optional','밑줄 친 문장':'Underlined line','내 이름':'Your name','꽃에 남아요':'shown on your flower','책 색':'Book color','꽃 색이 돼요':'becomes the flower color',
  '선물하기':'Give','남긴 책과 문장, 이름은 이 꽃밭을 보는 모두에게 보여요.':'The book, line and name you leave are visible to everyone who visits this garden.',
  '밑줄 친 문장을 하나 적어 주세요':'Please add one underlined line','이름(닉네임)을 적어 주세요':'Please enter your name (or nickname)','여우에게 건네는 중…':'Handing it to the fox…',
  '선물은 한 시간에 여섯 권까지예요. 조금 뒤에 다시 해 주세요':'Up to six gifts an hour. Please try again a little later','언덕이 꽃으로 가득 찼어요':'The hill is full of flowers',
  '선물하지 못했어요. 잠시 뒤 다시 해 주세요':"Couldn't send the gift. Please try again in a moment",'선물하지 못했어요. 인터넷 연결을 확인해 주세요':"Couldn't send the gift. Please check your connection",
  '내가 남긴 것은 책 버튼에서 모아 볼 수 있어요':'see what you left from the book button',
  // 모음 페이지
  '여우가 먹은 책 · 밑줄 먹는 여우':'Books the fox ate · The Fox Who Eats Underlines','여우가 먹은 책 · 보기 전용':'Books the fox ate · view only',
  '← 언덕으로 돌아가기':'← Back to the hill','여우가 먹은 책':'Books the fox ate','기록을 불러오는 중이에요':'Loading entries…',
  '받은 선물':'Gifts received','방문자들이 여우에게 선물한 책이에요. 누르면 그 꿈이 열려요. 이상한 선물은 여기서 지울 수 있어요.':'Books visitors gave the fox. Tap one to open its dream. You can delete odd ones here.',
  '내가 남긴 것':'What I left','이 브라우저에서 여우에게 선물한 책과 밑줄 그은 문장이에요.':'Books you gave the fox and lines you underlined, from this browser.',
  '내가 선물한 책':'Books I gave','내가 밑줄 그은 문장':'Lines I underlined',
  "아직 남긴 것이 없어요. 언덕으로 돌아가 선물 버튼으로 여우에게 책을 선물하거나, 꿈속 문장에 '나도 밑줄'을 눌러 보세요.":"Nothing yet. Go back to the hill and give the fox a book, or press 'Underline too' on a line in a dream.",
  '기록 검색':'Search entries','책 이름, 작가, 구절, 메모에서 찾기':'Search titles, authors, lines and memos','먹은 책 목록':'Books eaten','받은 꽃다발':'Bouquets received',
  '기록 모두 지우기':'Delete all records','먹은 책 기록, 메모, 받은 꽃다발, 풀밭의 꽃이 모두 지워져요.':'This deletes all eaten-book records, memos, bouquets and flowers in the meadow.',
  '이 선물은 지워졌거나 찾을 수 없어요':'This gift was deleted or can’t be found',
  '건너뛰기':'Skip','건너뛰고 바로 꿈 보기':'Skip to the dream','꿈 넘기기':'Browse dreams','이전 꿈':'Previous','다음 꿈':'Next',
  '지우기':'Delete','그만두기':'Cancel','아직 기록한 책이 없어요. 풀밭으로 돌아가 책장의 책을 눌러 여우에게 먹여 보세요.':'No books yet. Go back to the meadow and click a book on the shelf to feed the fox.',
  '아직 여우가 먹은 책이 없어요.':"The fox hasn't eaten any books yet.",'새 선물':'New',
  '아직 받은 선물이 없어요. 보기 전용 링크를 친구에게 보내 보세요.':'No gifts yet. Try sending the view-only link to a friend.',
  '정말 지울까요? 한 번 더 누르면 언덕의 꽃도 사라져요':'Really delete? Press again and its flower disappears too',
  '지우지 못했어요 · 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요':"Couldn't delete · check that this device is connected as the garden's owner",'지우지 못했어요':"Couldn't delete",'다시 눌러 주세요':'please press again',
  '소설':'Fiction','시':'Poetry','에세이':'Essay','그 밖에':'Other','전체':'All','장르':'Genre','어떤 책이에요?':'What kind of book?','꽃 모양이 돼요':'sets the flower shape',
  '이 선물의 장르':"This gift's genre",'장르로 골라 보기':'Filter by genre',
  '장르를 바꾸지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요':"Couldn't change the genre. Check that this device is connected as the garden's owner",
};
const ORD=['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
const ord=w=>{ const n=ORD.indexOf(w)+1||+w; return n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th'); };
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const date=(m,d)=>MON[m-1]+' '+d;
const PAT_EN=[
  [/^장르를 '(.+)'\(으\)로 바꿨어요$/, (_,g)=>`Genre changed to '${g}'`],
  [/^언덕의 꽃 모양도 바뀌어요$/, ()=>'the flower on the hill changes too'],
  [/^(.+) 기록이 아직 없어요$/, (_,g)=>`No ${g} entries yet`],
  [/^(.+)님이 여우에게 선물한 책$/, (_,n)=>`A book ${n} gave the fox`],
  [/^(.+)님의 선물$/, (_,n)=>`gift from ${n}`],
  [/^(.+)님이 선물한 (.+) 꽃: 꿈꾸기$/, (_,n,t)=>`${t}, a flower from ${n}: dream it`],
  [/^(.+) 꽃: 다시 꿈꾸기$/, (_,t)=>`${t} flower: dream again`],
  [/^(.+) 다시 꿈꾸기$/, (_,t)=>`Dream ${t} again`],
  [/^(.+) 꿈 보기$/, (_,t)=>`Open the dream of ${t}`],
  [/^(.+)님의 꽃이 언덕에 피었어요$/, (_,n)=>`${n}'s flower bloomed on the hill`],
  [/^새 선물 꽃 (\d+)송이가 피었어요$/, (_,k)=>`${k} new gift flower${k>1?'s':''} bloomed`],
  [/^(.+?)( 외)?님이 보냈어요$/, (_,n,o)=>`from ${n}${o?' and others':''}`],
  [/^(.+)님$/, (_,n)=>n],
  [/^나도 여기 밑줄 \(지금 (\d+)명\)$/, (_,k)=>`Underline this too (${k} so far)`],
  [/^(\d+)명이 밑줄$/, (_,k)=>`${k} underlined`],
  [/^나도 밑줄 (\d+)$/, (_,k)=>`${k} underlined`],
  [/^받은 선물 모아 보기 \(새 선물 (\d+)개\)$/, (_,k)=>`Gifts received (${k} new)`],
  [/^책 색 (\d+)$/, (_,k)=>`Book color ${k}`],
  [/^여우가 먹은 책 (\d+)권$/, (_,k)=>`${k} books the fox ate`],
  [/^책 (\d+)권을 먹고 핀 꽃 (\d+)송이$/, (_,a,b)=>`${b} flower${b>1?'s':''} from ${a} book${a>1?'s':''}`],
  [/^꽃다발을 받았어요\. 풀밭엔 꽃 (\d+)송이가 남아 있어요$/, (_,k)=>`Bouquet received. ${k} flower${k>1?'s':''} left in the meadow`],
  [/^같은 책의 (\S+) 번째 기록으로 남겼어요$/, (_,w)=>`Saved as the ${ord(w)} entry for this book`],
  [/^(\S+) 번째 기록$/, (_,w)=>`${ord(w)} entry`],
  [/^(\d+)월 (\d+)일에 먹음$/, (_,m,d)=>`eaten ${date(m,d)}`],
  [/^(\d+)월 (\d+)일에 선물$/, (_,m,d)=>`given ${date(m,d)}`],
  [/^(\d+)월 (\d+)일$/, (_,m,d)=>date(m,d)],
  [/^구절 (\d+)개$/, (_,k)=>`${k} line${k>1?'s':''}`],
  [/^(\d+)송이$/, (_,k)=>`${k} flower${k>1?'s':''}`],
  [/^(\d+)권$/, (_,k)=>`${k} book${k>1?'s':''}`],
  [/^(\d+)개$/, (_,k)=>`${k}`],
  [/^여우가 먹고 꿈꾼 기록 (\d+)개\. 책을 누르면 그 꿈을 다시 펼쳐요\.$/, (_,k)=>`${k} entr${k>1?'ies':'y'} the fox ate and dreamed. Tap a book to open its dream again.`],
  [/^'(.*)' 검색 결과 (\d+)개$/, (_,q,k)=>`${k} result${k>1?'s':''} for '${q}'`],
  [/^'(.*)'이\(가\) 들어간 기록이 없어요$/, (_,q)=>`No entries with '${q}'`],
  [/^보기 전용 링크: (.+)$/, (_,u)=>`View-only link: ${u}`],
];
const DICT_FR={
  "밑줄 먹는 여우 · 프로토타입":"Le renard qui dévore les passages soulignés",
  "밑줄 먹는 여우":"Le renard qui dévore les passages soulignés",
  "프로토타입":"prototype",
  "밑줄 먹는 여우 · 보기 전용":"Le renard qui dévore les passages soulignés · consultation",
  "보기 전용":"consultation",
  "책장을 펼치는 중…":"Ouverture de la bibliothèque…",
  "커서를 움직이면 여우가 따라와요":"Le renard suit votre curseur",
  "안쪽에 커서를 두면 더 깊이 들어가요":"laissez-le au fond pour avancer",
  "책장을 누르면 책을 먹어요":"cliquez sur l’étagère pour qu’il mange un livre",
  "꽃을 누르면 그 책의 꿈을 꿔요":"touchez une fleur pour rêver de son livre",
  "풀밭의 꽃을 누르면 그 책의 꿈을 꿔요":"touchez une fleur pour rêver de son livre",
  "오른쪽 선물 버튼으로 여우에게 책을 선물해요":"offrez un livre au renard avec le bouton cadeau",
  "아직 핀 꽃이 없어요":"Aucune fleur pour l’instant",
  "오른쪽 선물 버튼으로 여우에게 첫 책을 선물해 주세요":"offrez-lui son premier livre avec le bouton cadeau",
  "꽃밭을 불러오지 못했어요":"Impossible de charger le jardin",
  "잠시 뒤 새로고침해 주세요":"rechargez la page dans un instant",
  "보기 전용이에요":"Mode consultation",
  "풀밭의 꽃을 누르면 그 책을 볼 수 있어요":"touchez une fleur pour voir son livre",
  "책을 들고 앉았어요":"Assis avec le livre",
  "2를 누르면 먹어요":"appuyez sur 2 pour le manger",
  "책 데이터를 불러오지 못했어요":"Impossible de charger les livres",
  "data/books.json 을 확인해 주세요.":"Vérifiez data/books.json.",
  "책장. 누르면 여우가 책을 한 권 꺼내 먹어요":"Bibliothèque. Cliquez et le renard prend un livre pour le manger",
  "책장 (보기 전용)":"Bibliothèque (consultation)",
  "여우가 먹은 책 더미":"Pile des livres mangés par le renard",
  "그릴 준비":"préparation",
  "여우의 언덕 도구":"Outils de la colline",
  "먹은 책 모아 보기":"Tous les livres mangés",
  "받은 선물 모아 보기":"Cadeaux reçus",
  "여우에게 책 선물하기":"Offrir un livre au renard",
  "보기 전용 링크 · 다른 기기 연결":"Lien de consultation · connecter un appareil",
  "먹은 책 · 내가 남긴 것 보기":"Livres mangés · mes traces",
  "꽃 잘라 꽃다발 받기":"Couper des fleurs pour un bouquet",
  "꽃 자르기":"Couper des fleurs",
  "한국어로 보기":"한국어로 보기",
  "View in English":"View in English",
  "이 꽃밭의 주인이라면":"Si ce jardin est le vôtre,",
  "비밀번호를 넣어 주세요":"entrez votre mot de passe",
  "이 기기에서도 책을 기록하고, 다른 기기에서 쓴 기록도 함께 볼 수 있어요.":"Vous pourrez noter vos livres sur cet appareil et retrouver ce que vous avez écrit ailleurs.",
  "보기 전용 링크를 복사했어요":"Lien de consultation copié",
  "휴대폰·다른 컴퓨터에서도 기록하려면 비밀번호를 정해 두세요. 그 기기에서 이 버튼을 누르고 넣으면 돼요.":"Pour écrire depuis votre téléphone ou un autre ordinateur, choisissez un mot de passe, puis appuyez sur ce bouton sur cet appareil et saisissez-le.",
  "연결하기":"Connecter",
  "닫기":"Fermer",
  "비밀번호":"Mot de passe",
  "비밀번호 정하기":"Choisir le mot de passe",
  "새 비밀번호 (4자 이상)":"Nouveau mot de passe (4 caractères min.)",
  "다른 기기에서 기록하기":"Écrire depuis un autre appareil",
  "다른 기기 연결 비밀번호":"Mot de passe pour les autres appareils",
  "다른 기기 연결 비밀번호 정하기":"Choisir un mot de passe pour les autres appareils",
  "비밀번호를 이미 정해 뒀어요. 새로 넣으면 바뀌어요.":"Un mot de passe existe déjà. Saisissez-en un nouveau pour le changer.",
  "아직 비밀번호를 정하지 않았어요.":"Aucun mot de passe pour l’instant.",
  "아직 비밀번호가 없어요. 처음 쓰던 기기에서 이 버튼을 눌러 비밀번호를 먼저 정해 주세요.":"Pas encore de mot de passe. Choisissez-en un d’abord avec ce bouton sur votre premier appareil.",
  "저장하는 중…":"Enregistrement…",
  "확인하는 중…":"Vérification…",
  "비밀번호를 정했어요. 다른 기기에서 이 버튼을 누르고 넣으면 돼요.":"Mot de passe enregistré. Appuyez sur ce bouton sur un autre appareil et saisissez-le.",
  "4자 이상으로 정해 주세요":"Au moins 4 caractères, s’il vous plaît",
  "저장하지 못했어요. 잠시 뒤 다시 해 주세요":"Échec de l’enregistrement. Réessayez dans un instant",
  "연결했어요! 내 꽃밭을 불러올게요":"Connecté ! Chargement de votre jardin",
  "이 기기에서도 기록할 수 있어요":"Vous pouvez aussi écrire sur cet appareil",
  "비밀번호가 달라요. 다시 확인해 주세요":"Mot de passe incorrect. Vérifiez-le",
  "너무 여러 번 틀렸어요. 15분 뒤에 다시 해 주세요":"Trop d’essais. Réessayez dans 15 minutes",
  "보기 전용 링크:":"Lien de consultation :",
  "꽃밭이 바뀌면 같은 링크에 자동으로 보여요":"les changements apparaissent au même lien",
  "아직 꽃밭 저장소가 연결되지 않았어요 (README의 /view 설정을 봐 주세요)":"Le stockage du jardin n’est pas encore relié (voir la configuration /view dans le README)",
  "아직 꽃밭 저장소가 연결되지 않았어요":"Le stockage du jardin n’est pas encore relié",
  "꽃밭을 올리지 못했어요. 잠시 뒤 다시 눌러 주세요":"Impossible d’envoyer le jardin. Réessayez dans un instant",
  "풀밭에 핀 꽃":"Fleurs écloses : ",
  "송이 중":". En couper",
  "송이를 잘라":"et",
  "여우가 꽃다발로 만들어 줄까요?":"laisser le renard en faire un bouquet ?",
  "먼저 핀 꽃부터 잘라요. 먹은 책 기록은 모음 페이지에 그대로 남아요.":"Les plus anciennes sont coupées d’abord. Vos lectures restent dans l’archive.",
  "잘라 주세요":"Couper",
  "그만둘래요":"Annuler",
  "자를 꽃 송이 수":"Nombre de fleurs à couper",
  "여우가 하던 일을 마치면 다시 눌러 주세요":"Réessayez quand le renard aura fini",
  "아직 핀 꽃이 없어요. 여우가 책을 먹으면 꽃이 피어요":"Aucune fleur pour l’instant. Elles éclosent quand le renard mange un livre",
  "꽃다발 받기":"Prendre le bouquet",
  "여우가 건넨 꽃다발":"Bouquet offert par le renard",
  "여우가 꽃다발을 건네요":"Le renard vous tend un bouquet",
  "꽃다발을 받았어요. 풀밭은 다시 고요해졌어요":"Bouquet reçu. La prairie est de nouveau calme",
  "인상 깊은 문장":"Passages soulignés",
  "메모":"Note",
  "블로그 서평 읽기":"Lire la critique sur le blog",
  "고쳐 쓰기":"Modifier",
  "이 선물 지우기":"Supprimer ce cadeau",
  "이 꿈 링크 복사":"Copier le lien de ce rêve",
  "꿈에서 깨기":"Se réveiller",
  "이 꿈의 링크를 복사했어요":"Lien du rêve copié",
  "방금 먹은 책을 기록해 주세요":"Notez le livre que le renard vient de manger",
  "기록 고쳐 쓰기":"Modifier cette lecture",
  "책 이름":"Titre du livre",
  "작가":"Auteur",
  "페이지는 적지 않아도 돼요":"la page est facultative",
  "+ 구절 더하기":"+ Ajouter un passage",
  "이 책에 대해 짧게 남겨 두세요":"Quelques mots sur ce livre",
  "기록하기":"Enregistrer",
  "저장":"Enregistrer",
  "그만 고치기":"Arrêter de modifier",
  "이 책 지우기":"Supprimer ce livre",
  "마음에 남은 문장":"Un passage qui vous est resté",
  "구절":"Passage",
  "페이지":"Page",
  "페이지 (선택)":"Page (facultatif)",
  "이 구절 빼기":"Retirer ce passage",
  "책 이름을 적어 주세요":"Indiquez le titre du livre",
  "저장하지 못했어요 (브라우저 저장 공간을 확인해 주세요)":"Échec de l’enregistrement (vérifiez le stockage du navigateur)",
  "기록했어요":"Enregistré",
  "깨어나면 언덕에 꽃이 피어요":"une fleur éclora sur la colline au réveil",
  "깨어나면 꽃이 하나 더 피어요":"une autre fleur éclora au réveil",
  "고친 내용을 저장했어요":"Modifications enregistrées",
  "정말 지울까요? 한 번 더 누르면 지워져요":"Vraiment supprimer ? Appuyez encore pour confirmer",
  "기록을 지웠어요":"Lecture supprimée",
  "책 이름을 적어야 기록돼요":"Ajoutez un titre pour enregistrer",
  "그냥 깨려면 한 번 더 눌러요":"appuyez encore pour simplement vous réveiller",
  "나도 밑줄":"Moi aussi",
  "잠시 뒤에 다시 눌러 주세요":"Réessayez dans un instant",
  "밑줄을 남기지 못했어요":"Impossible d’ajouter votre soulignement",
  "선물을 지웠어요":"Cadeau supprimé",
  "지우지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요":"Échec de la suppression. Vérifiez que cet appareil est connecté comme propriétaire du jardin",
  "마음에 남은 문장 하나와 함께 책을 건네면, 여우가 먹고 그 꿈을 꾼 뒤 언덕에 당신의 꽃이 피어요.":"Offrez au renard un livre avec un passage qui vous a marqué. Il le mangera, en rêvera, et votre fleur éclora sur la colline.",
  "선택":"facultatif",
  "밑줄 친 문장":"Passage souligné",
  "내 이름":"Votre nom",
  "꽃에 남아요":"affiché sur votre fleur",
  "책 색":"Couleur du livre",
  "꽃 색이 돼요":"devient la couleur de la fleur",
  "선물하기":"Offrir",
  "남긴 책과 문장, 이름은 이 꽃밭을 보는 모두에게 보여요.":"Le livre, le passage et le nom laissés sont visibles par tous les visiteurs de ce jardin.",
  "밑줄 친 문장을 하나 적어 주세요":"Ajoutez un passage souligné",
  "이름(닉네임)을 적어 주세요":"Indiquez votre nom (ou pseudo)",
  "여우에게 건네는 중…":"Le renard le reçoit…",
  "선물은 한 시간에 여섯 권까지예요. 조금 뒤에 다시 해 주세요":"Six cadeaux maximum par heure. Réessayez un peu plus tard",
  "언덕이 꽃으로 가득 찼어요":"La colline est couverte de fleurs",
  "선물하지 못했어요. 잠시 뒤 다시 해 주세요":"Le cadeau n’a pas pu être envoyé. Réessayez dans un instant",
  "선물하지 못했어요. 인터넷 연결을 확인해 주세요":"Le cadeau n’a pas pu être envoyé. Vérifiez votre connexion",
  "내가 남긴 것은 책 버튼에서 모아 볼 수 있어요":"retrouvez vos traces avec le bouton livre",
  "여우가 먹은 책 · 밑줄 먹는 여우":"Livres mangés · Le renard qui dévore les passages soulignés",
  "여우가 먹은 책 · 보기 전용":"Livres mangés · consultation",
  "← 언덕으로 돌아가기":"← Retour à la colline",
  "여우가 먹은 책":"Livres mangés par le renard",
  "기록을 불러오는 중이에요":"Chargement…",
  "받은 선물":"Cadeaux reçus",
  "방문자들이 여우에게 선물한 책이에요. 누르면 그 꿈이 열려요. 이상한 선물은 여기서 지울 수 있어요.":"Les livres offerts au renard par les visiteurs. Touchez-en un pour ouvrir son rêve. Vous pouvez supprimer ici les cadeaux indésirables.",
  "내가 남긴 것":"Mes traces",
  "이 브라우저에서 여우에게 선물한 책과 밑줄 그은 문장이에요.":"Les livres offerts et les passages soulignés depuis ce navigateur.",
  "내가 선물한 책":"Livres offerts",
  "내가 밑줄 그은 문장":"Passages soulignés",
  "아직 남긴 것이 없어요. 언덕으로 돌아가 선물 버튼으로 여우에게 책을 선물하거나, 꿈속 문장에 '나도 밑줄'을 눌러 보세요.":"Rien pour l’instant. Retournez sur la colline pour offrir un livre au renard, ou appuyez sur « Moi aussi » sous un passage dans un rêve.",
  "기록 검색":"Rechercher",
  "책 이름, 작가, 구절, 메모에서 찾기":"Titres, auteurs, passages, notes",
  "먹은 책 목록":"Livres mangés",
  "받은 꽃다발":"Bouquets reçus",
  "기록 모두 지우기":"Tout effacer",
  "먹은 책 기록, 메모, 받은 꽃다발, 풀밭의 꽃이 모두 지워져요.":"Les lectures, notes, bouquets et fleurs de la prairie seront tous effacés.",
  "이 선물은 지워졌거나 찾을 수 없어요":"Ce cadeau a été supprimé ou est introuvable",
  "건너뛰기":"Passer","건너뛰고 바로 꿈 보기":"Passer directement au rêve","꿈 넘기기":"Parcourir les rêves","이전 꿈":"Précédent","다음 꿈":"Suivant",
  "지우기":"Effacer",
  "그만두기":"Annuler",
  "아직 기록한 책이 없어요. 풀밭으로 돌아가 책장의 책을 눌러 여우에게 먹여 보세요.":"Aucun livre pour l’instant. Retournez dans la prairie et cliquez sur un livre de l’étagère pour nourrir le renard.",
  "아직 여우가 먹은 책이 없어요.":"Le renard n’a encore mangé aucun livre.",
  "새 선물":"Nouveau",
  "아직 받은 선물이 없어요. 보기 전용 링크를 친구에게 보내 보세요.":"Aucun cadeau pour l’instant. Envoyez le lien de consultation à un ami.",
  "정말 지울까요? 한 번 더 누르면 언덕의 꽃도 사라져요":"Vraiment supprimer ? Appuyez encore : sa fleur disparaîtra aussi",
  "지우지 못했어요 · 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요":"Échec de la suppression · vérifiez que cet appareil est connecté comme propriétaire",
  "지우지 못했어요":"Échec de la suppression",
  "다시 눌러 주세요":"appuyez de nouveau",
  '소설':'Roman','시':'Poésie','에세이':'Essai','그 밖에':'Autre','전체':'Tout','장르':'Genre','어떤 책이에요?':'Quel genre de livre ?','꽃 모양이 돼요':'donne la forme de la fleur',
  '이 선물의 장르':'Genre de ce cadeau','장르로 골라 보기':'Trier par genre',
  '장르를 바꾸지 못했어요. 이 기기가 꽃밭 주인으로 연결돼 있는지 확인해 주세요':"Impossible de changer le genre. Vérifiez que cet appareil est connecté comme propriétaire du jardin",
};

const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const dateFr=(m,d)=>(+d===1?'1er':d)+' '+MOIS[m-1];
const ordFr=w=>{ const n=ORD.indexOf(w)+1||+w; return n===1?'1re':n+'e'; };
const pl=(k,one,many)=>(+k>1?many:one);
const PAT_FR=[
  [/^장르를 '(.+)'\(으\)로 바꿨어요$/, (_,g)=>`Genre changé : « ${g} »`],
  [/^언덕의 꽃 모양도 바뀌어요$/, ()=>'la fleur sur la colline change aussi'],
  [/^(.+) 기록이 아직 없어요$/, (_,g)=>`Pas encore de lecture : ${g}`],
  [/^(.+)님이 여우에게 선물한 책$/, (_,n)=>`Un livre offert au renard par ${n}`],
  [/^(.+)님의 선물$/, (_,n)=>`cadeau de ${n}`],
  [/^(.+)님이 선물한 (.+) 꽃: 꿈꾸기$/, (_,n,t)=>`${t}, une fleur de ${n} : en rêver`],
  [/^(.+) 꽃: 다시 꿈꾸기$/, (_,t)=>`Fleur de ${t} : en rêver à nouveau`],
  [/^(.+) 다시 꿈꾸기$/, (_,t)=>`Rêver à nouveau de ${t}`],
  [/^(.+) 꿈 보기$/, (_,t)=>`Ouvrir le rêve de ${t}`],
  [/^(.+)님의 꽃이 언덕에 피었어요$/, (_,n)=>`La fleur de ${n} a éclos sur la colline`],
  [/^새 선물 꽃 (\d+)송이가 피었어요$/, (_,k)=>`${k} ${pl(k,'nouvelle fleur-cadeau a éclos','nouvelles fleurs-cadeaux ont éclos')}`],
  [/^(.+?)( 외)?님이 보냈어요$/, (_,n,o)=>`de la part de ${n}${o?' et d’autres':''}`],
  [/^(.+)님$/, (_,n)=>n],
  [/^나도 여기 밑줄 \(지금 (\d+)명\)$/, (_,k)=>`Souligner aussi (${k} pour l’instant)`],
  [/^(\d+)명이 밑줄$/, (_,k)=>`${k} ${pl(k,'soulignement','soulignements')}`],
  [/^나도 밑줄 (\d+)$/, (_,k)=>`${k} ${pl(k,'soulignement','soulignements')}`],
  [/^받은 선물 모아 보기 \(새 선물 (\d+)개\)$/, (_,k)=>`Cadeaux reçus (${k} ${pl(k,'nouveau','nouveaux')})`],
  [/^책 색 (\d+)$/, (_,k)=>`Couleur ${k}`],
  [/^여우가 먹은 책 (\d+)권$/, (_,k)=>`${k} ${pl(k,'livre mangé','livres mangés')} par le renard`],
  [/^책 (\d+)권을 먹고 핀 꽃 (\d+)송이$/, (_,a,b)=>`${b} ${pl(b,'fleur','fleurs')} pour ${a} ${pl(a,'livre','livres')}`],
  [/^꽃다발을 받았어요\. 풀밭엔 꽃 (\d+)송이가 남아 있어요$/, (_,k)=>`Bouquet reçu. Il reste ${k} ${pl(k,'fleur','fleurs')} dans la prairie`],
  [/^같은 책의 (\S+) 번째 기록으로 남겼어요$/, (_,w)=>`Enregistré comme ${ordFr(w)} lecture de ce livre`],
  [/^(\S+) 번째 기록$/, (_,w)=>`${ordFr(w)} lecture`],
  [/^(\d+)월 (\d+)일에 먹음$/, (_,m,d)=>`mangé le ${dateFr(m,d)}`],
  [/^(\d+)월 (\d+)일에 선물$/, (_,m,d)=>`offert le ${dateFr(m,d)}`],
  [/^(\d+)월 (\d+)일$/, (_,m,d)=>dateFr(m,d)],
  [/^구절 (\d+)개$/, (_,k)=>`${k} ${pl(k,'passage','passages')}`],
  [/^(\d+)송이$/, (_,k)=>`${k} ${pl(k,'fleur','fleurs')}`],
  [/^(\d+)권$/, (_,k)=>`${k} ${pl(k,'livre','livres')}`],
  [/^(\d+)개$/, (_,k)=>`${k}`],
  [/^여우가 먹고 꿈꾼 기록 (\d+)개\. 책을 누르면 그 꿈을 다시 펼쳐요\.$/, (_,k)=>`${k} ${pl(k,'lecture mangée et rêvée','lectures mangées et rêvées')} par le renard. Touchez un livre pour rouvrir son rêve.`],
  [/^'(.*)' 검색 결과 (\d+)개$/, (_,q,k)=>`${k} ${pl(k,'résultat','résultats')} pour « ${q} »`],
  [/^'(.*)'이\(가\) 들어간 기록이 없어요$/, (_,q)=>`Aucune lecture avec « ${q} »`],
  [/^보기 전용 링크: (.+)$/, (_,u)=>`Lien de consultation : ${u}`],
];
const LANGS={en:[DICT_EN,PAT_EN], fr:[DICT_FR,PAT_FR]};
const NO_TR='.dtitle,.dauthor,.qt,.memo-view,.g3,.card strong,.card em,.card q,#myLikes q,textarea,input,select,script,style,[data-notr]';
const KO=/[가-힣]/;
function trSeg(s){
  const L=LANGS[window.LANG]; if (!L) return null;
  const [D,P]=L;
  if (D[s]!=null) return D[s];
  for (const [re,fn] of P){ const m=s.match(re); if (m) return fn(...m); }
  return null;
}
function tr(str){
  const t=str.trim(); if (!t || !KO.test(t)) return null;
  const whole=trSeg(t);
  let out=whole;
  if (out==null){
    const parts=t.split(' · '); if (parts.length<2) return null;
    let hit=false; const res=parts.map(p=>{ const r=trSeg(p.trim()); if (r!=null){ hit=true; return r; } return p; });
    if (!hit) return null; out=res.join(' · ');
  }
  const lead=str.match(/^\s*/)[0], tail=str.match(/\s*$/)[0];
  return lead+out+tail;
}
const origText=new WeakMap(), origAttr=new WeakMap(), ATTRS=['aria-label','title','placeholder'];
function skip(el){ return el && el.closest && el.closest(NO_TR); }
function doText(node){
  if (skip(node.parentElement)) return;
  const v=node.nodeValue, r=tr(v);
  if (r!=null && r!==v){ origText.set(node, v); node.nodeValue=r; }
}
function doAttrs(el){
  if (el.closest('script,style,[data-notr]')) return;
  for (const a of ATTRS){
    const v=el.getAttribute && el.getAttribute(a); if (!v) continue;
    const r=tr(v); if (r!=null && r!==v){ let m=origAttr.get(el); if (!m){ m={}; origAttr.set(el,m); } m[a]=v; el.setAttribute(a,r); }
  }
}
const touched=new Set();
function walk(root){
  if (root.nodeType===3){ doText(root); touched.add(root); return; }
  if (root.nodeType!==1 && root.nodeType!==9) return;
  if (root.nodeType===1){ doAttrs(root); touched.add(root); }
  const w=document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  for (let n=w.nextNode(); n; n=w.nextNode()){ if (n.nodeType===3) doText(n); else doAttrs(n); touched.add(n); }
}
let obs=null;
function translateAll(){
  walk(document.documentElement);
  const t=tr(document.title); if (t){ origText.set(document, document.title); document.title=t; }
  if (!obs){
    obs=new MutationObserver(list=>{ for (const m of list){
      if (m.type==='childList') m.addedNodes.forEach(walk);
      else if (m.type==='characterData') doText(m.target);
      else if (m.type==='attributes') doAttrs(m.target);
    } });
    obs.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
}
function restoreAll(){
  if (obs){ obs.disconnect(); obs=null; }
  for (const n of touched){
    if (n.nodeType===3){ const v=origText.get(n); if (v!=null && n.isConnected) n.nodeValue=v; }
    else { const m=origAttr.get(n); if (m) for (const a in m) n.setAttribute(a,m[a]); }
  }
  touched.clear();
  const t=origText.get(document); if (t) document.title=t;
}
function pickLang(){
  const q=new URLSearchParams(location.search).get('lang');
  const ok=v=>v==='ko'||v==='en'||v==='fr';
  if (ok(q)){ try { localStorage.setItem('peakaboo-lang',q); } catch(e){} return q; }
  try { const s=localStorage.getItem('peakaboo-lang'); if (ok(s)) return s; } catch(e){}
  const nav=navigator.language||'ko';
  return /^ko\b/i.test(nav) ? 'ko' : /^fr\b/i.test(nav) ? 'fr' : 'en';
}
window.LANG=pickLang();
document.documentElement.lang=LANG;
window.setLang=function(l){
  if (l===LANG) return;
  restoreAll(); LANG=l; document.documentElement.lang=l;
  try { localStorage.setItem('peakaboo-lang',l); } catch(e){}
  if (l!=='ko') translateAll();
  paintBtn();
};
function paintBtn(){
  document.querySelectorAll('#langBtn button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.l===LANG)));
}
function boot(){
  if (!document.getElementById('langBtn')){
    const g=document.createElement('div'); g.id='langBtn'; g.setAttribute('role','group'); g.setAttribute('aria-label','Language / 언어 / Langue'); g.setAttribute('data-notr','');
    for (const [l,txt,lab] of [['ko','한','한국어로 보기'],['en','EN','View in English'],['fr','FR','Voir en français']]){
      const b=document.createElement('button'); b.type='button'; b.dataset.l=l; b.textContent=txt; b.lang=l; b.setAttribute('aria-label',lab);
      b.addEventListener('click', ()=>setLang(l)); g.appendChild(b);
    }
    document.body.appendChild(g);
  }
  paintBtn();
  if (LANG!=='ko') translateAll();
}
if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
