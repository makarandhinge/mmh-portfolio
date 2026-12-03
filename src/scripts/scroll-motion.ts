import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const motion = gsap.matchMedia();
function setup() {
  motion.add(
    '(prefers-reduced-motion: no-preference) and (min-width: 741px) and (hover: hover) and (pointer: fine)',
    () => {
      const pending = Array.from(
        document.querySelectorAll<HTMLElement>('[data-reveal]'),
      ).filter(
        (element) => element.getBoundingClientRect().top > innerHeight + 24,
      );
      ScrollTrigger.batch(pending, {
        start: 'top 97%',
        once: true,
        onEnter: (elements) => {
          gsap.fromTo(
            elements,
            { y: 14, opacity: 0.55 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.04,
              duration: 0.38,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
          );
        },
      });

      const timeline = document.querySelector('.timeline');
      if (timeline)
        gsap.fromTo(
          timeline,
          { '--line-progress': 0.12 },
          {
            '--line-progress': 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timeline,
              start: 'top 83%',
              end: 'bottom 60%',
              scrub: 0.35,
            },
          },
        );

      const covers = gsap.utils
        .toArray<HTMLImageElement>('.project-art img')
        .filter((cover) => !cover.closest('.project-carousel'));
      for (const cover of covers) {
        gsap.fromTo(
          cover,
          { translate: '0 5px' },
          {
            translate: '0 -5px',
            ease: 'none',
            scrollTrigger: {
              trigger: cover.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          },
        );
      }

      return () => gsap.killTweensOf([...pending, ...covers]);
    },
  );
}

setup();
addEventListener('pagehide', () => motion.revert());
addEventListener('pageshow', (event) => {
  if (event.persisted) setup();
});
