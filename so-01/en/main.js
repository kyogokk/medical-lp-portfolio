
(() => {
  const WA_NUMBER_ID = '819043072193';
  const WA_NUMBER_OTHER = '818019369819';
  const WA_TEXT = 'Hello, I would like to consult about a second opinion or medical treatment in Japan. [Ref: EN-TREATMENT]';
  const ID_TIMEZONES = ['Asia/Jakarta', 'Asia/Pontianak', 'Asia/Makassar', 'Asia/Jayapura'];
  const detectIndonesia = ({ search, timeZone, languages }) => {
    if (new URLSearchParams(search).get('r') === 'id') return 'IDAD';
    if (ID_TIMEZONES.includes(timeZone)) return 'IDTZ';
    if (languages.some((l) => /^(id|in)(-|$)/i.test(l))) return 'IDLG';
    return null;
  };
  let route = null;
  try {
    route = detectIndonesia({
      search: location.search,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      languages: navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language || ''],
    });
  } catch (e) { route = null; }
  const waNumber = route ? WA_NUMBER_ID : WA_NUMBER_OTHER;
  const waText = route ? WA_TEXT.replace(/\]$/, `-${route}]`) : WA_TEXT;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = waHref;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  if (location.search) {
    document.querySelectorAll('.lang a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href.includes('?') && !href.startsWith('#')) a.setAttribute('href', href + location.search);
    });
  }

  const header = document.getElementById('header');
  const hero = document.querySelector('.hero');
  const sticky = document.querySelector('.sticky-wa');
  const viewH = () => document.documentElement.clientHeight || window.innerHeight;

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-solid', y > viewH() * 0.85);
    hero.classList.toggle('is-passed', y > viewH() * 0.45);
    if (sticky) sticky.classList.toggle('is-on', y > viewH() * 0.9);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-on');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-on'));
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const steps = document.getElementById('steps');
  if (steps) {
    const items = [...steps.querySelectorAll('li')];
    const update = () => {
      const r = steps.getBoundingClientRect();
      const mark = viewH() * 0.6;
      const p = reduce ? 1 : Math.min(1, Math.max(0, (mark - r.top) / r.height));
      steps.style.setProperty('--p', p.toFixed(3));
      items.forEach((li) => li.classList.toggle('is-done', reduce || li.getBoundingClientRect().top + 12 < mark));
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  document.querySelectorAll('.faq details').forEach((d) => {
    const summary = d.querySelector('summary');
    const panel = d.querySelector('.faq__panel');
    summary.addEventListener('click', (e) => {
      if (reduce || !panel.animate) return;
      e.preventDefault();
      if (d.open) {
        const h = panel.offsetHeight;
        panel.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' })
          .onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = panel.offsetHeight;
        panel.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.22,.61,.36,1)' });
      }
    });
  });

  document.querySelectorAll('.totop, .header__logo').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
