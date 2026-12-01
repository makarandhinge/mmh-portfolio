type Consent = 'granted' | 'denied';
type Tag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[] };
const root = document.querySelector<HTMLElement>('[data-analytics-id]');
const id = root?.dataset.analyticsId;
if (root && id) initialize(root, id);

function initialize(root: HTMLElement, id: string) {
  const key = 'mmh:analytics-consent';
  const browser = window as AnalyticsWindow;
  const banner = root.querySelector<HTMLElement>('.consent-banner');
  const dialog = root.querySelector<HTMLDialogElement>('dialog');
  const status = root.querySelector<HTMLElement>('[data-consent-status]');
  if (!banner || !dialog || !status) return;

  let consent = readConsent();
  let configured = false;
  let sentView = false;
  let script: HTMLScriptElement | undefined;
  let tag: Tag | undefined;
  let returnFocus: HTMLElement | undefined;
  root.hidden = false;
  for (const control of document.querySelectorAll<HTMLElement>(
    '[data-open-preferences]',
  )) {
    control.hidden = false;
  }

  function readConsent(): Consent | null {
    try {
      const value = localStorage.getItem(key);
      return value === 'granted' || value === 'denied' ? value : null;
    } catch {
      return null;
    }
  }

  // Derive the tracked URL from the static canonical rather than visitor-supplied queries or hashes.
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  const pageUrl = new URL(location.origin);
  if (canonical) pageUrl.pathname = new URL(canonical.href).pathname;
  const pagePath = pageUrl.pathname;

  function event(name: string, category?: string) {
    if (consent !== 'granted' || !configured || !tag) return;
    tag('event', name, {
      page_location: pageUrl.href,
      page_path: pagePath,
      page_title: document.title,
      page_referrer: '',
      ...(category ? { action_category: category } : {}),
    });
  }

  function sendPageView() {
    if (!configured || sentView || consent !== 'granted') return;
    sentView = true;
    event('page_view');
    const pageKind = document.body.dataset.page;
    if (pageKind === 'project') event('project_view');
    if (pageKind === 'article') event('article_view');
    if (pageKind === 'resume') event('resume_view');
  }

  function start() {
    Reflect.set(browser, 'ga-disable-' + id, false);
    if (configured || script) {
      sendPageView();
      return;
    }
    browser.dataLayer ??= [];
    tag = function () {
      // Google expects an arguments object in each dataLayer record.
      // eslint-disable-next-line prefer-rest-params
      browser.dataLayer?.push(arguments);
    };
    script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src =
      'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    script.onload = () => {
      if (consent !== 'granted' || !tag) return;
      tag('js', new Date());
      tag('config', id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageUrl.href,
        page_referrer: '',
      });
      configured = true;
      sendPageView();
    };
    script.onerror = () => {
      script?.remove();
      script = undefined;
    };
    document.head.append(script);
  }

  function stop() {
    Reflect.set(browser, 'ga-disable-' + id, true);
    if (!configured) {
      if (script) script.onload = null;
      script?.remove();
      script = undefined;
    }
    const hostname = location.hostname.split('.');
    const domains = [
      '',
      ...hostname
        .slice(0, -1)
        .map((_, index) => '; Domain=' + hostname.slice(index).join('.')),
    ];
    for (const cookie of document.cookie.split(/;\s*/)) {
      const name = cookie.split('=')[0];
      if (!name || !/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
      for (const domain of domains)
        document.cookie = name + '=; Path=/; Max-Age=0' + domain;
    }
  }

  function apply(next: Consent | null) {
    consent = next;
    if (banner) banner.hidden = consent !== null;
    if (status)
      status.textContent =
        consent === 'granted'
          ? 'Current choice: allowed.'
          : consent === 'denied'
            ? 'Current choice: declined.'
            : 'No choice saved.';
    if (consent === 'granted') start();
    else stop();
  }

  document.addEventListener('click', (click) => {
    if (!(click.target instanceof Element)) return;
    const preferences = click.target.closest<HTMLElement>(
      '[data-open-preferences]',
    );
    if (preferences) {
      returnFocus = preferences;
      dialog.showModal();
      return;
    }
    const choice =
      click.target.closest<HTMLElement>('[data-consent]')?.dataset.consent;
    if (choice === 'granted' || choice === 'denied') {
      try {
        localStorage.setItem(key, choice);
      } catch {
        /* Keep the choice for this document. */
      }
      apply(choice);
      if (dialog.open) dialog.close();
      else document.getElementById('main')?.focus({ preventScroll: true });
      return;
    }
    const element = click.target.closest<HTMLElement>(
      '[data-event], [data-external], .prose a[href]',
    );
    if (!element) return;
    const name = element.dataset.event;
    const external = element.dataset.external;
    if (name === 'resume_download' || name === 'contact_email') event(name);
    if (external === 'contact_social') event('contact_social');
    if (
      external ||
      (element instanceof HTMLAnchorElement &&
        /^https?:$/.test(element.protocol) &&
        element.origin !== location.origin)
    ) {
      event('external_link_click', external || 'article_reference');
    }
  });
  document.addEventListener('portfolio:email-copied', () =>
    event('email_copy'),
  );
  dialog.addEventListener('close', () =>
    returnFocus?.focus({ preventScroll: true }),
  );
  addEventListener('storage', (change) => {
    if (change.key === key || change.key === null) apply(readConsent());
  });
  addEventListener('pageshow', (page) => {
    if (page.persisted) apply(readConsent());
  });
  apply(consent);
}

export {};
