import type { gsap as gsapNamespace } from 'gsap';

type Gsap = typeof gsapNamespace;
type Timeline = ReturnType<Gsap['timeline']>;

const carousel = document.querySelector<HTMLElement>('[data-project-carousel]');

if (carousel) initialize(carousel);

function initialize(carousel: HTMLElement) {
  const viewport = carousel.querySelector<HTMLElement>(
    '[data-project-viewport]',
  );
  const track = carousel.querySelector<HTMLElement>('[data-project-track]');
  const previous = carousel.querySelector<HTMLButtonElement>(
    '[data-project-previous]',
  );
  const next = carousel.querySelector<HTMLButtonElement>('[data-project-next]');
  const pagination = carousel.querySelector<HTMLElement>(
    '[data-project-pagination]',
  );
  const status = carousel.querySelector<HTMLElement>('[data-project-status]');
  const slides = Array.from(
    carousel.querySelectorAll<HTMLElement>('[data-project-slide]'),
  );
  const pages = Array.from(
    carousel.querySelectorAll<HTMLButtonElement>('[data-project-page]'),
  );
  if (!viewport || !track || !previous || !next || !pagination || !status)
    return;
  const carouselViewport = viewport;
  const carouselTrack = track;
  const carouselStatus = status;

  const count = slides.length;
  if (count < 2) return;

  let activeIndex = 0;
  let gsap: Gsap | undefined;
  let loadingGsap = false;
  let timeline: Timeline | undefined;
  let pendingPosition: { physicalIndex: number; wraps: boolean } | undefined;
  let touchStart: { x: number; y: number } | undefined;
  let suppressClickUntil = 0;

  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clones = [
    cloneSlide(slides[count - 1]!, 'last'),
    cloneSlide(slides[0]!, 'first'),
  ];
  track.prepend(clones[0]!);
  track.append(clones[1]!);

  const physicalSlides = Array.from(
    track.querySelectorAll<HTMLElement>('.project-carousel-slide'),
  );
  track.style.width = `${physicalSlides.length * 100}%`;
  for (const slide of physicalSlides)
    slide.style.flexBasis = `${100 / physicalSlides.length}%`;

  for (const [index, slide] of slides.entries()) {
    slide.hidden = false;
    updateSlideAccessibility(slide, index === activeIndex);
  }
  previous.hidden = false;
  next.hidden = false;
  pagination.hidden = false;
  updatePages();
  setPosition(activeIndex + 1);

  function cloneSlide(source: HTMLElement, edge: 'first' | 'last') {
    const clone = source.cloneNode(true) as HTMLElement;
    clone.hidden = false;
    clone.inert = true;
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.projectClone = edge;
    return clone;
  }

  function updateSlideAccessibility(slide: HTMLElement, active: boolean) {
    slide.inert = !active;
    if (active) slide.removeAttribute('aria-hidden');
    else slide.setAttribute('aria-hidden', 'true');
  }

  function updatePages() {
    for (const [index, page] of pages.entries()) {
      if (index === activeIndex) page.setAttribute('aria-current', 'true');
      else page.removeAttribute('aria-current');
    }
    carouselStatus.textContent = `Project ${activeIndex + 1} of ${count}: ${
      slides[activeIndex]
        ?.getAttribute('aria-label')
        ?.split(': ')
        .slice(1)
        .join(': ') ?? ''
    }`;
  }

  function setPosition(physicalIndex: number) {
    const x = -physicalIndex * carouselViewport.clientWidth;
    if (gsap) gsap.set(carouselTrack, { x });
    else carouselTrack.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  function loadGsap() {
    if (gsap || loadingGsap) return;
    loadingGsap = true;
    void import('gsap')
      .then(({ gsap: loadedGsap }) => {
        gsap = loadedGsap;
        loadingGsap = false;
        if (pendingPosition !== undefined) {
          const { physicalIndex, wraps } = pendingPosition;
          pendingPosition = undefined;
          animateTo(physicalIndex, wraps);
        }
      })
      .catch(() => {
        loadingGsap = false;
        if (pendingPosition !== undefined) {
          setPosition(activeIndex + 1);
          pendingPosition = undefined;
        }
      });
  }

  function animateTo(physicalIndex: number, wraps = false) {
    if (prefersReducedMotion.matches) {
      timeline?.kill();
      setPosition(activeIndex + 1);
      return;
    }
    if (!gsap) {
      pendingPosition = { physicalIndex, wraps };
      loadGsap();
      return;
    }

    timeline?.kill();
    gsap.set(
      physicalSlides.map((slide) => slide.querySelector('.project-card')),
      { scale: 1 },
    );
    const card =
      physicalSlides[physicalIndex]?.querySelector<HTMLElement>(
        '.project-card',
      );
    timeline = gsap.timeline({
      onComplete: () => {
        if (wraps) setPosition(activeIndex + 1);
      },
    });
    timeline.to(
      carouselTrack,
      {
        x: -physicalIndex * carouselViewport.clientWidth,
        duration: 0.52,
        ease: 'power2.inOut',
        overwrite: 'auto',
      },
      0,
    );
    if (card)
      timeline.fromTo(
        card,
        { scale: 0.985 },
        { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false },
        0,
      );
  }

  function goTo(index: number, direction?: -1 | 1) {
    const previousIndex = activeIndex;
    if (index === previousIndex) return;
    activeIndex = index;
    for (const [slideIndex, slide] of slides.entries())
      updateSlideAccessibility(slide, slideIndex === activeIndex);
    updatePages();

    const wrapsNext =
      direction === 1 && previousIndex === count - 1 && index === 0;
    const wrapsPrevious =
      direction === -1 && previousIndex === 0 && index === count - 1;
    const wraps = wrapsNext || wrapsPrevious;
    const physicalIndex = wrapsNext ? count + 1 : wrapsPrevious ? 0 : index + 1;
    animateTo(physicalIndex, wraps);
  }

  previous.addEventListener('click', () =>
    goTo((activeIndex - 1 + count) % count, -1),
  );
  next.addEventListener('click', () => goTo((activeIndex + 1) % count, 1));
  for (const page of pages) {
    page.addEventListener('click', () => {
      const index = Number(page.dataset.projectPage);
      if (Number.isInteger(index) && index >= 0 && index < count) goTo(index);
    });
  }

  carousel.addEventListener('keydown', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-project-slide]')) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo((activeIndex - 1 + count) % count, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo((activeIndex + 1) % count, 1);
    }
  });

  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    touchStart = { x: event.clientX, y: event.clientY };
  });
  viewport.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || !touchStart) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    suppressClickUntil = performance.now() + 450;
    if (deltaX < 0) goTo((activeIndex + 1) % count, 1);
    else goTo((activeIndex - 1 + count) % count, -1);
  });
  viewport.addEventListener('pointercancel', () => {
    touchStart = undefined;
  });
  carousel.addEventListener(
    'click',
    (event) => {
      if (performance.now() > suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  const resizeObserver = new ResizeObserver(() => {
    timeline?.kill();
    pendingPosition = undefined;
    setPosition(activeIndex + 1);
  });
  resizeObserver.observe(viewport);

  const onMotionPreferenceChange = () => {
    if (prefersReducedMotion.matches) {
      timeline?.kill();
      pendingPosition = undefined;
      setPosition(activeIndex + 1);
    }
  };
  const onPageHide = () => timeline?.kill();
  const onPageShow = () => setPosition(activeIndex + 1);
  prefersReducedMotion.addEventListener('change', onMotionPreferenceChange);
  addEventListener('pagehide', onPageHide);
  addEventListener('pageshow', onPageShow);
}
