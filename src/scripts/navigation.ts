import type { gsap } from 'gsap';

const nav = document.querySelector<HTMLElement>('[data-navigation]');
const indicator = nav?.querySelector<HTMLElement>('[data-nav-indicator]');
const scrollingElement = document.scrollingElement;

if (nav && indicator) initialize(nav, indicator);

function initialize(nav: HTMLElement, indicator: HTMLElement) {
  const links = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>(
      '[data-section], [data-resume-nav]',
    ),
  );
  const desktopLinks = links.filter((link) => !link.closest('[data-mobile]'));
  const sections =
    document.body.dataset.page === 'home'
      ? Array.from(document.querySelectorAll<HTMLElement>('main section[id]'))
      : [];
  scrollingElement?.classList.remove('skills-scrollbar-active');
  const mobile = matchMedia('(max-width: 850px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const geometry = { x: 0, width: 0, height: 0 };
  let gsapLibrary: typeof gsap | undefined;
  let loadingMotion = false;
  let tween: gsap.core.Tween | undefined;
  let destination: typeof geometry | undefined;

  function loadMotion() {
    if (
      !sections.length ||
      mobile.matches ||
      reduced.matches ||
      loadingMotion ||
      gsapLibrary
    )
      return;
    loadingMotion = true;
    void import('gsap')
      .then(({ gsap }) => {
        gsapLibrary = gsap;
      })
      .catch(() => {
        /* The indicator still follows the active link without GSAP. */
      })
      .finally(() => {
        loadingMotion = false;
      });
  }

  function draw() {
    indicator.style.transform = 'translateX(' + geometry.x + 'px)';
    indicator.style.width = geometry.width + 'px';
    indicator.style.height = geometry.height + 'px';
  }

  function place(animate = false) {
    const link = desktopLinks.find((item) => item.hasAttribute('aria-current'));
    if (mobile.matches || !link) {
      tween?.kill();
      destination = undefined;
      indicator.hidden = true;
      delete nav.dataset.indicatorReady;
      return;
    }

    const bounds = link.getBoundingClientRect();
    if (!bounds.width) return;
    const next = {
      x: bounds.left - nav.getBoundingClientRect().left,
      width: bounds.width,
      height: bounds.height,
    };
    const sameDestination =
      destination &&
      Math.abs(next.x - destination.x) < 0.1 &&
      Math.abs(next.width - destination.width) < 0.1 &&
      Math.abs(next.height - destination.height) < 0.1;
    if (animate && sameDestination) return;

    const wasVisible = !indicator.hidden;
    destination = next;
    tween?.kill();
    if (animate && wasVisible && !reduced.matches && gsapLibrary) {
      tween = gsapLibrary.to(geometry, {
        ...next,
        duration: 0.55,
        ease: 'power3.out',
        onUpdate: draw,
      });
    } else {
      Object.assign(geometry, next);
      draw();
    }
    indicator.hidden = false;
    nav.dataset.indicatorReady = '';
  }

  function sectionFor(id: string) {
    return id === 'education' || id === 'certifications' || id === 'resume'
      ? 'blog'
      : id;
  }

  let sectionIndex = 0;
  let activeSection = '';
  let frame = 0;
  let needsMeasurement = false;
  let marker = 0;

  function updateSection(align = false) {
    let nextIndex = 0;
    if (align) {
      const scrollPadding = getComputedStyle(
        document.documentElement,
      ).scrollPaddingTop;
      marker = Math.max(
        (parseFloat(scrollPadding) || 0) + 16,
        Math.min(230, innerHeight * 0.32),
      );
    }
    for (const [index, section] of sections.entries()) {
      // Keep a small dead band around each boundary so tiny scroll reversals
      // do not switch the active link back and forth.
      const threshold = marker + (align ? 0 : index <= sectionIndex ? 10 : -10);
      if (section.getBoundingClientRect().top > threshold) break;
      nextIndex = index;
    }
    const lastIndex = sections.length - 1;
    const remaining =
      document.documentElement.scrollHeight - (scrollY + innerHeight);
    if (scrollY > 0 && remaining <= (sectionIndex === lastIndex ? 12 : 2)) {
      nextIndex = lastIndex;
    }
    sectionIndex = nextIndex;
    const active = sectionFor(sections[nextIndex]?.id ?? 'home');
    if (active !== activeSection) {
      activeSection = active;
      scrollingElement?.classList.toggle(
        'skills-scrollbar-active',
        active === 'skills',
      );
      for (const link of links) {
        const section = link.dataset.section ?? 'resume';
        if (section === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      place(!align);
    } else if (align) {
      place();
    }
  }

  function sync() {
    frame = 0;
    const align = needsMeasurement;
    needsMeasurement = false;
    if (sections.length) updateSection(align);
    else if (align) place();
  }

  function queueSync() {
    if (!frame) frame = requestAnimationFrame(sync);
  }

  function remeasure() {
    needsMeasurement = true;
    queueSync();
  }

  if (sections.length) addEventListener('scroll', queueSync, { passive: true });
  addEventListener('resize', remeasure, { passive: true });
  addEventListener('pageshow', remeasure);
  addEventListener('pagehide', () => {
    tween?.kill();
    cancelAnimationFrame(frame);
    frame = 0;
  });
  mobile.addEventListener('change', () => {
    loadMotion();
    remeasure();
  });
  reduced.addEventListener('change', () => {
    loadMotion();
    remeasure();
  });
  const resizeObserver = new ResizeObserver(remeasure);
  resizeObserver.observe(nav);
  for (const link of desktopLinks) resizeObserver.observe(link);
  void document.fonts.ready.then(remeasure);

  if (sections.length) updateSection(true);
  else place();
  loadMotion();
}
