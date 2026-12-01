import { gsap } from 'gsap';

const sequence = [
  { at: 0, draw: 0.395 },
  { at: 0.65, draw: 0.4 },
  { at: 1.3, draw: 0.44 },
  { at: 1.96, draw: 0.45 },
];
const revealAt = 2.48;
const revealDuration = 0.52;

function pathLength(path: SVGPathElement) {
  const length = path.getTotalLength();
  if (!Number.isFinite(length) || length <= 0)
    throw new Error('Missing intro ink path');
  return length;
}

function addGreetings(timeline: gsap.core.Timeline, overlay: HTMLElement) {
  const greetings = Array.from(
    overlay.querySelectorAll<HTMLElement>('[data-intro-greeting]'),
  );
  const bridges = Array.from(
    overlay.querySelectorAll<SVGPathElement>('[data-intro-bridge]'),
  );

  if (
    greetings.length !== sequence.length ||
    bridges.length !== sequence.length - 1
  ) {
    throw new Error('Incomplete intro sequence');
  }

  for (const [index, { at, draw }] of sequence.entries()) {
    const greeting = greetings[index];
    if (!greeting) throw new Error('Missing greeting');
    const strokes = Array.from(greeting.querySelectorAll('path'), (path) => ({
      path,
      length: pathLength(path) + 0.6,
    }));
    const total = strokes.reduce((sum, stroke) => sum + stroke.length, 0);
    if (!total) throw new Error('Missing greeting strokes');

    timeline.set(greeting, { display: 'block' }, at);
    let written = 0;
    const next = sequence[index + 1];
    for (const { path, length } of strokes) {
      gsap.set(path, {
        strokeDasharray: length + ' ' + length,
        strokeDashoffset: length,
        visibility: 'hidden',
      });
      const fraction = length / total;
      const start = written / total;
      const strokeAt = at + start * draw;
      timeline.set(path, { visibility: 'visible' }, strokeAt).to(
        path,
        {
          strokeDashoffset: 0,
          autoRound: false,
          ease: 'sine.inOut',
          duration: fraction * draw,
        },
        strokeAt,
      );
      if (next) {
        timeline.to(
          path,
          {
            strokeDashoffset: -length,
            autoRound: false,
            ease: 'none',
            duration: fraction * 0.095,
          },
          next.at - 0.17 + start * 0.095,
        );
      }
      written += length;
    }

    if (next) {
      const bridge = bridges[index];
      if (!bridge) throw new Error('Missing ink handoff');
      const length = pathLength(bridge);
      const mark = 22;
      gsap.set(bridge, {
        strokeDasharray: mark + ' ' + length,
        strokeDashoffset: 0,
      });
      timeline
        .set(bridge, { visibility: 'visible' }, next.at - 0.09)
        .set(greeting, { display: 'none' }, next.at - 0.075)
        .to(
          bridge,
          {
            strokeDashoffset: mark - length,
            autoRound: false,
            ease: 'sine.inOut',
            duration: 0.118,
          },
          next.at - 0.09,
        )
        .set(bridge, { visibility: 'hidden' }, next.at + 0.028);
    }
  }
}

export function playIntro() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.querySelector<HTMLElement>('[data-intro]');
  if (
    !overlay ||
    reduced.matches ||
    location.hash ||
    scrollY >= 10 ||
    document.activeElement !== document.body ||
    document.visibilityState === 'hidden'
  )
    return;

  const background = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.site-header, .site-footer, main > :not([data-intro]), [data-analytics-id]',
    ),
  ).filter((element) => !element.inert);
  const listeners = new AbortController();
  const root = document.documentElement;
  let animation: gsap.core.Timeline | undefined;
  let timeout = 0;
  let active = false;

  function finish(focus = true) {
    if (listeners.signal.aborted) return;
    listeners.abort();
    window.clearTimeout(timeout);
    overlay?.remove();
    if (active) {
      root.classList.remove('intro-lock');
      root.style.removeProperty('--intro-scrollbar');
      for (const element of background) element.inert = false;
      if (focus)
        document.getElementById('main')?.focus({ preventScroll: true });
    }
    animation?.kill();
  }

  try {
    animation = gsap.timeline({ paused: true, onComplete: () => finish() });
    addGreetings(animation, overlay);
    animation.set(overlay, { attr: { 'data-intro-reveal': '' } }, revealAt).to(
      overlay,
      {
        '--intro-aperture': '150%',
        duration: revealDuration,
        ease: 'power3.inOut',
      },
      revealAt,
    );

    sessionStorage.setItem('mmh:intro', 'seen');
    const options = { signal: listeners.signal };
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' || event.key === 'Tab')
          finish(event.key !== 'Tab');
      },
      options,
    );
    window.addEventListener('pagehide', () => finish(false), options);
    reduced.addEventListener('change', () => finish(), options);

    active = true;
    for (const element of background) element.inert = true;
    root.style.setProperty(
      '--intro-scrollbar',
      window.innerWidth - root.clientWidth + 'px',
    );
    root.classList.add('intro-lock');
    overlay.hidden = false;
    timeout = window.setTimeout(finish, 3350);
    animation.play();
  } catch {
    finish(false);
  }
}
