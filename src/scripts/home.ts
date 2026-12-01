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
