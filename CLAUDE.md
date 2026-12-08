# 밑줄 먹는 여우 — 작업 안내

독서 구절 아카이브 웹사이트. 크림색 하늘 아래 너른 풀밭에 끝없이 선 책장에서 티벳여우가 책을 꺼내 먹고 잠들면, 그 책의 구절이 꿈속에서 펼쳐진다.

## 구조
- `index.html` — 화면 뼈대
- `css/style.css` — 방(3D), 책장, 여우, 꿈 화면 스타일
- `js/main.js` — 모든 동작 (아래 "동작 흐름" 참고)
- `js/share.js` + `api/garden.js` — 보기 전용 고정 주소 `/view`(vercel.json rewrite → `/`. cleanUrls라 목적지에 .html을 쓰면 404, 모음 페이지는 `/archive?view`): 서버 함수 `/api/garden`(라이브러리 없음, Upstash Redis REST, 환경 변수 KV_REST_API_URL/TOKEN)에 올린 꽃밭(먹은 책·기록·메모·꽃다발)을 읽음. 올리기는 '주인 표'(localStorage `peakaboo-owner`, 헤더 `x-garden-owner`)로: 링크 버튼(`#shareView`)을 처음 누른 브라우저가 입력 없이 주인으로 등록(서버 `peakaboo:owner`에 해시), 그 뒤로 그 브라우저에서만 `savePile`/`writeList`/메모 저장 때마다 `schedulePublish()`가 자동으로 올림(`peakaboo-owned`). 주인 기기는 여러 대(서버 집합 `peakaboo:owners`, 예전 `peakaboo:owner`도 인정): 주인 기기에서 링크 버튼 → `#keyAsk`(data-mode=owner)에서 '다른 기기 연결 비밀번호'를 정함(`?do=pass`, 서버 `peakaboo:pass`에 scrypt). 다른 기기는 `#keyAsk`(login)에 비밀번호 → `?do=login`(GARDEN_KEY도 됨, 15분에 20번 실패 시 429)으로 주인 추가 → 서버 꽃밭을 받아 새로고침. 동기화(js/share.js): 열 때 `pullGarden()`(viewReady, 최대 4초), 탭으로 돌아올 때 visibilitychange → `refreshFromStorage()`(write.js), 올릴 때 헤더 `x-garden-base`(=`peakaboo-synced`)보다 서버가 새것이면 409 → `mergeGarden()`으로 합쳐 다시 올림. 못 올린 변경은 `peakaboo-dirty`. `VIEW`=true면 그 내용만 읽고 아무것도 저장하지 않음, 책 먹기·단축키·꽃 자르기·메모 쓰기 없음(`setupViewMode()`). 예전 `?view=<압축>` 링크도 계속 열림. 로컬 `npx serve`로는 /view·/api가 안 돌아감(Vercel 또는 비슷한 테스트 서버 필요)
- `js/guest.js` — 방문자 참여 (서버 `?do=guests|gift|like|delgift`, Redis `peakaboo:gifts`(해시)·`peakaboo:likes`(해시)·`peakaboo:liked:*`(한 사람 한 번)):
  - 여우에게 책 선물하기: 보기 전용에서만 보이는 선물 버튼(`#gift`) → `#giftForm`(책 이름·작가·밑줄 문장·페이지·이름·책 색) → 서버에 바로 저장(IP마다 1시간 6권, 최대 500권) → `receiveGift()`: 선물 버튼에서 날아온 책을 여우가 받아 앉아 먹고 그 꿈 → 깨면 `afterGuestWake()`가 손님 꽃을 피움. 손님 책은 BOOKS·pile에 넣지 않음(`GUESTS`, 이름표 `g~id`, 꽃은 `.bflower.guest[data-g]`, 누르면 `dreamGuest()` → `dreamAgain(null, 책)`). 꽃 자르기 대상 아님. 주인 기기에서 손님 책 꿈을 열면 '이 선물 지우기'. 손님 꽃 자리는 `spotFor()`가 가운데 띠(z ≤ -280, -190 ≤ x ≤ 470)로만 고름: 맨 앞·책장 옆은 카메라가 안쪽으로 들어가면(cam) 화면 밖으로 빠져 안 보임. 주인 화면은 열 때 지난번 이후 새 선물이 있으면 알려 줌(`noticeNewGifts()`, localStorage `peakaboo-giftseen`)
  - 나도 밑줄: 꿈속 문장마다 `.ul-btn`(`likeButton()`), 키는 `이름표#문장해시`(`likeKey()`), 많을수록 문장 밑 형광 밑줄이 진해짐(`--ul`, `.qt`). 누른 기록은 localStorage `peakaboo-liked`, 방문자 표 `peakaboo-visitor`
  - 내가 남긴 것: 이 브라우저가 선물한 책 `peakaboo-mygifts`([{id,t}]), 밑줄 그은 문장 `peakaboo-liked-info`({키:{s,b,a,by,t,at}}) → 보기 전용 모음 페이지(`/archive?view`) 맨 위 `#mine`(archive.js `renderMine()`). 선물한 책은 거기서 스스로 지울 수 있음(서버가 선물에 `v`=sha('gift|'+방문자 표)를 저장해 확인, 밖으로는 안 보냄)
  - 받은 선물 모아 보기(주인 화면): 도구 버튼 `#toGifts`(선물이 있을 때만, 새 선물 수 배지 = 모음 페이지에서 마지막으로 본 뒤 온 선물, localStorage `peakaboo-giftsread`, `updateGiftsBadge()`) → `archive#gifts`: 모음 페이지 맨 위 `#gifts`(archive.js `renderGifts()`), 최근 것부터, '새 선물' 표시, 주인 기기면 지우기
  - main.js와 이어지는 곳: `renderGarden()`(손님 꽃), `renderDream()`(선물한 사람·밑줄 버튼·지우기), `wake()`(afterGuestWake), `intro()`(`#book-g~id` 링크), `start()`(loadGuests)
- `archive.html` + `js/archive.js` + `css/archive.css` — 먹은 책 모음 페이지 (오른쪽 책 버튼). 위쪽 검색창(`#q`, `applySearch()`): 띄어쓰기로 나눈 낱말이 모두 책 이름·작가·구절·메모에 들어 있는 카드만 보임(카드의 `data-q`). 같은 책 기록이 여럿이면 카드에 '두 번째 기록'. 책을 누르면 `index.html#book-제목`으로 그 꿈을 다시 엶
- `js/write.js` — 책 기록하기 = 꿈 페이지. 책장의 기록 안 된 책(장식 책)을 먹으면 `newDraft(책등 색)` → 꿈 페이지가 쓰기 화면(`renderEditor()`: 책 이름·작가·구절+페이지(선택)·메모) → '기록하기'(`saveFromDream()`). 기록한 책(책장 맨 앞 칸 `.spine.real`, 꽃, 더미)은 읽기 화면, '고쳐 쓰기'(`editingBook`)로 같은 자리에서 고치기·지우기. 깰 때(`beforeWake()`): 책 이름이 있으면 자동 저장, 이름 없이 뭔가 썼으면 한 번 물어봄. 책 목록은 localStorage `peakaboo-books`(`loadBooks()`가 읽음, 예시 책 없음), 메모는 `peakaboo-memo`. 새 기록은 BOOKS 맨 앞 = 책장 맨 앞 칸. 같은 이름의 책도 따로 기록됨: 기록마다 이름표 `b.id`(`bookSlug()` = id 또는 책 이름, 겹치면 `uniqueSlug()`가 '책-이름~2'…), 그래서 메모·꽃·더미·꽃다발이 기록마다 따로. 책 이름만 비교할 땐 `titleSlug()`. 이름을 바꾸거나 지우면 `migrateSlug()`, `commitBooks()`가 맨 앞 칸·더미·꽃밭을 다시 그림. 보기 전용엔 책 목록이 `k`로 함께 올라감(api/garden.js가 정리해 저장)
- `data/books.json` — 예전 예시 책 데이터 (지금은 화면에서 쓰지 않음) (title, author, quotes[{t, p}], note, blog, color(선택)). p(페이지)는 선택: 숫자만 쓰면 'p. 24'로 보임. note는 메모 칸의 처음 내용 (tags는 지금 화면에 안 씀)
  - 실제 책은 책장 0번 칸 첫 줄부터 순서대로(`.spine.real`, `data-b`=책 번호). 그 외 장식용 책을 누르면 `pickUneaten()`이 안 먹은 실제 책을 고름
- `assets/fox/*.webp` — 여우 포즈 이미지. 모두 배경 투명, 옆모습은 왼쪽을 봄
- `assets/meadow/` — 배경 풀밭(field, #stage 배경), 꽃덤불(clump1~5, 지금은 안 씀), 꿈 밤하늘(night). 책장이 안쪽으로 사라지는 안개는 각 칸(.seg)의 mask이고 `setMask()`가 위치를 맞춤 (마스크 앞쪽 3000px은 불투명 여백: 없으면 안쪽으로 들어갈 때 책장 앞부분이 잘려 옆면과 떨어져 보임)
- `assets/book/` — 손으로 그린 책 한 권(미드저니): 날아가는 책 `fly_a`(옆)·`fly_b`(비스듬히)·`fly_c`(표지), 먹은 책 더미 `lay`(눕힌 책). 표지는 무색이고 `*_mask.webp`(투명도 = 표지 모양)로 책 색을 곱해 입힘. 날아가는 책은 `makeFlyBook(color, views)` + `swapViews()`가 방향 그림을 차례로 바꿔 보여줌. 더미 책 버튼은 책 두께만큼의 띠이고 그림(::before/::after)은 그 위로 올라옴. 마스크는 꼭 투명도로 만들 것 (회색조 그림이면 네모 판으로 칠해짐)
- `assets/books/*.webp` — 손으로 그린 책등 그림. `js/main.js`의 `PAINTED`(파일 이름, 가로/세로 비율 ar, 평균 색 c) 목록에서 골라 책장을 채움. 새 책등을 추가하면 파일을 넣고 `PAINTED`에 한 줄 추가

- `js/genre.js` — 책 장르(두 html에서 share.js 앞에 로드): 소설 `novel`=f5 · 시 `poem`=f3 · 에세이 `essay`=f6 · 그 밖에 `etc`=f1. 장르가 꽃 모양을 정하고 색은 책 색 그대로. 장르 없는 예전 선물은 '그 밖에'(`genreOf()`), 장르 없는 예전 내 책은 '소설'(`bookGenre()`, 지금까지 기록한 책이 모두 소설). 새 기록 쓰기 화면도 기본 '소설'. 남는 꽃 f2 f4 f7 f8 f9는 나중에 소설 세부 장르용
  - 내 책: `b.genre`, 쓰기·고쳐 쓰기 화면 `.ed-genre`(`genrePicker('edGenre')`) → `saveFromDream()`이 저장. 서버 `clean()`이 `k[].genre`를 남김
  - 선물: 선물 창 `.gf-genre`(`genre`, 기본 '그 밖에') → 서버 `?do=gift`가 `g.genre` 저장. 주인 기기에서 손님 꽃 꿈을 열면 '이 선물의 장르'(`giftGenre`) → `?do=setgenre`(주인만) → 언덕 꽃 다시 그림
  - 꿈 페이지에 장르 표시(`.dgenre`, '그 밖에'는 안 보임). 모음 페이지 검색창 아래 장르로 골라 보기(`#genreBar`, 먹은 책 카드 `data-genre`)
- 글꼴: 페이퍼로지 하나만 씀(`assets/fonts/paperlogy-400-v1.woff2`, 굵게 `paperlogy-700-v1.woff2`, OFL, 출처·조건은 `assets/fonts/README.md`). 한글 전부·영어·프랑스어 악센트까지 있어 세 언어 모두 이 글꼴로 보임. @font-face는 css/style.css·css/archive.css 맨 위, 두 html에서 preload. 외부 글꼴(구글 폰트·CDN) 링크를 넣지 말고, 새 글꼴을 고를 땐 한글 11,172자와 프랑스어 악센트(é à ç « »)가 다 있는지 확인할 것

- 한국어/English/Français: `js/i18n.js`(두 html에서 다른 js보다 먼저). 언어 = ?lang=ko|en|fr > localStorage `peakaboo-lang` > 브라우저 언어(프랑스어면 fr, 한국어 아니면 en). 오른쪽 위 세 칸 버튼 `#langBtn`(한·EN·FR). 사전은 `DICT_EN`·`DICT_FR`, 숫자·이름 든 문장은 `PAT_EN`·`PAT_FR`, 언어를 바꿀 땐 원래 글자로 되돌린 뒤 다시 바꿈. 코드 속 한국어 문구는 그대로 두고, 화면 글자(텍스트·aria-label·title·placeholder)를 `DICT`(통째로)·`PATTERNS`(숫자·이름이 든 문장)로 바꿈, MutationObserver가 새 글자도 바꾸고 한국어로 돌리면 원래대로. ' · '로 이은 문구는 조각마다. 책 이름·작가·밑줄 문장·메모·선물 내용은 번역 안 함(`NO_TR`). **새 화면 문구를 추가하면 i18n.js의 DICT_EN·DICT_FR(또는 PAT_EN·PAT_FR)에 영어·프랑스어를 함께 넣을 것**
- 낮과 밤: 한국 시간(서울의 달별 해 뜨고 지는 시각 `SEOUL_SUN`, 분) 기준으로 해 지고 20분 뒤 ~ 해 뜨기 20분 전이 밤 → `applySky()`가 body.night(1분마다 확인). 밤 언덕 `assets/meadow/field_night.webp`(낮 그림과 같은 크기·지평선 42%, 파이썬으로 낮 그림에서 만든 별밤·달·달빛 풀)는 `#stage::before`에 깔려 서서히 나타남, `#nightVeil`로 살짝 어둡게, 먼 책장 안개색도 밤색(`drawFar()`). 주소에 `?sky=night`/`?sky=day`로 확인. 낮 그림을 바꾸면 밤 그림도 다시 만들 것
- 방문 통계: Vercel Web Analytics. 두 html의 </head> 앞 스크립트 두 줄(`/_vercel/insights/script.js`, npm 설치 없음). Vercel 대시보드 Analytics 탭에서 켜져 있어야 동작

빌드 도구 없는 정적 사이트. 라이브러리 추가 없이 순수 HTML/CSS/JS로 유지할 것.

## 동작 흐름 (js/main.js)
1. `start()` → 크림색 막(#curtain)으로 덮은 채 책 데이터 + 첫 화면 그림(`sceneImages()`: 배경·책등·꽃·더미 책, 그리고 여우는 걷기·서기·돌기만)을 받아 decode까지 마침(최대 `SCENE_WAIT` 9초) → 책장을 만든 다음 프레임에 막을 걷음(`revealScene()`) → 나머지 여우 그림은 그 뒤 `foxRest()`로 뒤에서 받음. 첫 화면에 새 그림을 더하면 `sceneImages()`에도 넣을 것 → `intro()`: 오른쪽에서 기어 나와 책장 앞에 섬 (걸어오는 시간 8초, 서기까지 약 9초. 등장 중 책장을 누르면 서자마자 그 책을 꺼냄. `intro()`의 `T`로 조절)
2. 대기: 커서가 있으면 `tick()`이 커서를 따라감, 없으면 `idle()`이 혼자 서성임. 커서가 오른쪽 버튼(둘레 90px 포함)·오른쪽 위 언어 버튼(둘레 80px)·말풍선 위면 `uiHold`로 멈춰 섬 (화면 위쪽은 책장 안쪽이라 언어 버튼 근처를 빼 두지 않으면 끝없이 걸어 들어감)
3. 커서를 방 안쪽 깊이 잠깐(`DEEP_DWELL` 0.45초) 두면 `cam` 값이 커지며 책장이 끝없이 흘러옴 (`ensureSegs()`가 책장 칸을 만들고 지움)
4. 책 클릭 → `fetchAndEat(spine)` = `fetchAndSit()`(걸어가서 꺼냄 → 앉아서 읽음) + `eatAndSleep()`(먹음 → 잠 → 꿈). 기록 안 된 책이면 꿈 페이지에서 기록(js/write.js)
   - 단축키: `1` = fetchAndSit 후 앉은 채 기다림(mode 'seated'), `2` = 앉아 있으면 eatAndSleep, 서 있으면 처음부터 끝까지. 메모 칸에 글 쓰는 중엔 무시
5. `enterDream(book)`: 머리 쪽으로 확대 + 물감 번지듯 꿈 화면 → 구절 순서대로 등장. 꿈 페이지(`renderDream()`)는 제목 · 작가 · 인상 깊은 문장(페이지 선택) · 메모. 메모는 책마다 `localStorage` `peakaboo-memo`에 저장(이 브라우저에만), 모음 페이지 카드에도 보임
   - 단계 줄이기(main.js 맨 아래): 여우가 걸어가고·받아 먹고·잠드는 동안(mode 'busy') 화면 위 가운데 `#skipBtn`(동작이 0.8초 이어진 뒤에 나타남, 버튼이나 → 키로만 — 화면 탭·꽃 두 번 누르기로는 건너뛰지 않음) → `skipAhead()`가 `SPD`를 `SKIP_SPD`배로 올리고 진행 중인 `wait`(목록 `waits`)·애니메이션을 바로 끝냄 → 꿈이 다 열리면(`enterDream` 끝)·대기로 돌아오면 `endSkip()`. 그래서 시간은 늘 `wait()`·`ms/SPD`로 쓸 것(그냥 setTimeout을 쓰면 건너뛰기가 안 먹음)
   - 꿈 넘기기: 꿈이 다 열린 뒤(`dreamReady`) 아래 `#dreamNav`(◀ 이전 꿈 · 3 / 12 · 다음 꿈 ▶, ← → 키) → `switchDream()`이 언덕으로 돌아가지 않고 다음 책의 꿈을 펼침. 순서는 `dreamList()` = 핀 꽃(pile) → 손님 꽃. 쓰기·고쳐 쓰기 중엔 숨김. 방금 처음 먹은 책에서 넘기면 그 꽃을 먼저 피워 둠
6. `wake()`: 현실로 복귀 → `addToPile()`로 방금 꿈꾼 책이 입구 근처 '먹은 책 더미'로 날아가 쌓임 → 다시 대기
- 책꽃: 먹은 책마다 언덕에 그 책 색의 꽃이 핌(`bloomFlower()`, 더미와 같은 `pile` 목록 사용). 꽃 위치는 책 이름표 해시로 고정(`flowerSpot()`), **꽃 모양은 장르로 정함**(아래 '장르'). 그림은 `assets/flowers/f1~9.webp`, 꽃잎 마스크 `f1m~f9m.webp`(꽃잎에만 책 색을 곱함). 꽃을 누르면 `dreamAgain()`
- 오른쪽 도구 버튼(`#tools`): 책 모양 = archive.html, 가위 = `askSnip()` → 확인 말풍선(`#snipAsk`, 자를 송이 수 드롭다운 `#snipCount`: 1~핀 꽃 수, 처음엔 전부) → `cutFlowers()`가 먼저 핀(pile 앞쪽) 꽃부터 그 수만큼 자름. 자른 꽃의 책만 pile에서 빠지고 나머지 꽃은 남음
  - `cutFlowers()`: 여우가 가까운 꽃부터 찾아가(바로 옆 120px 안의 꽃은 그 자리에서 이어서) 가위로 자름: snip 포즈(r_snip_open ↔ r_snip_shut, `snipFlower()`), 가위 날이 맞물리는 곳 `SNIP_AT`이 꽃줄기에 오도록 `snipReach()`만큼 옆에 섬(오른쪽 끝·더미 근처 꽃은 반대편). 잘린 꽃은 떠올라 여우 품으로 → 화면 앞(`GIVE`)으로 나와 빈 꽃다발을 든 포즈(`give` = r_give)가 되면 꽃이 한 송이씩 꽂힘. 꽃은 여우 안의 층(`makeGiveLayer()`, #giveLayer)에 그려지고 그 위를 앞쪽 포장지·앞발 그림(r_give_front)이 덮음. 꽃 꽂는 점은 `GIVE_STEM`(그림 비율) → `giveBouquet()`: 카메라(#stage)가 꽃다발 쪽으로 확대 → '꽃다발 받기'(또는 Esc)로 받으면 꽃다발만(r_give_wrap + r_give_wrapfront + 꽃) 화면 아래로 내려가고 여우는 빈손(stand)으로 꾸벅. 꽃밭과 `pile`은 비워짐
  - 기록: `peakaboo-archive`(먹은 책 slug와 처음 먹은 시각, 꽃을 잘라도 남음), `peakaboo-bouquets`(받은 꽃다발). archive.html 아래 '기록 모두 지우기'로 전부 초기화
  - 꽃 모양은 `flowerType(genre)` = `genreFlower()`(js/genre.js)라 archive.js(`flowerHTML(…, genre)`)도 같은 꽃을 그림
- 먹은 책 더미: **지금은 화면에 안 보임**(언덕엔 꽃만, `placePile()`이 숨김, `addToPile()`은 꽃만 피우고 끝). `pile`(책 번호 목록)은 꽃밭이 그대로 씀. `pile`을 `localStorage`의 `peakaboo-pile`에 책 제목 slug로 저장해 다음 방문에도 남음. 더미의 책을 누르면 `dreamAgain()`으로 그 책을 다시 꿈꿈. 위치는 `PILE`, 한 더미 최대 권수는 `PILE_PER_STACK`
- 꿈 주소: `#book-제목`(공백→`-`, `bookSlug()`). 그 주소로 들어오면 `intro()` 대신 `openFromLink()`로 바로 꿈. 구절은 `revealOnScroll()`이 화면에 들어올 때 하나씩 띄움. 물감 색은 `tintDream()`이 책 color로 `--t1/--t3` 지정

## 좌표
- 3D 방 단위는 px. z는 화면 쪽이 +. 상수: `P, ZN, WX, FLOOR, DEPTH, SH_START, SEG, ZDEEP, ZFRONT`
- 여우 위치는 `place(x, z)`, 이동은 `moveTo(x, z, speed)` (가속·감속 포함), 매 프레임 처리는 `tick()`
- 성능: 여우(#fox)는 3D 방(#world) 밖 `#stage`에 있는 평면 레이어. `proj()`로 방 좌표를 화면 좌표로 계산해 옮김. 바닥은 무늬(#floorP)·어둠(#floorFade)·빛(#floorGlow) 판으로 나눔. 큰 3D 판에 그라데이션을 여러 겹 쌓거나 매 프레임 스타일을 바꾸면 버벅이니 피할 것

## 여우 그림
- `POSES` 객체에서 포즈별 프레임, 높이(h), 그림자 폭(sh), 머리·입 위치를 조정
- `stride`가 있는 포즈(walk, crawl)는 걸은 거리에 맞춰 프레임이 넘어감. `fps`가 있는 포즈(eat)는 시간 기준
- 새 프레임을 추가하면 `assets/fox/`에 넣고 `POSES`의 `f` 배열에만 이름을 추가하면 됨
- `dx`, `dy`(선택): 그림 위치 보정(px). dx +는 꼬리 쪽, dy +는 아래. `applyLook()`이 적용
- 크기·위치 맞추기: URL 끝에 `#debug` → 조정 패널(`js/debug.js`, #debug일 때만 로드). "값 복사"한 줄을 `POSES`의 같은 이름 줄과 바꾸면 됨

## 규칙
- 동작을 바꿀 때 커서 따라가기, 클릭한 책 꺼내기, 꿈 전환이 깨지지 않는지 항상 확인
- `fetch`를 쓰므로 파일을 직접 열지 말고 로컬 서버로 확인 (`npx serve .`)
- 접근성: 책장은 키보드(Enter/Space)로도 동작, Esc로 꿈에서 깸, `prefers-reduced-motion` 존중
- 배경 풀밭(`assets/meadow/field.webp`): 지평선이 그림 위에서 42%(= 책장 소실점, #viewport perspective-origin)에 오도록 미드저니 그림을 옆·아래로 넓혀 만듦. 그림을 바꾸면 이 비율을 맞출 것
- 먼 책장: 진짜 책(.seg)은 카메라에서 약 1150px까지만 만들고, 그 너머 지평선까지는 `drawFar()`가 책장 한 칸 그림(`assets/tex/farshelf.webp`)을 원근대로 잘게 나눠 #stage 맨 뒤 캔버스(#farShelf)에 그림. 멀수록 크림색 안개. 책장 모양(책·나무판)을 크게 바꾸면 이 그림도 다시 찍을 것
- index.html·archive.html에 `<base href="/">`: 휴대폰 앱 안 브라우저가 `/view/`처럼 끝에 /를 붙여도 css·js·그림·데이터를 맨 위에서 찾게 함. vercel.json도 `/view/`, `/view/…`를 `/`로(.html 쓰지 말 것). `#`만 있는 a 링크를 새로 만들지 말 것(base 때문에 첫 화면으로 감)
- `vercel.json`이 assets를 1년 캐시함: 그림을 바꿀 땐 같은 이름으로 덮어쓰지 말고 새 파일 이름을 쓸 것 (안 그러면 방문자 브라우저에 예전 그림이 남음)
