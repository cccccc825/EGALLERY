/* =========================================================
   Rinascimento · 前端逻辑（多页共用）
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 工具 ---------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const rnd = (n) => Math.floor(Math.random() * n);

  const byId = (id) => ARTISTS.find(a => a.id === id);

  /** 全部作品扁平化：[{...work, artist}] */
  function allWorks() {
    const out = [];
    ARTISTS.forEach(a => (a.works || []).forEach((w, i) => {
      out.push(Object.assign({}, w, { artist: a, key: a.id + '--' + i, num: w.num || a.born }));
    }));
    return out.sort((x, y) => x.num - y.num);
  }

  const periodOf = (key) => PERIODS[key] || { name: key, short: key, color: '#8a6d3b', span: '' };

  /** 从 "77 × 53 cm" 这类尺寸文本里取宽高比，取不到时回落到 0.78（接近 4:5） */
  function ratioFromSize(size) {
    const m = String(size || '').match(/([\d.]+)\s*[×xX*]\s*([\d.]+)/);
    if (!m) return 0.78;
    const w = parseFloat(m[1]), h = parseFloat(m[2]);
    if (!(w > 0 && h > 0)) return 0.78;
    return Math.min(4, Math.max(0.3, w / h));
  }

  /** 生成画框 HTML */
  function frameHTML(src, alt, cls, sizeText) {
    return `<div class="frame ${cls || ''}" style="--ar:${ratioFromSize(sizeText)}">
      <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"
           onload="if(this.naturalWidth&&this.naturalHeight){this.closest('.frame').style.setProperty('--ar',(this.naturalWidth/this.naturalHeight).toFixed(4))}"
           onerror="this.closest('.frame').classList.add('broken');this.remove()">
    </div>`;
  }

  /* ---------- 页头 / 页脚 ---------- */
  function navHTML() {
    const page = document.body.dataset.page;
    const items = [
      ['index.html', 'home', '首页'],
      ['artists.html', 'artists', '艺术家'],
      ['timeline.html', 'timeline', '时间线'],
      ['gallery.html', 'gallery', '名画长廊'],
      ['about.html', 'about', '关于']
    ];
    return items.map(([href, key, label]) =>
      `<a href="${href}" class="${page === key ? 'active' : ''}">${label}</a>`).join('');
  }

  function mountChrome() {
    const h = $('#siteHeader');
    if (h) {
      h.innerHTML = `
        <div class="wrap bar">
          <a class="brand" href="index.html" aria-label="返回首页">
            <span class="mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="#8a6a22" stroke-width="1.4">
                <path d="M12 2.5 14.6 9h6.6l-5.3 3.9 2 6.6L12 15.6l-5.9 3.9 2-6.6L2.8 9h6.6z"/>
              </svg>
            </span>
            <span class="txt">
              <b>RINASCIMENTO</b>
              <span>文艺复兴艺术家图鉴</span>
            </span>
          </a>
          <nav class="nav" id="nav">${navHTML()}</nav>
          <button class="nav-toggle" id="navToggle" aria-label="展开导航" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none">
              <path d="M3 6h18M3 12h18M3 18h18"/>
            </svg>
          </button>
        </div>`;
      const t = $('#navToggle'), n = $('#nav');
      t.addEventListener('click', () => {
        const open = n.classList.toggle('open');
        t.setAttribute('aria-expanded', String(open));
      });
    }

    const f = $('#siteFooter');
    if (f) {
      f.innerHTML = `
        <div class="wrap">
          <div class="footer-grid">
            <div>
              <h4>关于本图鉴</h4>
              <p style="max-width:36em">收录 13—16 世纪文艺复兴时期最具代表性的艺术家与画作。
              人物生平、绘画风格、轶闻轶事与作品解读，均以中文整理呈现。</p>
            </div>
            <div>
              <h4>浏览</h4>
              <ul>
                <li><a href="artists.html">艺术家名录</a></li>
                <li><a href="timeline.html">历史时间线</a></li>
                <li><a href="gallery.html">名画长廊</a></li>
                <li><a href="about.html">资料与说明</a></li>
              </ul>
            </div>
            <div>
              <h4>分期</h4>
              <ul>
                ${Object.values(PERIODS).map(p =>
                  `<li><a href="artists.html?p=${Object.keys(PERIODS).find(k => PERIODS[k] === p)}">
                     ${esc(p.name)}</a></li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>RINASCIMENTO · 文艺复兴艺术家图鉴</span>
            <span>画作图片取自公共领域（Public Domain）历史名画数字复制品</span>
          </div>
        </div>`;
    }
  }

  /* ---------- 滚入动效 ---------- */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((ents) => {
      ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(e); });
  }

  /**
   * 重新渲染（筛选/排序）后立刻显示内容。
   * 不能依赖 IntersectionObserver：新节点插入后回调是异步的，
   * 在沙箱预览、无渲染帧、元素位于视口外等情况下可能一直不触发，
   * 会让"筛选后的结果"始终停在 opacity:0，看起来像没筛出来。
   */
  function revealNow(scope) {
    $$('.reveal', scope || document).forEach(e => {
      e.style.transitionDelay = '0ms';
      e.classList.add('in');
    });
  }

  /** 同步筛选状态到地址栏；预览沙箱/受限环境下改 URL 会抛错，绝不能影响筛选 */
  function syncQuery(url) {
    try {
      if (history.replaceState) history.replaceState(null, '', url);
    } catch (e) { /* 忽略：某些预览器 / URL 受限环境禁止改地址栏 */ }
  }

  /* ---------- 灯箱 ---------- */
  let lb;
  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `
      <button class="close" aria-label="关闭">✕</button>
      <div class="inner">
        <div class="frame"><img alt=""></div>
        <div class="lb-text">
          <h3></h3><span class="en"></span>
          <div class="mt"></div><p></p>
          <div class="by" style="margin-top:1rem;font-family:var(--cjk-serif);font-size:.8rem;color:rgba(240,220,166,.72);letter-spacing:.1em"></div>
        </div>
      </div>`;
    document.body.appendChild(lb);
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.close')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
    return lb;
  }

  function openLightbox(w) {
    const el = ensureLightbox();
    $('.frame img', el).src = w.img;
    $('.frame img', el).alt = w.title;
    $('h3', el).textContent = w.title;
    $('.en', el).textContent = w.en || '';
    $('.mt', el).innerHTML = [w.year, w.medium, w.size, w.museum].filter(Boolean).map(esc).join('　·　');
    $('p', el).textContent = w.desc || '';
    const a = w.artist;
    $('.by', el).innerHTML = a
      ? `— <a href="artist.html?id=${a.id}" style="color:var(--gold-2)">${esc(a.name)}　${esc(a.en)}</a>`
      : '';
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  /* ---------- 首页 ---------- */
  function initHome() {
    const ART = allWorks();

    /* 统计数字 */
    const els = { a: $('#stA'), w: $('#stW'), y: $('#stY') };
    if (els.a) els.a.textContent = ARTISTS.length;
    if (els.w) els.w.textContent = ART.length;
    if (els.y) {
      const span = Math.max(...ARTISTS.map(a => a.died)) - Math.min(...ARTISTS.map(a => a.born));
      els.y.textContent = span + '+';
    }

    /* ---- 随机翻牌 ---- */
    const card = $('#flipcard');
    if (card) {
      const front = {
        img: $('.card-front .art img', card),
        t: $('.card-front .plaque .t', card),
        e: $('.card-front .plaque .e', card),
        m: $('.card-front .plaque .m', card)
      };
      const back = {
        badge: $('.card-back .bk-top .badge', card),
        h: $('.card-back h3', card),
        en: $('.card-back .en', card),
        meta: $('.card-back .meta-row', card),
        desc: $('.card-back .desc p', card),
        name: $('.card-back .byname b', card),
        life: $('.card-back .byname em', card)
      };
      let current = null, seq = 0, bag = [];

      /* 洗牌抽签：一轮内不重复，抽完一轮再重洗 */
      function nextWork() {
        if (!bag.length) {
          bag = ART.slice();
          for (let i = bag.length - 1; i > 0; i--) {
            const j = rnd(i + 1);
            const t = bag[i]; bag[i] = bag[j]; bag[j] = t;
          }
          if (bag.length > 1 && current && bag[bag.length - 1].key === current.key) {
            const t = bag[bag.length - 1];
            bag[bag.length - 1] = bag[0]; bag[0] = t;
          }
          seq = 0;
        }
        return bag.pop();
      }

      function deal() {
        card.classList.add('loading');
        const next = nextWork();
        current = next; seq++;

        const pre = new Image();
        pre.onload = pre.onerror = () => {
          front.img.src = next.img;
          front.img.alt = next.title;
          front.t.textContent = next.title;
          front.e.textContent = next.en || '';
          front.m.textContent = [next.year, next.museum].filter(Boolean).join('　·　');

          const p = periodOf(next.artist.period);
          back.badge.textContent = p.name;
          back.badge.style.color = p.color;
          back.h.textContent = next.title;
          back.en.textContent = next.en || '';
          back.meta.innerHTML = [
            ['年代', next.year],
            ['材质', next.medium],
            ['尺寸', next.size],
            ['收藏', next.museum]
          ].filter(r => r[1]).map(r => `<span><i style="font-style:normal;opacity:.6">${r[0]}</i> ${esc(r[1])}</span>`).join('');
          back.desc.textContent = next.desc || '';
          const descScroll = $('.card-back .desc', card);
          if (descScroll) descScroll.scrollTop = 0;
          back.name.innerHTML = `<a href="artist.html?id=${next.artist.id}">${esc(next.artist.name)}</a>`;
          back.life.textContent = next.artist.years;

          const c = $('#drawCount');
          if (c) c.textContent = '第 ' + seq + ' 幅 / 共 ' + ART.length + ' 幅';
          card.classList.remove('loading');
          card.classList.remove('deal');
          void card.offsetWidth;
          card.classList.add('deal');
        };
        pre.src = next.img;
      }

      function draw() {
        if (card.classList.contains('flipped')) {
          card.classList.remove('flipped');
          setTimeout(deal, 460);
        } else {
          deal();
        }
      }

      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        card.classList.toggle('flipped');
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flipped'); }
      });
      $('#drawBtn') && $('#drawBtn').addEventListener('click', draw);
      $('#randomViewBtn') && $('#randomViewBtn').addEventListener('click', () => openLightbox(ART[rnd(ART.length)]));

      deal();
    }

    /* ---- 首页艺术家精选 ---- */
    const grid = $('#featuredGrid');
    if (grid) {
      grid.innerHTML = ARTISTS.slice().map(artistCardHTML).join('');
      $$('.artist-card', grid).forEach(c => c.addEventListener('click', () => {
        location.href = 'artist.html?id=' + c.dataset.id;
      }));
    }

    /* ---- 首页时间线预览 ---- */
    const tl = $('#homeTimeline');
    if (tl) {
      const picks = [1305, 1427, 1486, 1504, 1512, 1520, 1538, 1565]
        .map(y => TIMELINE.find(t => t.year === y)).filter(Boolean);
      tl.innerHTML = picks.map(t => {
        const p = periodOf(t.tag);
        return `<div class="tl-mini">
          <span class="yr">${t.year}</span>
          <b>${esc(t.title)}</b>
          <i style="color:${p.color}">${esc(p.short)}</i>
        </div>`;
      }).join('');
    }
  }

  function artistCardHTML(a, withPeriod) {
    const p = periodOf(a.period);
    return `<article class="artist-card reveal" data-id="${a.id}" tabindex="0">
      <div class="por"><img src="${esc(a.portrait)}" alt="${esc(a.name)}肖像" loading="lazy"
        onerror="this.parentElement.classList.add('broken');this.remove()"></div>
      <h3>${esc(a.name)}</h3>
      <span class="en">${esc(a.en)}</span>
      <div class="life">${esc(a.years)}　·　${esc(a.city)}</div>
      <div class="tl">${esc(a.tagline)}</div>
      <div class="foot">
        <span class="cnt">${a.works.length} 幅代表作</span>
        ${withPeriod ? `<span class="badge" style="color:${p.color}">${esc(p.short)}</span>`
                     : `<span class="go">走近他 →</span>`}
      </div>
    </article>`;
  }

  /* ---------- 艺术家列表页 ---------- */
  function initArtists() {
    const grid = $('#artistGrid');
    if (!grid) return;
    const params = new URLSearchParams(location.search);
    const rawP = params.get('p');
    let active = rawP || 'all';
    // 地址栏里的分期若已失效，回落到「全部」，避免筛出空列表
    if (active !== 'all' && !PERIODS[active]) active = 'all';
    if (rawP && rawP !== active) syncQuery('artists.html');

    const chips = $('#filters');
    const keys = ['all'].concat(Object.keys(PERIODS));
    chips.innerHTML = keys.map(k => {
      const p = k === 'all' ? null : PERIODS[k];
      const n = k === 'all' ? ARTISTS.length : ARTISTS.filter(a => a.period === k).length;
      return `<button class="chip ${k === active ? 'active' : ''}" data-k="${k}">
        ${p ? `<span class="dot" style="background:${p.color}"></span>` : ''}${p ? p.name : '全部'}　<i style="font-style:normal;opacity:.55">${n}</i>
      </button>`;
    }).join('');

    function render(instant) {
      const list = active === 'all' ? ARTISTS : ARTISTS.filter(a => a.period === active);
      grid.innerHTML = list.length
        ? list.map(a => artistCardHTML(a, true)).join('')
        : '<p style="grid-column:1/-1;text-align:center;color:var(--ink-4)">暂无收录</p>';
      $$('.artist-card', grid).forEach(c => {
        const go = () => { location.href = 'artist.html?id=' + c.dataset.id; };
        c.addEventListener('click', go);
        c.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      });
      // 首屏交给滚入动效；点击筛选后必须立即呈现
      if (instant) revealNow(grid); else initReveal();
    }

    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (!b.dataset.k || b.dataset.k === active) return;
      active = b.dataset.k;
      $$('.chip', chips).forEach(c => c.classList.toggle('active', c === b));
      render(true);
      syncQuery(active === 'all' ? 'artists.html' : 'artists.html?p=' + encodeURIComponent(active));
    });

    // 按年代排序展示
    ARTISTS.sort((a, b) => a.born - b.born);
    render(false);
    initReveal();
  }

  /* ---------- 艺术家详情页 ---------- */
  function initArtistDetail() {
    const root = $('#artistDetail');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id') || ARTISTS[0].id;
    const a = byId(id) || ARTISTS[0];
    const p = periodOf(a.period);
    const idx = ARTISTS.slice().sort((x, y) => x.born - y.born).findIndex(x => x.id === a.id);
    const ordered = ARTISTS.slice().sort((x, y) => x.born - y.born);
    const prev = ordered[(idx - 1 + ordered.length) % ordered.length];
    const next = ordered[(idx + 1) % ordered.length];

    document.title = a.name + '（' + a.en + '）· 文艺复兴艺术家图鉴';

    root.innerHTML = `
      <a class="back" href="artists.html">← 返回艺术家名录</a>
      <div class="artist-hero-grid">
        <div>
          <div class="por-frame"><img src="${esc(a.portrait)}" alt="${esc(a.name)}肖像"
            onerror="this.parentElement.classList.add('broken');this.remove()"></div>
          <div class="caption">${esc(a.name)}肖像<br>${esc(a.years)}</div>
        </div>
        <div>
          <span class="badge" style="color:${p.color}">${esc(p.name)}　${esc(p.span)}</span>
          <h1 style="margin-top:1rem">${esc(a.name)}</h1>
          <span class="en-name">${esc(a.en)}</span>
          <p class="tagline">${esc(a.tagline)}</p>
          <p style="color:var(--ink-2)">${esc(a.intro)}</p>
          ${a.quote ? `<p style="font-family:var(--brush);font-size:1.06rem;color:var(--gold-deep);border-left:3px solid var(--gold);padding-left:1rem">「${esc(a.quote)}」</p>` : ''}
          <dl class="factbar">
            <div class="f"><dt>生卒</dt><dd>${esc(a.years)}</dd></div>
            <div class="f"><dt>活动地区</dt><dd>${esc(a.city)}</dd></div>
            <div class="f"><dt>所属流派</dt><dd>${esc(p.name)}</dd></div>
            <div class="f"><dt>代表作</dt><dd>${a.works.length} 幅收录</dd></div>
          </dl>
        </div>
      </div>

      <div class="artist-body" style="margin-top:3.4rem">
        <div class="prose">
          <h2>生平 <em>Life</em></h2>
          ${a.life.map(t => `<p>${esc(t)}</p>`).join('')}

          <h2>绘画风格 <em>Style</em></h2>
          <ul class="style-list">${a.style.map(s => `<li>${esc(s)}</li>`).join('')}</ul>

          <h2>奇闻异事 <em>Anecdotes</em></h2>
          <div class="anecdotes">
            ${a.anecdotes.map((x, i) => `<div class="anecdote">
              <span class="no">NO.${String(i + 1).padStart(2, '0')}</span>
              <h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div>`).join('')}
          </div>
        </div>

        <aside class="aside-card">
          <h3>作品清单</h3>
          ${a.works.map((w, i) => `<div class="wk" data-k="${i}">
            <img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy"
              onerror="this.style.visibility='hidden'">
            <div class="info"><b>${esc(w.title)}</b><span>${esc(w.year)}</span></div>
          </div>`).join('')}
        </aside>
      </div>

      <section class="section" style="padding-bottom:0">
        <div class="section-head">
          <p class="eyebrow zh">代表作</p>
          <h2><span class="cn">传世之作</span></h2>
          <p>点击任意画作可放大观看完整介绍</p>
        </div>
        <div class="works-grid" id="worksGrid">
          ${a.works.map((w, i) => `<article class="work reveal" data-k="${i}">
            ${frameHTML(w.img, w.title, '', w.size)}
            <div class="cap">
              <b>${esc(w.title)}</b>
              <span class="en">${esc(w.en || '')}</span>
              <div class="mt">${[w.year, w.medium, w.size, w.museum].filter(Boolean).map(esc).join('<br>')}</div>
              <p>${esc(w.desc || '')}</p>
            </div>
          </article>`).join('')}
        </div>
      </section>

      <div class="rule" style="margin:4rem 0 2rem">
        <svg viewBox="0 0 24 24" fill="none" stroke="#a8801f" stroke-width="1.2">
          <path d="M12 3.2 14.2 9h6.1l-4.9 3.6 1.8 6.1L12 15.2l-5.2 3.5 1.8-6.1L3.7 9h6.1z"/>
        </svg>
      </div>
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
        <a class="btn ghost" href="artist.html?id=${prev.id}">← ${esc(prev.name)}</a>
        <a class="btn ghost" href="artist.html?id=${next.id}">${esc(next.name)} →</a>
      </div>`;

    const works = a.works.map((w, i) => Object.assign({}, w, { artist: a, key: a.id + '--' + i }));
    $$('#worksGrid .work').forEach(el => el.addEventListener('click', () => openLightbox(works[+el.dataset.k])));
    $$('.aside-card .wk').forEach(el => el.addEventListener('click', () => openLightbox(works[+el.dataset.k])));
    initReveal();
  }

  /* ---------- 时间线页 ---------- */
  function initTimeline() {
    const root = $('#timelineRoot');
    if (!root) return;
    let filter = 'all';

    const chips = $('#tlFilters');
    const keys = ['all'].concat(Object.keys(PERIODS));
    chips.innerHTML = keys.map(k => {
      const p = k === 'all' ? null : PERIODS[k];
      return `<button class="chip ${k === 'all' ? 'active' : ''}" data-k="${k}">
        ${p ? `<span class="dot" style="background:${p.color}"></span>` : ''}${p ? p.name : '全部事件'}
      </button>`;
    }).join('');

    function render(instant) {
      const list = filter === 'all' ? TIMELINE : TIMELINE.filter(t => t.tag === filter);
      let html = '', lastCent = null, i = 0;
      list.forEach(t => {
        const cent = Math.ceil(t.year / 100);
        if (cent !== lastCent) {
          lastCent = cent;
          html += `<div class="tl-era-label"><span>${cent} 世纪</span></div>`;
        }
        const p = periodOf(t.tag);
        html += `<div class="tl-item ${i % 2 ? 'right' : ''} reveal" data-year="${t.year}">
          <div class="marker" style="border-color:${p.color}" aria-hidden="true"></div>
          <div class="tl-card">
            <span class="yr">${t.year}</span>
            <h3>${esc(t.title)}</h3>
            <p>${esc(t.desc)}</p>
            <span class="tag" style="color:${p.color}">${esc(p.short)}</span>
          </div>
        </div>`;
        i++;
      });
      root.innerHTML = html;
      if (instant) revealNow(root); else initReveal();
    }

    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (!b.dataset.k || b.dataset.k === filter) return;
      filter = b.dataset.k;
      $$('.chip', chips).forEach(c => c.classList.toggle('active', c === b));
      render(true);
    });
    render(false);

    /* 从搜索跳转：?y=1305 定位到对应事件 */
    const wantY = new URLSearchParams(location.search).get('y');
    if (wantY) {
      const hit = root.querySelector('.tl-item[data-year="' + wantY + '"]');
      if (hit) {
        setTimeout(() => {
          revealNow(root);
          hit.classList.add('tl-hit');
          hit.scrollIntoView({ block: 'center', behavior: 'instant' });
        }, 260);
      }
    }
  }

  /* ---------- 画廊页 ---------- */
  function initGallery() {
    const grid = $('#galleryGrid');
    if (!grid) return;
    const WORKS = allWorks();
    let filter = 'all';
    let sort = 'time';

    const chips = $('#gFilters');
    const keys = ['all'].concat(Object.keys(PERIODS));
    chips.innerHTML = keys.map(k => {
      const p = k === 'all' ? null : PERIODS[k];
      return `<button class="chip ${k === 'all' ? 'active' : ''}" data-k="${k}">
        ${p ? `<span class="dot" style="background:${p.color}"></span>` : ''}${p ? p.name : '全部'}</button>`;
    }).join('');

    function render(instant) {
      let list = filter === 'all' ? WORKS.slice() : WORKS.filter(w => w.artist.period === filter);
      if (sort === 'time') list.sort((a, b) => a.num - b.num);
      if (sort === 'artist') list.sort((a, b) => a.artist.name.localeCompare(b.artist.name, 'zh'));
      grid.innerHTML = list.map(w => `<article class="work reveal" data-key="${esc(w.key)}">
        ${frameHTML(w.img, w.title, '', w.size)}
        <div class="cap">
          <b>${esc(w.title)}</b>
          <span class="en">${esc(w.en || '')}</span>
          <div class="mt">${esc(w.year)}　·　<a href="artist.html?id=${w.artist.id}" onclick="event.stopPropagation()">${esc(w.artist.name)}</a></div>
          <p>${esc((w.desc || '').slice(0, 88))}…</p>
        </div>
      </article>`).join('');
      const map = {}; WORKS.forEach(w => map[w.key] = w);
      $$('.work', grid).forEach(el => el.addEventListener('click', () => openLightbox(map[el.dataset.key])));
      if (instant) revealNow(grid); else initReveal();
    }

    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (!b.dataset.k || b.dataset.k === filter) return;
      filter = b.dataset.k;
      $$('.chip', chips).forEach(c => c.classList.toggle('active', c === b));
      render(true);
    });
    $('#gSort') && $('#gSort').addEventListener('change', e => { sort = e.target.value; render(true); });

    $('#gCount') && ($('#gCount').textContent = WORKS.length + ' 幅');
    render(false);

    /* 从搜索跳转：?w=leonardo--0 直接打开对应画作的灯箱 */
    const wantW = new URLSearchParams(location.search).get('w');
    if (wantW) {
      const hit = WORKS.find(w => w.key === wantW);
      if (hit) setTimeout(() => openLightbox(hit), 260);
    }
  }

  /* ---------- 启动 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    mountChrome();
    const page = document.body.dataset.page;
    if (page === 'home') initHome();
    if (page === 'artists') initArtists();
    if (page === 'artist') initArtistDetail();
    if (page === 'timeline') initTimeline();
    if (page === 'gallery') initGallery();
    initReveal();
  });

  window.Rinascimento = { openLightbox, allWorks };
})();
