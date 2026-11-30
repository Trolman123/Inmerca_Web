/* INMERCA — navegación y movimiento compartidos */
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopCompactNav = window.matchMedia('(max-width: 900px)');
  const parallax = window.matchMedia('(min-width: 721px) and (pointer: fine)');
  const nav = document.querySelector('.nav, .m-nav');
  const menu = document.querySelector('.mobile-menu, .m-menu');
  const toggle = document.querySelector('.hamburger, .m-burger');
  const hero = document.querySelector('.hero, .m-hero');
  const desktopHero = document.querySelector('.hero');

  if (menu && toggle) {
    const setMenu = (open, restoreFocus = false) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      menu.inert = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      if (restoreFocus) toggle.focus({ preventScroll: true });
    };
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', e => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false, true);
    });
    if (menu.classList.contains('mobile-menu')) {
      desktopCompactNav.addEventListener('change', e => {
        if (!e.matches && menu.classList.contains('open')) setMenu(false);
      });
    }
  }

  let observer;
  if (!reducedMotion.matches) {
    if (hero && (!location.hash || location.hash === '#inicio') && window.scrollY < 40) {
      root.classList.add('motion-hero');
    }
    if ('IntersectionObserver' in window) {
      const photos = '.flota-grid > div, .galeria-mosaic > div, .op-media, .intro-image, .m-flota-card, .m-g-card, .m-ops-img';
      const groups = '.reveal, .m-reveal, .m-svc, .m-step, .metodo-step';
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove('motion-pending');
          observer.unobserve(entry.target);
        });
      });
      document.querySelectorAll(`${groups}, ${photos}`).forEach(item => {
        const rect = item.getBoundingClientRect();
        if (!rect.height || rect.top <= window.innerHeight) return;
        item.classList.add('motion-item', 'motion-pending');
        if (item.matches(photos)) item.classList.add('motion-photo');
        observer.observe(item);
      });
    }
  }
  reducedMotion.addEventListener('change', e => {
    if (!e.matches) return;
    root.classList.remove('motion-hero');
    observer?.disconnect();
    document.querySelectorAll('.motion-item').forEach(item => item.classList.remove('motion-item', 'motion-pending', 'motion-photo'));
  });

  const sections = [...document.querySelectorAll('body > section')];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"], .mobile-menu > a[href^="#"], .m-menu-links a[href^="#"]')];
  let activeSection;
  let frame = 0;
  function updateScroll() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const max = root.scrollHeight - root.clientHeight;
    nav?.classList.toggle('scrolled', y > (desktopHero ? 40 : 10));
    nav?.style.setProperty('--scroll-progress', max > 0 ? Math.min(y / max, 1) : 0);

    if (desktopHero) {
      const shift = !reducedMotion.matches && parallax.matches && y < desktopHero.offsetHeight
        ? Math.min(y * 0.065, desktopHero.offsetHeight * 0.035)
        : 0;
      desktopHero.style.setProperty('--hero-shift', `${shift}px`);
    }

    const marker = (nav?.offsetHeight || 0) + 50;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > marker) break;
      current = section;
    }
    if (max > 0 && y >= max - 2) current = sections[sections.length - 1];
    if (current === activeSection) return;
    activeSection = current;
    navLinks.forEach(link => {
      if (current?.id && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function requestScrollUpdate() {
    if (!frame) frame = window.requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  window.addEventListener('pageshow', requestScrollUpdate);
  reducedMotion.addEventListener('change', requestScrollUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(requestScrollUpdate).observe(document.body);
  updateScroll();
})();
