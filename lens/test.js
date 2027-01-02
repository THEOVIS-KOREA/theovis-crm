globalThis.self = globalThis;
require('./data.js');
const L = require('./logic.js');
const data = self.LENS_DATA;
let fail = 0;
function eye(label, sph, cyl, add) { const n = L.normalizeEye(sph, cyl); n.label = label; n.add = add || 0; return n; }
function feas(name, idx, e, opts) {
  const lens = data.find(l => l.name === name && l.idx === idx);
  return L.evaluate(lens, [e], opts || {}).feasible;
}
const ev = (n,i,e,o)=>L.evaluate(data.find(l=>l.name===n&&l.idx===i),[e],o||{});
function t(desc, got, want) { if (got !== want) { fail++; console.log('FAIL', desc, 'got', got, 'want', want); } else console.log('ok  ', desc); }

t('디프리1.60 -6.00/-4.00', feas('디프리', 1.6, eye('R', -6, -4)), true);
t('디프리1.60 -6.25', feas('디프리', 1.6, eye('R', -6.25, 0)), false);
t('디프리1.67 -2.50 cyl0 불가', feas('디프리', 1.67, eye('R', -2.5, 0)), false);
t('디프리1.67 -2.50 cyl-2.50 가능', feas('디프리', 1.67, eye('R', -2.5, -2.5)), true);
t('디프리1.67 -3.00 cyl0 가능', feas('디프리', 1.67, eye('R', -3, 0)), true);
t('디프리1.67 -9.00 cyl-1 불가', feas('디프리', 1.67, eye('R', -9, -1)), false);
t('디프리1.67 -9.00 cyl0 가능', feas('디프리', 1.67, eye('R', -9, 0)), true);
t('디프리1.74 -13.00 step0.5 가능', feas('디프리', 1.74, eye('R', -13, 0)), true);
t('디프리1.74 -13.25 step 불가', feas('디프리', 1.74, eye('R', -13.25, 0)), false);
t('디프리1.74 -10 cyl-2.5 불가', feas('디프리', 1.74, eye('R', -10, -2.5)), false);
t('BLUV1.60 +2.00 cyl-2.00', feas('니콘 BLUV', 1.6, eye('R', 2, -2)), true);
t('BLUV1.60 +2.00 cyl-2.50', feas('니콘 BLUV', 1.6, eye('R', 2, -2.5)), false);
t('BLUV1.60 -4.00 cyl-3.00', feas('니콘 BLUV', 1.6, eye('R', -4, -3)), true);
t('BLUV1.60 -4.00 cyl-3.25', feas('니콘 BLUV', 1.6, eye('R', -4, -3.25)), false);
t('BLUV1.67 -2.00 불가', feas('니콘 BLUV', 1.67, eye('R', -2, 0)), false);
t('플러스난시 변환 +1.00/+1.00 -> +2.00/-1.00', L.normalizeEye(1, 1).sph, 2);
t('플러스난시 BLUV +1.00/+1.00 가능', feas('니콘 BLUV', 1.6, eye('R', 1, 1)), true);
t('아이젠1.60 +3.00 cyl-2.00', feas('아이젠', 1.6, eye('R', 3, -2)), true);
t('아이젠1.60 -6.25 불가', feas('아이젠', 1.6, eye('R', -6.25, 0)), false);
t('XR Fit 1.67 ADD없음 불가', feas('바리락스 XR Fit', 1.67, eye('R', -3, 0, 0)), false);
t('XR Fit 1.67 ADD+0.50 불가(최소0.75)', feas('바리락스 XR Fit', 1.67, eye('R', -3, 0, 0.5)), false);
t('XR Fit 1.67 ADD+2.00 가능', feas('바리락스 XR Fit', 1.67, eye('R', -3, 0, 2)), true);
t('모바일오피스 ADD 0.50 불가(최소1.00)', feas('모바일오피스', 1.6, eye('R', -3, 0, 0.5)), false);
t('모바일오피스 ADD 1.00 가능', feas('모바일오피스', 1.6, eye('R', -3, 0, 1)), true);
t('모바일오피스 ADD 3.75 불가(최대3.50)', feas('모바일오피스', 1.6, eye('R', -3, 0, 3.75)), false);
t('모바일오피스 합도수 -10 가능', feas('모바일오피스', 1.6, eye('R', -8, -2, 2)), true);
t('모바일오피스 합도수 -10.25 불가', feas('모바일오피스', 1.6, eye('R', -8.25, -2, 2)), false);
t('ST 합도수 -15 가능(-9/-6)', feas('매직폼 ST', 1.6, eye('R', -9, -6, 2)), true);
t('ST 구면 -12 난시0 가능', feas('매직폼 ST', 1.6, eye('R', -12, 0, 2)), true);
t('ST 합도수 -16 불가(-10/-6)', feas('매직폼 ST', 1.6, eye('R', -10, -6, 2)), false);
t('ST 난시 -6.25 불가', feas('매직폼 ST', 1.6, eye('R', -3, -6.25, 2)), false);
t('ST +6.00 가능', feas('매직폼 ST', 1.6, eye('R', 6, -2, 2)), true);
t('ST +6.25 불가', feas('매직폼 ST', 1.6, eye('R', 6.25, 0, 2)), false);
t('XT 플러스난시 +1/+2 → -1/+3 가능', feas('매직폼 XT', 1.67, eye('R', 1, 2, 2)), true);
t('키즈 -10.00 가능', feas('매직폼 키즈', 1.6, eye('R', -10, 0)), true);
t('키즈 -10.25 불가', feas('매직폼 키즈', 1.6, eye('R', -10.25, 0)), false);
t('XR 1.74 합도수 -14 가능(-10/-4)', feas('바리락스 XR Fit', 1.74, eye('R', -10, -4, 2)), true);
t('XR 1.74 합도수 -15 불가(-10/-5)', feas('바리락스 XR Fit', 1.74, eye('R', -10, -5, 2)), false);
t('XR 1.60 합도수 -13 불가(-10/-3)', feas('바리락스 XR Fit', 1.6, eye('R', -10, -3, 2)), false);
t('XR 1.60 +8.00 가능', feas('바리락스 XR Fit', 1.6, eye('R', 8, -1, 2)), true);
t('XR 1.60 +8.25 불가', feas('바리락스 XR Fit', 1.6, eye('R', 8.25, 0, 2)), false);
t('익스텐시 Track 1.74 -18 가능', feas('바리락스 피지오 익스텐시 Track', 1.74, eye('R', -18, 0, 2)), true);
t('익스텐시 Fit 1.67 -12.25 불가', feas('바리락스 피지오 익스텐시 Fit', 1.67, eye('R', -12.25, 0, 2)), false);
t('익스텐시 기본 1.60 가격 65만', data.find(l=>l.name==='바리락스 피지오 익스텐시'&&l.idx===1.6).price, 650000);
{ const e=eye('R',-3,-1,1.5); const r=L.search(data,[e],{}, '야간운전');
  const names=r.ok.map(g=>g.name);
  t('야간운전에 익스텐시 4종 포함', ['바리락스 피지오 익스텐시','바리락스 피지오 익스텐시 KAN','바리락스 피지오 익스텐시 Fit','바리락스 피지오 익스텐시 Track'].every(n=>names.includes(n)), true);
  t('야간운전에 XR 미포함', names.some(n=>n.startsWith('바리락스 XR')), false); }
t('니콘 마스터Z 1.60 합도수 -12 가능(-9/-3)', feas('니콘 씨맥스 마스터 Z', 1.6, eye('R', -9, -3, 2)), true);
t('니콘 마스터Z 1.60 합도수 -13 불가(-10/-3)', feas('니콘 씨맥스 마스터 Z', 1.6, eye('R', -10, -3, 2)), false);
t('니콘 마스터Z 1.74 합도수 -16 가능(-12/-4)', feas('니콘 씨맥스 마스터 Z', 1.74, eye('R', -12, -4, 2)), true);
t('니콘 INF 1.60 구면 -10 난시0 가능', feas('니콘 씨맥스 INF', 1.6, eye('R', -10, 0)), true);
t('니콘 INF 1.60 -10/-0.25 불가', feas('니콘 씨맥스 INF', 1.6, eye('R', -10, -0.25)), false);
t('BLUV 1.60 -9.00 난시0 가능(사양표 추가)', feas('니콘 BLUV', 1.6, eye('R', -9, 0)), true);
t('BLUV 1.60 -9.00 난시-0.25 불가', feas('니콘 BLUV', 1.6, eye('R', -9, -0.25)), false);
t('BLUV 1.60 -10.25 불가', feas('니콘 BLUV', 1.6, eye('R', -10.25, 0)), false);
t('스텔리스트 -12/0 가능', feas('에실로 스텔리스트', 1.59, eye('R', -12, 0)), true);
t('스텔리스트 합도수 -12.25 불가(-9/-3.25)', feas('에실로 스텔리스트', 1.59, eye('R', -9, -3.25)), false);
t('스텔리스트 난시 -4.25 불가', feas('에실로 스텔리스트', 1.59, eye('R', -3, -4.25)), false);
t('스텔리스트 +0.25 불가', feas('에실로 스텔리스트', 1.59, eye('R', 0.25, 0)), false);
t('스텔리스트 프리벤시아 가격', data.find(l=>l.name==='에실로 스텔리스트 프리벤시아').price, 570000);
t('마이오피락스 -8/0 가능', feas('마이오피락스 플러스', 1.6, eye('R', -8, 0)), true);
t('마이오피락스 합도수 -8.25 불가', feas('마이오피락스 플러스', 1.6, eye('R', -7, -1.25)), false);
t('마이오피락스 가격 1.59/1.60', [data.find(l=>l.name==='마이오피락스 플러스'&&l.idx===1.59).price, data.find(l=>l.name==='마이오피락스 플러스'&&l.idx===1.6).price].join(), '255000,240000');
{ const r=L.search(data,[eye('R',-3,-1)],{},'근시 억제'); t('근시 억제 용도에 신규 3종', ['에실로 스텔리스트','에실로 스텔리스트 프리벤시아','마이오피락스 플러스'].every(n=>r.ok.some(g=>g.name===n)), true); }
t('INF 1.74 변색 불가', feas('니콘 씨맥스 INF', 1.74, eye('R', -3, 0), { photo: true }), false);
t('네오 1.74 변색 불가', feas('니콘 릴랙씨 네오', 1.74, eye('R', -3, 0), { photo: true }), false);
t('INF 1.67 변색 가능', feas('니콘 씨맥스 INF', 1.67, eye('R', -3, 0), { photo: true }), true);
{ const r=L.search(data,[eye('R',-3,-1,1.5)],{},'야간운전'); const n=r.ok.map(g=>g.name);
  t('야간운전에 니콘 Z 3종 포함', ['니콘 씨맥스 얼티밋 Z','니콘 씨맥스 마스터 Z','니콘 파워Z'].every(x=>n.includes(x)), true); }
const P=(n,i)=>data.find(l=>l.name===n&&l.idx===i).price;
t('BLUV 1.60 여벌가 16.5만', P('니콘 BLUV',1.6), 165000);
t('BLUV 1.67 여벌가 25만', P('니콘 BLUV',1.67), 250000);
t('와이드 Z 가격', [P('니콘 프레지오 와이드 Z',1.6),P('니콘 프레지오 와이드 Z',1.67),P('니콘 프레지오 와이드 Z',1.74)].join(), '650000,750000,900000');
t('어드밴스 Z 가격', [P('니콘 프레지오 어드밴스 Z',1.6),P('니콘 프레지오 어드밴스 Z',1.67),P('니콘 프레지오 어드밴스 Z',1.74)].join(), '500000,600000,750000');
t('네오 플러스 가격', [P('니콘 릴랙씨 네오 플러스',1.6),P('니콘 릴랙씨 네오 플러스',1.67),P('니콘 릴랙씨 네오 플러스',1.74)].join(), '500000,600000,750000');
t('NL RX 가격', [P('니콘 양면비구면 NL RX',1.6),P('니콘 양면비구면 NL RX',1.67),P('니콘 양면비구면 NL RX',1.74)].join(), '340000,450000,700000');
t('NL 여벌 가격', [P('니콘 양면비구면 NL 여벌',1.6),P('니콘 양면비구면 NL 여벌',1.67),P('니콘 양면비구면 NL 여벌',1.74)].join(), '230000,330000,550000');
t('와이드 Z 1.74 합도수 -16 가능(-12/-4)', feas('니콘 프레지오 와이드 Z', 1.74, eye('R', -12, -4, 2)), true);
t('와이드 Z 1.60 합도수 -13 불가', feas('니콘 프레지오 와이드 Z', 1.6, eye('R', -10, -3, 2)), false);
t('어드밴스 Z 변색 +20만', ev('니콘 프레지오 어드밴스 Z',1.6,eye('R',-3,0,2),{photo:true}).total, 700000);
t('네오 플러스 1.67 -16 가능', feas('니콘 릴랙씨 네오 플러스', 1.67, eye('R', -16, 0)), true);
t('네오 플러스 1.60 -12.25 불가', feas('니콘 릴랙씨 네오 플러스', 1.6, eye('R', -12.25, 0)), false);
t('네오 플러스 변색 불가', feas('니콘 릴랙씨 네오 플러스', 1.6, eye('R', -3, 0), { photo: true }), false);
t('NL RX 1.74 +10/-4 가능', feas('니콘 양면비구면 NL RX', 1.74, eye('R', 10, -4)), true);
t('NL RX 1.60 난시 -4.25 불가', feas('니콘 양면비구면 NL RX', 1.6, eye('R', -3, -4.25)), false);
t('NL RX 1.67 합도수 -12.25 불가', feas('니콘 양면비구면 NL RX', 1.67, eye('R', -9, -3.25)), false);
t('NL 여벌 1.67 -9.00 난시0 가능', feas('니콘 양면비구면 NL 여벌', 1.67, eye('R', -9, 0)), true);
t('NL 여벌 1.67 -9.00 난시-0.25 불가', feas('니콘 양면비구면 NL 여벌', 1.67, eye('R', -9, -0.25)), false);
t('NL 여벌 1.67 -2.75 불가(-3.00부터)', feas('니콘 양면비구면 NL 여벌', 1.67, eye('R', -2.75, 0)), false);
t('NL 여벌 1.60 -6.25 불가', feas('니콘 양면비구면 NL 여벌', 1.6, eye('R', -6.25, 0)), false);
{ const r=L.search(data,[eye('R',-3,-1,1.5)],{},'야간운전'); const n=r.ok.map(g=>g.name);
  t('야간운전에 와이드·어드밴스 Z 포함', ['니콘 프레지오 와이드 Z','니콘 프레지오 어드밴스 Z'].every(x=>n.includes(x)), true); }
t('ST 1.60 변색 합계 +15만', ev('매직폼 ST',1.6,eye('R',-3,0,2),{photo:true}).total, 900000+150000);
t('ST 1.67 변색 합계 +10만', ev('매직폼 ST',1.67,eye('R',-3,0,2),{photo:true}).total, 1000000+100000);
t('XT 1.74 변색 합계 +10만', ev('매직폼 XT',1.74,eye('R',-3,0,2),{photo:true}).total, 1050000+100000);
t('ST 착색 +2만', ev('매직폼 ST',1.6,eye('R',-3,0,2),{tint:true}).total, 900000+20000);
t('디프리 1.60 착색 +2만', ev('디프리',1.6,eye('R',-3,0),{tint:true}).total, 180000+20000);
t('디프리 1.74 착색 불가', feas('디프리', 1.74, eye('R', -5, 0), { tint: true }), false);
t('디프리 가격 유지(엑셀)', data.find(l=>l.name==='디프리'&&l.idx===1.6).price, 180000);
t('X-DRIVE ASP 1.60 -3 가능', feas('X-DRIVE ASP', 1.6, eye('R', -3, -2)), true);
t('X-DRIVE ASP 1.60 -6.25 보수적 제외', feas('X-DRIVE ASP', 1.6, eye('R', -6.25, 0)), false);
t('X-DRIVE ASP 1.60 +8.00 가능', feas('X-DRIVE ASP', 1.6, eye('R', 8, -1)), true);
t('X-DRIVE ASP 1.74 -9.75 cyl-6 가능', feas('X-DRIVE ASP', 1.74, eye('R', -9.75, -6)), true);
t('X-DRIVE ASP 1.74 -5 cyl-6.25 불가', feas('X-DRIVE ASP', 1.74, eye('R', -5, -6.25)), false);
t('X-DRIVE 착색 불가', feas('X-DRIVE ASP', 1.6, eye('R', -3, 0), { tint: true }), false);
t('X-DRIVE 변색 불가', feas('X-DRIVE ASP', 1.6, eye('R', -3, 0), { photo: true }), false);
t('X-DRIVE 모바일 ADD 필요', feas('X-DRIVE 모바일', 1.6, eye('R', -3, 0, 0)), false);
t('X-DRIVE 모바일 ADD 있으면 범위 미판정 통과', feas('X-DRIVE 모바일', 1.6, eye('R', -12, -2, 1.5)), true);
t('착색 불가(니콘)', feas('니콘 릴랙씨 네오', 1.6, eye('R', -3, 0), { tint: true }), false);
t('착색 가능(디프리)', feas('디프리', 1.6, eye('R', -3, 0), { tint: true }), true);
t('변색 불가(디프리)', feas('디프리', 1.6, eye('R', -3, 0), { photo: true }), false);
t('변색 전용 + 변색 선택 가능', feas('케미', 1.6, eye('R', -3, -1), { photo: true }), true);
const lens = data.find(l => l.name === '케미 변색' || (l.name === '케미' && l.type === '변색 전용' && l.idx === 1.67));
const r = L.evaluate(lens, [eye('R', -3, 0)], { photo: true });
t('변색 전용 합계=기본가', r.total, 350000);
const r2 = L.evaluate(data.find(l => l.name === '바리락스 XR Fit' && l.idx === 1.67), [eye('R', -3, 0, 2)], { photo: true });
t('XR Fit 1.67 변색 합계', r2.total, 1500000 + 200000);
t('권장 굴절률 -5.00/-1.00', L.recommendIdx([eye('R', -5, -1)]), 1.67);
t('권장 굴절률 -1.00', L.recommendIdx([eye('R', -1, 0)]), 1.6);
t('권장 굴절률 -9.00', L.recommendIdx([eye('R', -9, 0)]), 1.74);
const s = L.search(data, [eye('우안', -5.25, -0.75, 1.75), eye('좌안', -4.75, -1.25, 1.75)], {}, 'all');
require('./catalog.js');
// 카탈로그 가격이 엑셀 가격과 일치하는지
let mism=0;
for (const line of self.CATALOG.lines) for (const t of line.tiers) {
  if (!t.inSheet) continue;
  for (const idx of [1.6,1.67,1.74]) {
    const l = data.find(x=>x.name===t.name && x.idx===idx);
    if (!l) { console.log('MISSING', t.name, idx); mism++; continue; }
    if (l.price !== t.prices[idx]) { console.log('PRICE MISMATCH', t.name, idx, l.price, t.prices[idx]); mism++; }
  }
}
t('카탈로그 가격과 엑셀 가격 일치', mism, 0);
console.log('예시: 가능', s.ok.length, '불가', s.bad.length);
// ---- 호야 ----
t('호야 발란시스 KR 1.60 가격', ev('발란시스 KR',1.6,eye('R',-3,0,2)).total, 680000);
t('호야 발란시스 KR 변색 +20만', ev('발란시스 KR',1.67,eye('R',-3,0,2),{photo:true}).total, 780000+200000);
t('호야 발란시스 KR 1.74 변색 불가', feas('발란시스 KR',1.74,eye('R',-3,0,2),{photo:true}), false);
t('호야 라이프스타일4 인디 컨트롤 +5만', ev('라이프스타일4 인디비주얼',1.6,eye('R',-3,0,2),{control:true}).total, 1000000+50000);
t('호야 컨트롤+변색 불가', feas('라이프스타일4',1.6,eye('R',-3,0,2),{control:true,photo:true}), false);
t('호야 컨트롤 1.74 불가', feas('뉴럭스 EP',1.74,eye('R',-3,0),{control:true}), false);
t('호야 뉴럭스 EP 착색 +5만', ev('뉴럭스 EP',1.67,eye('R',-3,0),{tint:true}).total, 580000);
t('타사 컨트롤 해당 없음', feas('디프리',1.6,eye('R',-3,0),{control:true}), false);
t('호야 도수 판정 안 함', feas('뉴럭스 EP',1.74,eye('R',-20,0)), true);

// ---- 추천순 ----
const R = require('./recommend.js');
function rankNames(eyes, opts, needs, flag, purpose) {
  const res = L.search(data, eyes, opts || {}, purpose || 'all');
  R.annotate(res.ok, needs, flag, 1.5); res.ok.sort(R.byRec); return res.ok;
}
const e1 = [eye('R', -3, 0, 2)];
let rk = rankNames(e1, {}, ['night'], []);
t('야간운전 선택 시 야간운전 제품이 상위', (rk[0].variants[0].lens.tags||[]).includes('야간운전'), true);
t('야간운전 이유 표시', rk[0].rec.matched.some(m => m.id === 'night'), true);
rk = rankNames(e1, {}, [], ['발란시스 KR']);
t('주력은 선택 없어도 최상단', rk[0].name, '발란시스 KR');
rk = rankNames(e1, {}, ['adapt'], []);
t('적응 선택 시 한국인 맞춤/인디비주얼 상위', /발란시스 KR|인디비주얼/.test(rk[0].name), true);
rk = rankNames(e1, {}, [], []);
t('선택 없으면 가격 오름차순', rk[0].minTotal <= rk[rk.length-1].minTotal, true);
rk = rankNames([eye('R',-3,0)], {}, ['outdoor'], [], '변색 전용');
t('야외 선택 시 변색 전용 점수 2', rk[0].rec.score, 2);
rk = rankNames(e1, {}, ['near'], []);
t('근거리 선택 시 오피스/모바일 상위', /모바일|이머시아|오피스/.test(rk[0].name), true);

// ---- 구면 숨김 / 양면 우선 ----
(function(){
  const res = L.search(data, [eye('R',-3,0)], {}, 'all');
  const hs = R.hideSpherical(res.ok);
  t('X-DRIVE SP(구면) 숨김', hs.hidden.map(g=>g.name).join(), 'X-DRIVE SP');
  t('X-DRIVE ASP 유지', hs.ok.some(g=>g.name==='X-DRIVE ASP'), true);
  R.annotate(hs.ok, [], [], 1.5); hs.ok.sort(R.byRec);
  const firstSingle = hs.ok.find(g=>g.type==='단초점');
  t('점수 같으면 양면 비구면이 단초점 맨 앞', /양면/.test(firstSingle.design), true);
  t('등급 계산: 구면=2', R.tier({design:'구면'}), 2);
  t('등급 계산: 비구면=1', R.tier({design:'비구면'}), 1);
  t('등급 계산: 양면 비구면=0', R.tier({design:'양면 비구면'}), 0);
})();

(function(){
  const res = L.search(data, [eye('R',-3,0)], {}, 'all'); const hs = R.hideSpherical(res.ok);
  R.annotate(hs.ok, ['thin'], ['니콘 BLUV'], 1.5); hs.ok.sort(R.byRecFor(['thin']));
  const singles = hs.ok.filter(g=>g.type==='단초점');
  const lastDas = singles.map(g=>/양면/.test(g.design)).lastIndexOf(true), firstNon = singles.map(g=>/양면/.test(g.design)).indexOf(false);
  t('얇게 선택: 양면 비구면 단초점이 모두 비양면 단초점보다 앞(주력 있어도)', lastDas < firstNon, true);
  t('얇게 선택: 양면 이유 점수 3', singles[0].rec.matched[0].w, 3);
})();

(function(){
  const res = L.search(data, [eye('R',-3,0,2)], {}, 'all'); const hs = R.hideSpherical(res.ok);
  R.annotate(hs.ok, [], ['발란시스 KR'], 1.5, { premium: ['바리락스 XR Track'], progFlag: 3, progPremium: 2.5 }); hs.ok.sort(R.byRecFor([]));
  t('누진 주력이 최상단', hs.ok[0].name, '발란시스 KR');
  t('누진 프리미엄이 그 다음', hs.ok[1].name, '바리락스 XR Track');
  t('프리미엄 배지 플래그', hs.ok[1].rec.premium, true);
  const nonProg = hs.ok.find(g=>g.type==='단초점'); t('단초점은 누진 주력·프리미엄 뒤', hs.ok.indexOf(nonProg) > 1, true);
})();
console.log(fail ? fail + ' FAILED' : 'ALL PASSED');
process.exit(fail ? 1 : 0);

