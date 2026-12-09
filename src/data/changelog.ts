type ChangelogEntry = {
  date: string;
  changes: string[];
};

export const changelog: ChangelogEntry[] = [
  {
    date: '2026-12-09',
    changes: [
      'Moved Resume out of the navigation pill into an accessible fixed document icon with a larger rounded SVG and visible lavender accents.',
      'Kept the main navigation independently centered and verified spacing across responsive viewport widths.',
    ],
  },
  {
    date: '2026-12-07',
    changes: [
      'Changed homepage certification entry dividers to Electric Lavender.',
      'Added Google Summer of Code 2026 certification information.',
    ],
  },
  {
    date: '2026-12-03',
    changes: [
      'Added a reusable project skeleton template and documented project fields, visibility, images, and publishing workflows.',
      'Replaced the homepage project grid with a responsive featured-project carousel with manual controls, swipe navigation, and pagination.',
      'Added a repository action that reads each featured project’s configured repository URL.',
      'Removed the unused draft fixture and Telemetry Bridge demonstration project, and expanded education location details.',
    ],
  },
  {
    date: '2026-12-02',
    changes: [
      'Updated the Resume button label and styling.',
      'Added the Changelog page and shortcut.',
      'Replaced demonstration blog posts with articles fetched from the Medium RSS feed.',
      'Added publication dates, categories, reading-time estimates, and a cached static article feed endpoint.',
      'Redesigned homepage and blog listings as numbered editorial rows with circular arrow links.',
      'Limited the homepage to the three newest articles and moved the All Articles link beside its section heading.',
      'Kept separators between article rows and removed the trailing divider after the final row.',
      'Redesigned homepage education entries with consistent lavender accents, qualification details, and locations.',
      'Removed the standalone Resume section and hero action buttons; Resume remains available from the floating navigation.',
      'Updated the profile introduction and About content to emphasize curiosity, engineering fundamentals, and independent reasoning.',
      'Refined the Contact section with centered social links and a fully detached liquid email-copy success animation.',
      'Highlighted the Engineering Interests heading in lavender.',
      'Fixed the Skills-active scrollbar color using the root scrolling element, native scrollbar styling, and an older WebKit fallback.',
      'Enabled production-only Google Analytics 4 with consent controls, privacy updates, and custom portfolio events.',
    ],
  },
  {
    date: '2026-12-01',
    changes: [
      'Created the static backend developer portfolio, including project case studies, technical articles, resume, privacy page, SEO, and analytics.',
      'Added floating navigation with a sliding active-section indicator.',
      'Added the multilingual handwritten welcome introduction.',
    ],
  },
];
