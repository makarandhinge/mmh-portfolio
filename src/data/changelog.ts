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
