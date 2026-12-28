// Новости из Sanity (редактор: https://kazskyron.sanity.studio).
// Сайт статичный, поэтому новости читаются в браузере из публичного набора данных,
// без ключа. В HTML лежат три новости как запасной вариант: они остаются, если
// Sanity недоступен или в нём нет ни одной новости.
(() => {
  const PROJECT = '02sqbte0';
  const DATASET = 'production';
  const API = `https://${PROJECT}.apicdn.sanity.io/v2025-02-19/data/query/${DATASET}`;

  const lists = [...document.querySelectorAll('#news-home, #news-all')];
  if (!lists.length || !window.fetch) return;

  // Язык страницы (lang у <html>: ru, kk, en) → поле в Sanity (ru, kz, en)
  const lang = { kk: 'kz', en: 'en' }[document.documentElement.lang] || 'ru';
  const T = {
    ru: { read: 'Читать →', src: 'Источник:',
      months: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
      date: (d, m, y) => `${d} ${m} ${y}` },
    kz: { read: 'Оқу →', src: 'Дереккөз:',
      months: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
      date: (d, m, y) => `${y} жылғы ${d} ${m}` },
    en: { read: 'Read →', src: 'Source:',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      date: (d, m, y) => `${d} ${m} ${y}` },
  }[lang];

  // Значение на языке страницы; нет перевода — русское
  const pick = (f) => (f && (f[lang] || f.ru)) || '';
  const fmtDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return T.date(d, T.months[m - 1], y);
  };
  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null && v !== '') n.setAttribute(k, v);
    if (text) n.textContent = text;
    return n;
  };

  const card = (item, width) => {
    const a = el('article');
    const cov = el('div', { class: 'cov', 'data-label': pick(item.category) });
    if (item.img && item.img.url) {
      const w = Math.min(width, item.img.w || width);
      const h = item.img.w ? Math.round((item.img.h / item.img.w) * w) : null;
      cov.append(el('img', {
        src: `${item.img.url}?w=${w}&fit=max&auto=format`,
        alt: pick(item.alt), width: w, height: h, loading: 'lazy',
      }));
    }
    const b = el('div', { class: 'b' });
    b.append(el('time', { datetime: item.publishedAt }, fmtDate(item.publishedAt)));
    b.append(el('h3', {}, pick(item.title)));
    const paras = pick(item.body).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const url = item.source && item.source.url;
    if (paras.length || url) {
      const det = el('details');
      det.append(el('summary', {}, T.read));
      paras.forEach((p) => det.append(el('p', {}, p)));
      if (url && /^https?:\/\//i.test(url)) {
        const src = el('p', { class: 'src' }, `${T.src} `);
        src.append(el('a', { href: url, target: '_blank', rel: 'noopener' }, item.source.name || new URL(url).hostname));
        det.append(src);
      }
      b.append(det);
    }
    a.append(cov, b);
    return a;
  };

  // Новые карточки должны появиться так же, как прежние (assets/anim.js добавляет класс in)
  const reveal = (list, cards) => {
    const shown = [...list.children].some((c) => c.classList.contains('in'));
    const show = () => cards.forEach((c, i) => {
      c.style.setProperty('--d', `${Math.min(i, 7) * 0.075}s`);
      requestAnimationFrame(() => c.classList.add('in'));
    });
    if (shown || !window.IntersectionObserver) { cards.forEach((c) => c.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); show(); }
    }, { threshold: 0.12 });
    io.observe(list);
  };

  const limit = lists.some((l) => l.id === 'news-all') ? 100 : 3;
  const query = `*[_type == "news" && defined(publishedAt) && defined(title.ru)] | order(publishedAt desc)[0...${limit}]{
    publishedAt, title, category, body, source,
    "alt": cover.alt,
    "img": cover.asset->{url, "w": metadata.dimensions.width, "h": metadata.dimensions.height}
  }`;

  fetch(`${API}?query=${encodeURIComponent(query)}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ result }) => {
      if (!Array.isArray(result) || !result.length) return;
      lists.forEach((list) => {
        const home = list.id === 'news-home';
        const cards = result.slice(0, home ? 3 : result.length).map((item) => card(item, home ? 900 : 1200));
        list.replaceChildren(...cards);
        reveal(list, cards);
      });
    })
    .catch(() => {}); // Sanity недоступен — остаются новости из HTML
})();
