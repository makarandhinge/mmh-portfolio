type Experience = {
  role: string;
  company: string;
  start: string;
  end?: string;
  location?: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
};
type Education = {
  institution: string;
  qualification: string;
  field: string;
  start: string;
  end: string;
  description?: string;
  achievements?: string[];
};
type Certification = {
  name: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId?: string;
  verification?: string;
  badge?: string;
};

export const profile: {
  greeting: string;
  name: string;
  title: string;
  intro: string;
  demo: boolean;
  email: string;
  socials: { label: string; url?: string }[];
  about: string[];
  focus: string[];
  contactNote: string;
} = {
  greeting: 'Hello, World.',
  name: '[Your Name]',
  title: 'Backend Developer.',
  intro:
    'Building reliable, secure, and scalable systems that power modern applications.',
  demo: true,
  email: 'hello@example.com',
  socials: [{ label: 'GitHub' }, { label: 'LinkedIn' }],
  about: [
    'I’m a backend developer interested in the systems behind good software. I enjoy designing APIs, modeling data, and tracing how a request moves through an application.',
    'I value clear contracts, predictable failure modes, and tests that explain how a system should behave. The projects here explore those ideas through small, concrete examples.',
  ],
  focus: ['API design', 'Data modeling', 'Distributed systems', 'Reliability'],
  contactNote:
    'Have a project in mind or want to talk about backend engineering? Send me a note.',
};

export const skills = [
  {
    category: 'Programming Languages',
    technologies: ['Java', 'SQL', 'TypeScript'],
  },
  {
    category: 'Frameworks and Libraries',
    technologies: ['Spring Boot', 'Spring Security'],
  },
  { category: 'Databases', technologies: ['PostgreSQL', 'Redis'] },
  {
    category: 'APIs and Integrations',
    technologies: ['REST APIs', 'MQTT', 'OpenAPI'],
  },
  {
    category: 'Cloud and Infrastructure',
    technologies: ['Docker', 'Nginx', 'Azure'],
  },
  {
    category: 'Security and Testing',
    technologies: ['JUnit', 'Testcontainers', 'OAuth 2.0'],
  },
  {
    category: 'Development Tools',
    technologies: ['Git', 'Maven', 'GitHub Actions'],
  },
];

export const experience: Experience[] = [
  {
    role: '[Most Recent Job Title]',
    company: '[Company Name]',
    start: '[Start date]',
    end: '[End date or Present]',
    location: '[Location]',
    responsibilities: [
      'Sample responsibility: Maintain service endpoints and document API contracts.',
    ],
    achievements: [
      'Sample achievement: Add integration coverage for a critical request flow.',
    ],
    technologies: ['Java', 'Spring Boot', 'PostgreSQL'],
  },
  {
    role: '[Earlier Job Title]',
    company: '[Previous Company]',
    start: '[Start date]',
    end: '[End date]',
    responsibilities: [
      'Sample responsibility: Review data access patterns and maintain database migrations.',
    ],
    achievements: [
      'Sample achievement: Document a repeatable local setup for service development.',
    ],
    technologies: ['SQL', 'Docker', 'Git'],
  },
];

export const education: Education[] = [
  {
    institution: '[Institution Name]',
    qualification: '[Qualification]',
    field: '[Field of Study]',
    start: '[Start date]',
    end: '[End date]',
    description:
      'Sample entry for a degree, diploma, or other academic program.',
  },
];

export const certifications: Certification[] = [
  {
    name: '[Certification Name]',
    issuer: '[Issuing Organization]',
    issued: '[Issue date]',
  },
  {
    name: '[Second Certification]',
    issuer: '[Issuing Organization]',
    issued: '[Issue date]',
  },
];
