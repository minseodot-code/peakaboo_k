/* '내 꽃밭' 저장소 (Vercel 서버 함수, 라이브러리 없음) — 보기 전용 /view 가 읽고, 주인 기기들이 함께 씀
   GET  /api/garden                 → 마지막으로 올린 꽃밭 {p, a, m, b, k, t} (누구나 읽기)
   GET  /api/garden?do=status       → {hasOwner, owner(이 기기가 주인인지), hasPass(다른 기기 비밀번호가 있는지)}
   POST /api/garden                 → 꽃밭 올리기 (주인 기기만). 헤더 x-garden-owner = 그 기기의 주인 표(무작위 문자열)
        헤더 x-garden-base = 이 기기가 마지막으로 받은/올린 꽃밭의 t. 서버 쪽이 더 새것이면 409 + 서버 꽃밭(기기에서 합쳐서 다시 올림)
        · 아직 주인이 없으면 처음 올린 기기가 주인이 됨 (비밀번호 입력 없음)
   POST /api/garden?do=login        → 다른 기기 연결. 헤더 x-garden-key = 주인이 정한 비밀번호(또는 환경 변수 GARDEN_KEY)
        맞으면 이 기기도 주인 목록에 들어가고 서버 꽃밭을 돌려줌 (원래 기기도 계속 주인)
   POST /api/garden?do=pass  {pass} → 다른 기기 연결 비밀번호 정하기/바꾸기 (주인 기기만)
   ── 방문자 참여 (누구나) ──
   GET  /api/garden?do=guests       → {g:[손님이 선물한 책], l:{'책이름표#문장해시': 밑줄 수}}
   POST /api/garden?do=gift {title, author, quote, page, name, color} → 여우에게 책 선물 (바로 꽃이 핌). IP마다 1시간에 6권
   POST /api/garden?do=like {k, on} → 나도 밑줄 / 취소. 헤더 x-garden-visitor(브라우저마다 무작위)로 한 사람 한 번
   POST /api/garden?do=delgift {id}  → 손님 책 지우기 (주인 기기, 또는 그 책을 선물한 브라우저 x-garden-visitor)
   저장소: Vercel 마켓플레이스 'Upstash for Redis' (환경 변수 KV_REST_API_URL/KV_REST_API_TOKEN 또는 UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN) */
const crypto = require('crypto');
const GIFTS = 'peakaboo:gifts', LIKES = 'peakaboo:likes', LIKED = 'peakaboo:liked:';
const KEY = 'peakaboo:garden', OWNER = 'peakaboo:owner', OWNERS = 'peakaboo:owners', PASS = 'peakaboo:pass', FAILS = 'peakaboo:fails';
const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd) {
  const r = await fetch(URL_(), { method: 'POST', headers: { Authorization: `Bearer ${TOKEN()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('store ' + r.status);
  return (await r.json()).result;
}
function sameKey(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
function hashPass(pass, salt = crypto.randomBytes(16).toString('hex')) {
  return salt + ':' + crypto.scryptSync(String(pass), salt, 32).toString('hex');
}
function checkPass(pass, stored) {
  if (!stored || !pass) return false;
  const [salt] = String(stored).split(':');
  return sameKey(hashPass(pass, salt), stored);
}
async function isOwner(tok) {
  if (String(tok).length < 16) return false;
  const h = sha(tok);
  if (await redis(['SISMEMBER', OWNERS, h])) return true;
  if ((await redis(['GET', OWNER])) === h) { await redis(['SADD', OWNERS, h]); return true; }   // 예전 한 기기 주인 → 목록으로 옮김
  return false;
}
async function hasOwner() { return !!((await redis(['SCARD', OWNERS])) || (await redis(['GET', OWNER]))); }
function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') body = JSON.parse(body || '{}');
  return body || {};
}
async function readGarden() {
  const v = await redis(['GET', KEY]);
  return v ? JSON.parse(v) : { p: [], a: [], m: {}, b: [], t: 0 };
}
function clean(o) {      // 꽃밭 모양만 남기고, 너무 크면 거절
  const arr = v => Array.isArray(v) ? v : [];
  const out = {
    p: arr(o.p).filter(s => typeof s === 'string').slice(0, 2000),
    a: arr(o.a).filter(r => Array.isArray(r) && typeof r[0] === 'string').map(r => [r[0], +r[1] || 0]).slice(0, 5000),
    m: {}, b: arr(o.b).filter(q => q && Array.isArray(q.b)).map(q => ({ t: +q.t || 0, b: q.b.filter(s => typeof s === 'string') })).slice(0, 2000),
    t: Date.now()
  };
  if (o.m && typeof o.m === 'object') for (const k in o.m) if (typeof o.m[k] === 'string') out.m[k] = o.m[k].slice(0, 5000);
  if (Array.isArray(o.k)) {   // 사이트에서 직접 쓴 책 목록
    const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
    out.k = o.k.filter(b => b && typeof b.title === 'string' && b.title.trim()).slice(0, 1000).map(b => {
      const x = { title: str(b.title, 120), author: str(b.author, 80),
        quotes: (Array.isArray(b.quotes) ? b.quotes : []).filter(q => q && typeof q.t === 'string').slice(0, 100).map(q => ({ t: str(q.t, 3000), p: str(q.p, 30) })) };
      if (typeof b.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(b.color)) x.color = b.color;
      if (typeof b.note === 'string') x.note = b.note.slice(0, 5000);
      if (typeof b.id === 'string' && b.id.trim()) x.id = b.id.slice(0, 160);   // 같은 책의 두 번째 기록부터 '이름~2' 같은 이름표
      if (+b.t) x.t = +b.t;     // 처음 기록한 시각 (모음 페이지 순서)
      if (GENRES.includes(b.genre)) x.genre = b.genre;   // 장르 (꽃 모양). 없으면 '그 밖에'
      return x;
    });
  }
  return out;
}

const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket && req.socket.remoteAddress || '').split(',')[0].trim();
async function overLimit(name, req, max, sec) {     // IP마다 sec초에 max번까지
  const k = 'peakaboo:rl:' + name + ':' + sha(ipOf(req)).slice(0, 24);
  const n = await redis(['INCR', k]);
  if (n === 1) await redis(['EXPIRE', k, sec]);
  return n > max;
}
const GENRES = ['novel', 'poem', 'essay', 'etc'];   // js/genre.js 와 같은 키
const line = (v, n) => typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, n) : '';
async function readGuests() {
  const [g, l] = await Promise.all([redis(['HVALS', GIFTS]), redis(['HGETALL', LIKES])]);
  const gifts = (g || []).map(v => { try { const o = JSON.parse(v); delete o.v; return o; } catch (e) { return null; } }).filter(Boolean).sort((a, b) => a.t - b.t);
  const likes = {};
  for (let i = 0; i + 1 < (l || []).length; i += 2) if (+l[i + 1] > 0) likes[l[i]] = +l[i + 1];
  return { g: gifts, l: likes };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_() || !TOKEN()) return res.status(503).json({ error: 'not-set-up' });
  const act = String((req.query && req.query.do) || '');
  const tok = String(req.headers['x-garden-owner'] || '');
  try {
    if (req.method === 'GET' && act === 'status') {
      const pass = await redis(['GET', PASS]);
      return res.status(200).json({ hasOwner: await hasOwner(), owner: await isOwner(tok), hasPass: !!(pass || process.env.GARDEN_KEY) });
    }
    if (req.method === 'GET' && act === 'guests') return res.status(200).json(await readGuests());
    if (req.method === 'GET') return res.status(200).json(await readGarden());

    if (req.method === 'POST' && act === 'gift') {
      const b = readBody(req);
      const g = { title: line(b.title, 80), author: line(b.author, 60), quote: line(b.quote, 600), page: line(b.page, 20), name: line(b.name, 20) };
      if (!g.title || !g.quote || !g.name) return res.status(400).json({ error: 'missing' });
      if (await overLimit('gift', req, 6, 3600)) return res.status(429).json({ error: 'too-many' });
      if ((await redis(['HLEN', GIFTS])) >= 500) return res.status(507).json({ error: 'full' });
      g.color = typeof b.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#B39573';
      g.genre = GENRES.includes(b.genre) ? b.genre : 'etc';
      g.id = crypto.randomBytes(5).toString('hex'); g.t = Date.now();
      const vis = String(req.headers['x-garden-visitor'] || '');
      const stored = vis.length >= 16 ? { ...g, v: sha('gift|' + vis).slice(0, 32) } : g;   // 선물한 브라우저만 스스로 지울 수 있게 (밖으로는 안 보냄)
      await redis(['HSET', GIFTS, g.id, JSON.stringify(stored)]);
      return res.status(200).json({ ok: true, gift: g });
    }

    if (req.method === 'POST' && act === 'like') {
      const b = readBody(req), k = line(b.k, 200), vis = String(req.headers['x-garden-visitor'] || '');
      if (!k || vis.length < 16) return res.status(400).json({ error: 'bad' });
      if (await overLimit('like', req, 120, 3600)) return res.status(429).json({ error: 'too-many' });
      const mark = LIKED + sha(vis + '|' + k).slice(0, 32);
      let n;
      if (b.on) n = (await redis(['SET', mark, '1', 'NX', 'EX', 31536000])) ? await redis(['HINCRBY', LIKES, k, 1]) : +(await redis(['HGET', LIKES, k])) || 0;
      else n = (await redis(['DEL', mark])) ? await redis(['HINCRBY', LIKES, k, -1]) : +(await redis(['HGET', LIKES, k])) || 0;
      if (n <= 0) { await redis(['HDEL', LIKES, k]); n = 0; }
      return res.status(200).json({ ok: true, n });
    }

    if (req.method === 'POST' && act === 'setgenre') {   // 주인만: 받은 선물의 장르 바꾸기 (꽃 모양)
      if (!(await isOwner(tok))) return res.status(403).json({ error: 'not-owner' });
      const b = readBody(req), id = line(b.id, 20), genre = GENRES.includes(b.genre) ? b.genre : 'etc';
      const raw = await redis(['HGET', GIFTS, id]);
      if (!raw) return res.status(404).json({ error: 'not-found' });
      let o; try { o = JSON.parse(raw); } catch (e) { return res.status(500).json({ error: 'bad-gift' }); }
      o.genre = genre;
      await redis(['HSET', GIFTS, id, JSON.stringify(o)]);
      return res.status(200).json({ ok: true, genre });
    }
    if (req.method === 'POST' && act === 'delgift') {
      const id = line(readBody(req).id, 20), vis = String(req.headers['x-garden-visitor'] || '');
      if (!(await isOwner(tok))) {
        let mine = false;
        try { const o = JSON.parse(await redis(['HGET', GIFTS, id]) || 'null'); mine = !!(o && o.v && vis.length >= 16 && sameKey(o.v, sha('gift|' + vis).slice(0, 32))); } catch (e) {}
        if (!mine) return res.status(403).json({ error: 'not-owner' });
      }
      await redis(['HDEL', GIFTS, id]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST' && act === 'login') {
      if (tok.length < 16) return res.status(400).json({ error: 'no-owner' });
      const fails = +(await redis(['GET', FAILS])) || 0;
      if (fails >= 20) return res.status(429).json({ error: 'too-many' });     // 비밀번호 마구 넣어 보기 막기 (15분)
      const key = String(req.headers['x-garden-key'] || '');
      const ok = !(await hasOwner())                                   // 아직 주인이 없으면 이 기기가 첫 주인
        || checkPass(key, await redis(['GET', PASS]))
        || (process.env.GARDEN_KEY && sameKey(key, process.env.GARDEN_KEY));
      if (!ok) {
        if ((await redis(['INCR', FAILS])) === 1) await redis(['EXPIRE', FAILS, 900]);
        return res.status(403).json({ error: 'wrong-key' });
      }
      await redis(['SADD', OWNERS, sha(tok)]);
      return res.status(200).json({ ok: true, garden: await readGarden() });
    }

    if (req.method === 'POST' && act === 'pass') {
      if (!(await isOwner(tok))) return res.status(403).json({ error: 'not-owner' });
      const pass = String(readBody(req).pass || '');
      if (pass.length < 4 || pass.length > 200) return res.status(400).json({ error: 'short' });
      await redis(['SET', PASS, hashPass(pass)]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST') {
      if (tok.length < 16) return res.status(400).json({ error: 'no-owner' });
      if (!(await isOwner(tok))) {
        if (await hasOwner()) return res.status(403).json({ error: 'not-owner' });
        await redis(['SADD', OWNERS, sha(tok)]);                               // 처음 올린 기기가 주인
      }
      const base = req.headers['x-garden-base'];
      if (base != null && base !== '') {                                       // 다른 기기가 그 사이에 바꿨으면 합쳐서 다시 올리게 함
        const cur = await readGarden();
        if ((+cur.t || 0) > (+base || 0)) return res.status(409).json({ error: 'newer', garden: cur });
      }
      const data = clean(readBody(req));
      const s = JSON.stringify(data);
      if (s.length > 900000) return res.status(413).json({ error: 'too-big' });
      await redis(['SET', KEY, s]);
      return res.status(200).json({ ok: true, t: data.t });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
