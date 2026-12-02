export const analyticsEventNames = [
  'page_view',
  'resume_view',
  'resume_download',
  'project_view',
  'blog_view',
  'email_copy',
  'github_click',
  'linkedin_click',
  'changelog_view',
] as const;

export type AnalyticsEventName = (typeof analyticsEventNames)[number];

export interface AnalyticsEventParameters {
  page_location: string;
  page_path: string;
  page_title: string;
  page_referrer: string;
  action_category?: string;
}

export interface AnalyticsPageContext {
  location: string;
  path: string;
  title: string;
  referrer: string;
}

export function isAnalyticsEventName(
  name: string | undefined,
): name is AnalyticsEventName {
  return analyticsEventNames.includes(name as AnalyticsEventName);
}

export function createAnalyticsClient(
  isEnabled: () => boolean,
  send: (
    name: AnalyticsEventName,
    parameters: AnalyticsEventParameters,
  ) => void,
  getContext: () => AnalyticsPageContext,
) {
  return {
    event(name: AnalyticsEventName, category?: string) {
      if (!isEnabled()) return;
      const context = getContext();
      send(name, {
        page_location: context.location,
        page_path: context.path,
        page_title: context.title,
        page_referrer: context.referrer,
        ...(category ? { action_category: category } : {}),
      });
    },
  };
}
