(function () {
  const CAT = self.CATALOG;
  const won = n => n.toLocaleString('ko-KR') + '원';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const man = n => (n / 10000).toLocaleString('ko-KR') + '만원';
  const sign = n => (n >= 0 ? '+' : '-') + won(Math.abs(n));

  let modal, lightbox, lastFocus, state;

  function ensure() {
    if (modal) return;
    modal = document.createElement('div');
    modal.className = 'ov';
    modal.hidden = true;
    modal.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="m-title" tabindex="-1"></div>';
    document.body.appendChild(modal);
    lightbox = document.createElement('div');
    lightbox.className = 'ov lb';
    lightbox.hidden = true;
    lightbox.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="x" aria-label="이미지 닫기">닫기</button>';
    document.body.appendChild(lightbox);
    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('[data-close]')) close();
      const chip = e.target.closest('[data-idx]');
      if (chip) { state.idx = parseFloat(chip.dataset.idx); paint(); }
      const tr = e.target.closest('[data-tier]');
      if (tr) {
        state.tierIndex = parseInt(tr.dataset.tier, 10);
        const kind = tr.classList.contains('step') ? '.step' : '.bar';
        paint();
        const again = modal.querySelector(kind + '[data-tier="' + state.tierIndex + '"]');
        if (again) again.focus({ preventScroll: true });
      }
      const th = e.target.closest('[data-img]');
      if (th) openImg(th.dataset.img, th.dataset.cap);
    });
    lightbox.addEventListener('click', () => { lightbox.hidden = true; });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (!lightbox.hidden) lightbox.hidden = true; else if (!modal.hidden) close();
    });
  }

  function openImg(f, cap) {
    const img = lightbox.querySelector('img');
    img.src = 'img/' + f + '.jpg'; img.alt = cap;
    lightbox.querySelector('figcaption').textContent = cap;
    lightbox.hidden = false;
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function bars(rows, maxV) {
    return '<div class="bars">' + rows.map(r => {
      const click = r.tier != null;
      const open = click ? '<button type="button" class="bar' + (r.cur ? ' cur' : '') + (r.dim ? ' dim' : '') + '" data-tier="' + r.tier + '" aria-pressed="' + !!r.cur + '">'
                         : '<div class="bar' + (r.cur ? ' cur' : '') + (r.dim ? ' dim' : '') + '">';
      return open +
        '<span class="bl">' + esc(r.label) + (r.pill ? ' <span class="pill' + (r.cur ? ' type' : '') + '">' + esc(r.pill) + '</span>' : '') + '</span>' +
        '<span class="bt"><i style="width:' + Math.max(4, Math.round(r.v / maxV * 100)) + '%"></i></span>' +
        '<span class="bv">' + won(r.v) + (r.delta != null ? '<small>' + (r.delta === 0 ? '기준' : sign(r.delta)) + '</small>' : '') + '</span>' +
        (click ? '</button>' : '</div>');
    }).join('') + '</div>';
  }

  function paint() {
    const line = state.found.line, tierIndex = state.tierIndex;
    const tier = line.tiers[tierIndex];
    const idx = state.idx;
    const sheetIdx = [1.6, 1.67, 1.74];
    let h = '';
    h += '<header class="mh"><div><span class="brand">' + esc(line.brand) + '</span><h2 id="m-title">' + esc(tier.short) + '</h2><p class="tl">' + esc(line.title) + ' · ' + esc(line.tagline) + '</p></div>' +
      '<button type="button" class="btn" data-close>닫기</button></header>';
    h += '<div class="mb">';

    h += '<section><h3>이 렌즈는 무엇이 다른가</h3><p>' + esc(line.intro) + '</p>' +
      '<div class="mine"><span class="pill type">' + esc(tier.tag) + '</span><p>' + esc(tier.adds) + '</p>' +
      (tier.measures.length ? '<div class="chips">' + tier.measures.map(m => '<span class="pill">' + esc(m) + ' 측정 반영</span>').join('') + '</div>' : '') +
      '<p class="calc">누진대 길이: ' + esc(tier.corridor) + '</p></div></section>';

    h += '<section><h3>같은 라인에서 단계별 가격</h3>' +
      '<div class="seg2" role="group" aria-label="굴절률 선택">' + sheetIdx.map(i => '<button type="button" data-idx="' + i + '" aria-pressed="' + (i === idx) + '">' + i.toFixed(2) + '</button>').join('') + '</div>';
    const rows = line.tiers.map((t, i) => {
      const prev = i ? line.tiers[i - 1].prices[idx] : null;
      return { label: t.short, pill: t.tag, v: t.prices[idx], delta: prev == null ? 0 : t.prices[idx] - prev, cur: i === tierIndex, dim: !t.inSheet, tier: i };
    });
    const maxV = Math.max(...rows.map(r => r.v));
    h += bars(rows, maxV);
    h += '<p class="calc">단계를 누르면 위 설명과 아래 굴절률별 가격이 그 단계로 바뀝니다. 막대는 양안 1쌍 가격입니다. 오른쪽 작은 숫자는 바로 위 단계와의 차이입니다. 흐린 막대는 카탈로그에는 있지만 현재 가격표에 없는 단계입니다.</p>';
    h += '<div class="steps">' + line.tiers.map((t, i) =>
      '<button type="button" class="step' + (i === tierIndex ? ' cur' : '') + (t.inSheet ? '' : ' dim') + '" data-tier="' + i + '" aria-pressed="' + (i === tierIndex) + '">' +
      '<b>' + esc(t.short) + '</b> <span class="pill">' + esc(t.tag) + '</span>' +
      '<span class="sd">' + esc(t.adds) + '</span></button>').join('') + '</div></section>';

    const idxRows = sheetIdx.map((i, k) => ({ label: i.toFixed(2), v: tier.prices[i], delta: k ? tier.prices[i] - tier.prices[sheetIdx[k - 1]] : 0, cur: i === idx }));
    h += '<section><h3>' + esc(tier.short) + ' 굴절률별 가격</h3>' + (tier.inSheet ? '' : '<p class="calc">현재 가격표에 없는 단계입니다. 카탈로그 가격입니다.</p>') + bars(idxRows, Math.max(...idxRows.map(r => r.v))) +
      '<p class="calc">굴절률이 높을수록 같은 도수에서 렌즈가 얇아집니다. ' + esc(line.idxNote) + '</p></section>';

    h += '<section><h3>핵심 기술</h3><div class="tech">' + line.tech.map(t => '<div><b>' + esc(t.n) + '</b><p>' + esc(t.d) + '</p></div>').join('') + '</div></section>';

    h += '<section><h3>이런 고객에게 권장 (카탈로그 표기)</h3><ul class="cust">' + line.customers.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></section>';

    h += '<section><h3>코팅과 옵션</h3><table class="opt"><tbody>' + line.options.map(o => {
      const tag = o.app === true ? '<span class="pill good">앱 계산에 반영</span>' : (o.app === 'info' ? '' : '<span class="pill warn">앱 계산 미반영</span>');
      return '<tr><th scope="row">' + esc(o.n) + '</th><td>' + (o.price ? '+' + won(o.price) + ' ' : '') + esc(o.v) + '</td><td>' + tag + '</td></tr>';
    }).join('') + '</tbody></table>' +
      '<div class="coats">' + CAT.coatings.map(c => '<button type="button" class="thumb" data-img="' + c.f + '" data-cap="' + esc(c.t) + '"><img loading="lazy" src="img/' + c.f + '.jpg" alt="' + esc(c.t) + '"><span><b>' + esc(c.t) + '</b>' + esc(c.d) + '</span></button>').join('') + '</div></section>';

    h += '<section><h3>카탈로그 이미지</h3><div class="gal">' + line.images.map(im => '<button type="button" class="thumb v" data-img="' + im.f + '" data-cap="' + esc(im.t) + '"><img loading="lazy" src="img/' + im.f + '.jpg" alt="' + esc(im.t) + '"><span>' + esc(im.t) + '</span></button>').join('') + '</div></section>';

    h += '<p class="foot">출처: 에실로 카탈로그. 설명은 카탈로그 문구를 바탕으로 요약했고, 가격 표시는 양안 1쌍 기준입니다.</p></div>';
    const sheet = modal.firstElementChild;
    const top = sheet.scrollTop;
    sheet.innerHTML = h;
    sheet.scrollTop = top;
  }

  function open(sheetName, recIdx) {
    ensure();
    const found = CAT.find(sheetName);
    if (!found) return;
    lastFocus = document.activeElement;
    state = { found: found, tierIndex: found.tierIndex, idx: [1.6, 1.67, 1.74].includes(recIdx) ? recIdx : 1.67 };
    paint();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.firstElementChild.scrollTop = 0;
    modal.firstElementChild.focus();
  }

  self.LensDetail = { open: open, has: n => !!CAT.find(n) };
})();
