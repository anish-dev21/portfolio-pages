const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');

if (themeToggle) {
  themeToggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  themeToggle.hidden = false;
  themeToggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The switch still works for the open page.
    }
  });
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stopIntroTyping;

function animateIntro() {
  const intro = document.querySelector('.hero-tagline');
  if (!intro || reducedMotion.matches) return;

  const characters = Array.from(intro.querySelector('.intro-text').textContent);
  const display = intro.querySelector('.intro-typing');
  const duration = 4200;
  let start;
  let frame;

  function stop() {
    cancelAnimationFrame(frame);
    intro.classList.remove('is-typing');
    display.textContent = '';
    reducedMotion.removeEventListener('change', stop);
    stopIntroTyping = undefined;
  }

  function type(now) {
    start ??= now;
    const count = Math.floor((now - start) / duration * characters.length);
    if (count >= characters.length) {
      stop();
      return;
    }
    display.textContent = characters.slice(0, count).join('');
    frame = requestAnimationFrame(type);
  }

  stopIntroTyping = stop;
  intro.classList.add('is-typing');
  reducedMotion.addEventListener('change', stop);
  frame = requestAnimationFrame(type);
}

const languageButtons = [...document.querySelectorAll('[data-lang]')];
const translationTargets = [
  ['data-de', null],
  ['data-de-label', 'aria-label'],
  ['data-de-alt', 'alt'],
  ['data-de-content', 'content'],
].flatMap(([key, attribute]) =>
  [...document.querySelectorAll(`[${key}]`)].map(node => ({
    node, attribute, en: attribute ? node.getAttribute(attribute) : node.textContent,
    de: node.getAttribute(key),
  }))
);
const cvDownloads = document.querySelectorAll('[data-cv-download]');
const pageLinks = [...document.querySelectorAll('a[href="./"], a[href="impressum.html"], a[href="datenschutz.html"]')]
  .map(node => ({ node, path: node.getAttribute('href') }));
let language = 'en';

function preferredLanguage() {
  const parameter = new URLSearchParams(location.search).get('lang');
  if (parameter === 'en' || parameter === 'de') return parameter;
  try {
    if (localStorage.getItem('portfolio-language') === 'de') return 'de';
  } catch {
    // The site can run in a browser that blocks storage.
  }
  return 'en';
}

function setLanguage(next) {
  stopIntroTyping?.();
  language = next;
  root.lang = next;
  for (const { node, attribute, en, de } of translationTargets) {
    if (attribute) node.setAttribute(attribute, next === 'de' ? de : en);
    else node.textContent = next === 'de' ? de : en;
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === next));
  }
  for (const link of cvDownloads) {
    link.href = `assets/CV_Anish_Biswas_${next.toUpperCase()}.pdf`;
  }
  for (const link of pageLinks) {
    link.node.setAttribute('href', `${link.path}?lang=${next}`);
  }
}

languageButtons.forEach(button => button.addEventListener('click', () => {
  const next = button.dataset.lang;
  setLanguage(next);
  const url = new URL(location.href);
  url.searchParams.set('lang', next);
  history.replaceState(null, '', url);
  try {
    localStorage.setItem('portfolio-language', next);
  } catch {
    // The current page and query parameter still reflect the selection.
  }
}));
setLanguage(preferredLanguage());
animateIntro();

const navigation = document.querySelector('[data-section-nav]');
if (navigation) {
  const links = [...navigation.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const header = document.querySelector('.site-header');
  const timelines = document.querySelectorAll('.timeline');
  let observer;
  let frame = 0;

  function readingLine() {
    return header.getBoundingClientRect().bottom + 24;
  }

  function updateScrollSpy() {
    let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine());
    if (scrollY + root.clientHeight >= root.scrollHeight - 2) active = sections.length - 1;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (active < 0 || !links[active]) return;
    const link = links[active].getBoundingClientRect();
    const nav = navigation.getBoundingClientRect();
    if (link.left < nav.left || link.right > nav.right) {
      navigation.scrollLeft += link.left - nav.left - (nav.width - link.width) / 2;
    }
  }

  function updateTimeline() {
    frame = 0;
    for (const timeline of timelines) {
      const bounds = timeline.getBoundingClientRect();
      const progress = (innerHeight * 0.8 - bounds.top) / Math.max(1, bounds.height);
      timeline.style.setProperty('--timeline-progress', Math.min(1, Math.max(0, progress)));
    }
    updateScrollSpy();
  }

  function observeSections() {
    observer?.disconnect();
    const line = Math.ceil(readingLine());
    const bottom = Math.max(0, root.clientHeight - line - 1);
    observer = new IntersectionObserver(updateScrollSpy, { rootMargin: `-${line}px 0px -${bottom}px` });
    sections.forEach(section => observer.observe(section));
    updateScrollSpy();
    if (!frame) frame = requestAnimationFrame(updateTimeline);
  }

  addEventListener('resize', observeSections);
  addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateTimeline);
  }, { passive: true });
  observeSections();

  const reveal = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.classList.add('in-view');
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('main section[id], .timeline li, .card, .education-card').forEach(node => reveal.observe(node));
}
