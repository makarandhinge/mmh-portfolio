import type { gsap } from 'gsap';

const section = document.querySelector<HTMLElement>('#contact');
const button = section?.querySelector<HTMLButtonElement>('[data-liquid-copy]');
const pill = section?.querySelector<HTMLElement>('.contact-email-pill');
const svg = section?.querySelector<SVGSVGElement>('[data-liquid-svg]');
const filter = section?.querySelector<SVGFilterElement>('#contact-metaball');
const circle = section?.querySelector<SVGCircleElement>('[data-liquid-drop]');
const shape = section?.querySelector<SVGRectElement>('[data-liquid-pill]');
const check = section?.querySelector<SVGPathElement>('[data-liquid-check]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (section && button && pill && svg && filter && circle && shape && check) {
  let timeline: ReturnType<typeof gsap.timeline> | undefined;
  let disposed = false;
  let checkLength = 0;
  const lifecycle = new AbortController();

  button.addEventListener(
    'click',
    () => {
      button.disabled = true;
    },
    { signal: lifecycle.signal },
  );

  document.addEventListener(
    'portfolio:email-copied',
    async () => {
      if (disposed) return;
      if (reducedMotion.matches) {
        button.disabled = false;
        return;
      }

      try {
        const { gsap } = await import('gsap');
        if (disposed) return;
        timeline?.kill();

        const pillWidth = pill.getBoundingClientRect().width;
        const height = pill.getBoundingClientRect().height;
        const sideSpace = Math.max(0, (window.innerWidth - pillWidth) / 2);
        const gap = Math.min(14, Math.max(8, sideSpace * 0.25));
        const radius = Math.min(
          height * 0.27,
          16,
          Math.max(1, (sideSpace - gap - 10) / 2),
        );
        const startX = pillWidth - 1;
        const finishX = pillWidth + radius + gap;
        const centerY = height / 2;
        const svgWidth = Math.max(pillWidth + 1, pillWidth + sideSpace - 2);
        svg.setAttribute('viewBox', `0 0 ${svgWidth} ${height}`);
        svg.style.width = `${svgWidth}px`;
        filter.setAttribute('x', '-8');
        filter.setAttribute('y', '-12');
        filter.setAttribute('width', String(svgWidth + 8));
        filter.setAttribute('height', String(height + 24));
        shape.setAttribute('width', String(pillWidth));
        shape.setAttribute('height', String(height));
        shape.setAttribute('rx', String(centerY));
        circle.setAttribute('cy', String(centerY));
        circle.setAttribute('r', '0');
        circle.setAttribute('cx', String(startX));
        check.setAttribute('d', `M ${finishX - 8} ${centerY} l 6 6 l 11 -12`);
        check.setAttribute('stroke-width', String(Math.max(3, height * 0.07)));
        checkLength = check.getTotalLength();
        check.style.visibility = 'hidden';
        gsap.set(check, {
          strokeDasharray: checkLength,
          strokeDashoffset: checkLength,
        });
        svg.style.display = '';
        gsap.set(svg, { autoAlpha: 1 });
        timeline = gsap.timeline({
          onComplete: () => {
            svg.style.display = 'none';
            svg.style.width = '';
            gsap.set(svg, { clearProps: 'opacity,visibility' });
            gsap.set(circle, {
              clearProps: 'scale,transform,transformOrigin',
              attr: { cx: startX, cy: centerY, r: 0 },
            });
            check.style.visibility = 'hidden';
            gsap.set(check, {
              strokeDasharray: checkLength,
              strokeDashoffset: checkLength,
            });
            button.disabled = false;
            timeline = undefined;
          },
        });
        timeline.to(circle, {
          attr: { cx: finishX, r: radius },
          duration: 0.8,
          ease: 'power2.inOut',
        });
        timeline.to({}, { duration: 0.1 });
        timeline.set(check, { visibility: 'visible' });
        timeline.to(check, {
          strokeDashoffset: 0,
          duration: 0.35,
          ease: 'power1.inOut',
        });
        timeline.to({}, { duration: 1 });
        timeline.to(check, {
          strokeDashoffset: checkLength,
          duration: 0.3,
          ease: 'power1.inOut',
        });
        timeline.set(check, { visibility: 'hidden' });
        timeline.to(circle, {
          attr: { r: 0 },
          duration: 0.5,
          ease: 'power2.inOut',
        });
      } catch {
        timeline?.kill();
        timeline = undefined;
        svg.style.display = 'none';
        svg.style.width = '';
        check.style.visibility = 'hidden';
        check.setAttribute('stroke-dashoffset', String(checkLength));
        circle.setAttribute('r', '0');
        circle.style.transform = '';
        button.disabled = false;
      }
    },
    { signal: lifecycle.signal },
  );

  const observer = new MutationObserver(() => {
    if (section.isConnected) return;
    disposed = true;
    lifecycle.abort();
    timeline?.kill();
    observer.disconnect();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}
