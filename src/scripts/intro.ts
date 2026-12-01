import { gsap } from 'gsap';

export function playIntro() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.querySelector<HTMLElement>('[data-intro]');
  const brand = overlay?.querySelector('[data-intro-brand] span');
  const hello = overlay?.querySelector('[data-intro-hello]');
  const words = hello?.querySelector('span');
  const skip = overlay?.querySelector<HTMLButtonElement>('[data-skip-intro]');
  if (
    reduced.matches ||
    location.hash ||
    scrollY >= 10 ||
    document.activeElement !== document.body ||
    document.visibilityState === 'hidden' ||
    !overlay ||
    !brand ||
    !hello ||
    !words ||
    !skip
  )
    return;

  try {
    sessionStorage.setItem('mmh:intro', 'seen');
  } catch {
    return;
  }

  const previousFocus = document.activeElement;
  const background = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.site-header, .site-footer, main > :not([data-intro]), [data-analytics-id]',
    ),
  );
  const interactive = background.filter((element) => !element.inert);
  const listeners = new AbortController();
  const hero = document.querySelectorAll<HTMLElement>('[data-hero-reveal]');
  let animation: gsap.core.Timeline | undefined;
  const timeout = window.setTimeout(finish, 3100);

  function finish() {
    if (listeners.signal.aborted || !overlay) return;
    listeners.abort();
    window.clearTimeout(timeout);
    overlay.hidden = true;
    overlay.inert = true;
    document.documentElement.classList.remove('intro-lock');
    for (const element of interactive) element.inert = false;
    try {
      animation?.kill();
    } finally {
      for (const element of hero) {
        element.style.removeProperty('transform');
        element.style.removeProperty('opacity');
      }
    }
    if (previousFocus instanceof HTMLElement && previousFocus !== document.body)
      previousFocus.focus({ preventScroll: true });
    else document.getElementById('main')?.focus({ preventScroll: true });
  }

  try {
    const options = { signal: listeners.signal };
    skip.addEventListener('click', finish, options);
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') finish();
      },
      options,
    );
    window.addEventListener('pagehide', finish, options);
    reduced.addEventListener('change', finish, options);
    for (const element of interactive) element.inert = true;
    document.documentElement.classList.add('intro-lock');
    gsap.set(hello, { yPercent: 102 });
    overlay.hidden = false;
    overlay.inert = false;
    skip.focus({ preventScroll: true });
    animation = gsap.timeline({
      onComplete: finish,
      defaults: { ease: 'power3.out' },
    });
    animation
      .from(brand, { y: 42, opacity: 0, duration: 0.52 })
      .to(hello, { yPercent: 0, duration: 0.48, ease: 'power3.inOut' }, 0.82)
      .from(words, { y: 36, opacity: 0, duration: 0.35 }, 1.02)
      .to(
        overlay,
        { yPercent: -101, duration: 0.54, ease: 'power3.inOut' },
        1.78,
      )
      .from(hero, { y: 24, opacity: 0, stagger: 0.05, duration: 0.38 }, 1.87);
  } catch {
    finish();
  }
}
