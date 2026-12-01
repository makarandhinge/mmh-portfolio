const sections = Array.from(
  document.querySelectorAll<HTMLElement>('main section[id]'),
);
const links = document.querySelectorAll<HTMLAnchorElement>('[data-section]');
let frame = 0;

function updateSection() {
  frame = 0;
  let active = 'home';
  const marker = Math.min(230, innerHeight * 0.32);
  for (const section of sections) {
    if (section.getBoundingClientRect().top > marker) break;
    const mapped =
      section.id === 'education' || section.id === 'certifications'
        ? 'blog'
        : section.id === 'resume'
          ? 'resume'
          : section.id;
    active = mapped;
  }
  if (
    scrollY > 0 &&
    Math.ceil(scrollY + innerHeight) >=
      document.documentElement.scrollHeight - 2
  )
    active = 'contact';
  for (const link of links) {
    if (link.dataset.section === active)
      link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('[data-resume-nav]')) {
    if (active === 'resume') link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateSection);
}
addEventListener('scroll', scheduleUpdate, { passive: true });
addEventListener('resize', scheduleUpdate, { passive: true });
addEventListener('pageshow', scheduleUpdate);
updateSection();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches) {
  if (!location.hash && scrollY < 10) {
    let seen = true;
    try {
      seen = sessionStorage.getItem('mmh:intro') === 'seen';
    } catch {
      /* Default to a direct reveal without storage. */
    }
    if (!seen)
      void import('./intro')
        .then(({ playIntro }) => playIntro())
        .catch(() => {});
  }
  if (
    matchMedia('(min-width: 741px) and (hover: hover) and (pointer: fine)')
      .matches
  ) {
    const observer = new IntersectionObserver(
      () => {
        observer.disconnect();
        if (!reduced.matches) void import('./scroll-motion').catch(() => {});
      },
      { rootMargin: '0px 0px 70% 0px' },
    );
    const firstSection = document.getElementById('about');
    if (firstSection) observer.observe(firstSection);
  }
}
