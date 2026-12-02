type ChangelogEntry = {
  date: string;
  changes: string[];
};

export const changelog: ChangelogEntry[] = [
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
