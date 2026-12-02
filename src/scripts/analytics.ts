import {
  createAnalyticsClient,
  isAnalyticsEventName,
  type AnalyticsEventName,
} from '../lib/analytics';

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
  const consentBanner = banner;
  const consentDialog = dialog;
  const consentStatus = status;

  let consent = readConsent();
  let configured = false;
  let sentView = false;
  let script: HTMLScriptElement | undefined;
  let tag: Tag | undefined;
  let returnFocus: HTMLElement | undefined;
  root.hidden = false;

  const client = createAnalyticsClient(
    () => consent === 'granted' && configured && Boolean(tag),
    (name, parameters) => tag?.('event', name, parameters),
    pageContext,
  );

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

  function pageContext() {
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    const pageUrl = canonical
      ? new URL(canonical.href)
      : new URL(location.pathname, location.origin);
    let referrer = '';
    if (document.referrer) {
      try {
        const source = new URL(document.referrer);
        // Retain the source origin for attribution while dropping query strings
        // and fragments that could contain personal or sensitive information.
        referrer =
          source.origin === pageUrl.origin
            ? new URL(source.pathname, source.origin).href
            : source.origin;
      } catch {
        referrer = '';
      }
    }
    return {
      location: pageUrl.href,
      path: pageUrl.pathname,
      title: document.title,
      referrer,
    };
  }

  function event(name: AnalyticsEventName) {
    client.event(name);
  }

  function sendPageView() {
    if (!configured || sentView || consent !== 'granted') return;
    sentView = true;
    event('page_view');
    switch (document.body.dataset.page) {
      case 'project':
        event('project_view');
        break;
      case 'article':
      case 'blog':
        event('blog_view');
        break;
      case 'resume':
        event('resume_view');
        break;
      case 'changelog':
        event('changelog_view');
        break;
    }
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
      const context = pageContext();
      tag('js', new Date());
      tag('config', id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: context.location,
        page_referrer: context.referrer,
      });
      configured = true;
      sendPageView();
    };
    script.onerror = () => {
      script?.remove();
      script = undefined;
      tag = undefined;
    };
    document.head.append(script);
  }

  function stop() {
    Reflect.set(browser, 'ga-disable-' + id, true);
    if (!configured) {
      if (script) script.onload = null;
      script?.remove();
      script = undefined;
      tag = undefined;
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
    consentBanner.hidden = consent !== null;
    consentStatus.textContent =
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
      consentDialog.showModal();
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
      if (consentDialog.open) consentDialog.close();
      else document.getElementById('main')?.focus({ preventScroll: true });
      return;
    }
    const name =
      click.target.closest<HTMLElement>('[data-event]')?.dataset.event;
    if (isAnalyticsEventName(name) && name !== 'email_copy') event(name);
  });
  document.addEventListener('portfolio:email-copied', () =>
    event('email_copy'),
  );
  consentDialog.addEventListener('close', () =>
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
