const menu = document.querySelector<HTMLDetailsElement>('[data-mobile]');
const menuToggle = menu?.querySelector('summary');

function closeMenu(returnFocus = false) {
  if (!menu?.open) return;
  menu.open = false;
  if (returnFocus) menuToggle?.focus();
}

function focusHash(hash: string) {
  if (!hash || hash === '#') return;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  const focusTarget =
    id === 'main'
      ? target
      : (target?.querySelector<HTMLElement>('h1, h2') ?? target);
  if (!focusTarget) return;
  if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1;
  focusTarget.focus({ preventScroll: true });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu?.open) closeMenu(true);
});
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  if (
    anchor &&
    anchor.origin === location.origin &&
    anchor.pathname === location.pathname &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    if (anchor.hash) {
      closeMenu();
      if (anchor.hash === location.hash)
        requestAnimationFrame(() => focusHash(anchor.hash));
      return;
    }
    const home = document.getElementById('home');
    if (anchor.dataset.section === 'home' && home) {
      event.preventDefault();
      closeMenu();
      if (location.href !== anchor.href)
        history.pushState(null, '', anchor.href);
      home.scrollIntoView();
      focusHash('#home');
      return;
    }
  }
  if (!event.target.closest('[data-mobile]')) closeMenu();
});
window.addEventListener('hashchange', () => focusHash(location.hash));
window.addEventListener('pageshow', () => {
  closeMenu();
  if (location.hash) focusHash(location.hash);
});
matchMedia('(max-width: 850px)').addEventListener('change', () => closeMenu());

const copyEmail =
  document.querySelector<HTMLButtonElement>('[data-copy-email]');
if (copyEmail) {
  copyEmail.addEventListener('click', async () => {
    const status = document.querySelector('[data-email-status]');
    if (!status) return;
    try {
      await navigator.clipboard.writeText(copyEmail.dataset.copyEmail ?? '');
      status.textContent = 'Email address copied.';
      document.dispatchEvent(new CustomEvent('portfolio:email-copied'));
    } catch {
      status.textContent =
        'Could not copy. Select the email address to copy it manually.';
      copyEmail.disabled = false;
    }
  });
}

const print = document.querySelector<HTMLButtonElement>('[data-print]');
if (print) {
  print.hidden = false;
  print.addEventListener('click', () => window.print());
}

const prose = document.querySelector('[data-prose]');
if (prose) {
  for (const heading of prose.querySelectorAll<HTMLElement>(
    'h2[id],h3[id],h4[id],h5[id],h6[id]',
  )) {
    const anchor = document.createElement('a');
    anchor.className = 'heading-anchor';
    anchor.href = '#' + heading.id;
    anchor.setAttribute('aria-label', 'Link to ' + heading.textContent?.trim());
    anchor.textContent = '#';
    heading.append(anchor);
  }

  for (const [index, pre] of Array.from(
    prose.querySelectorAll('pre'),
  ).entries()) {
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    const tools = document.createElement('div');
    tools.className = 'code-tools';
    const button = document.createElement('button');
    button.className = 'button';
    button.type = 'button';
    button.textContent = 'Copy code';
    button.setAttribute('aria-label', 'Copy code block ' + (index + 1));
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    pre.tabIndex = 0;
    pre.setAttribute('aria-label', 'Code block ' + (index + 1));
    pre.before(wrapper);
    tools.append(status, button);
    wrapper.append(tools, pre);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent ?? '');
        status.textContent = 'Code copied.';
      } catch {
        status.textContent = 'Could not copy code.';
      }
    });
  }

  for (const table of prose.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute(
      'aria-label',
      table.caption?.textContent || 'Article table',
    );
    table.before(wrapper);
    wrapper.append(table);
  }
}

if (document.querySelector('[data-analytics-id]')) void import('./analytics');

export {};
