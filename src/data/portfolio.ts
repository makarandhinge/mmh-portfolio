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
  location: string;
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
  name: 'Makarand Hinge',
  title: 'Backend Developer.',
  intro:
    'Building reliable systems, exploring engineering fundamentals, and questioning how things work.',
  demo: false,
  email: 'mmh2212002@gmail.com',
  socials: [{ label: 'GitHub' }, { label: 'LinkedIn' }],

  about: [
    "I'm a backend developer curious about how things work beneath the surface. I enjoy exploring technology, understanding fundamentals, and solving problems beyond the obvious.",
    "I like challenging assumptions, questioning ideas, and exploring different approaches. I believe good discussions should be driven by reasoning, not hierarchy, and I'm always open to a better perspective.",
    'I learn by building, experimenting, breaking things, and understanding why they fail. For me, engineering is about staying curious, thinking independently, and continuously learning.',
  ],

  focus: [
    'Question Assumptions',
    'Challenge Perspectives',
    'Explore Alternatives',
    'Reason Over Hierarchy',
    'Stay Open-Minded',
  ],

  contactNote:
    'Have an interesting problem, a different perspective, or want to discuss engineering? Let’s talk.',
};

export const skills = [
  {
    category: 'Programming Languages',
    technologies: ['Java', 'SQL'],
  },
  {
    category: 'Frameworks and Libraries',
    technologies: ['Spring Boot', 'Spring Security'],
  },
  { category: 'Databases', technologies: ['PostgreSQL'] },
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
    technologies: ['JUnit', 'OAuth 2.0'],
  },
  {
    category: 'Development Tools',
    technologies: ['Git', 'Maven', 'GitHub Actions'],
  },
];

export const experience: Experience[] = [
  {
    role: 'Back End Engineer',
    company: 'Meteoros Automation',
    start: 'July 2025',
    end: 'Present',
    location: 'Chennai, India',
    responsibilities: [
      'Develop and maintain scalable backend services for IoT-focused software platforms.',
      'Build and maintain RESTful APIs and backend components using Java and Spring Boot.',
      'Collaborate with embedded systems engineers to enable reliable communication between backend services and IoT devices.',
      'Work closely with frontend developers to integrate APIs and deliver end-to-end application features.',
      'Manage databases, Linux-based environments, and backend operations to ensure system reliability.',
      'Contribute to microservice-based architecture and real-time data processing workflows.',
    ],
    achievements: [
      'Contributed to the development of IoT platforms involving device management, access control, and industrial automation.',
      'Worked on integrating backend services with IoT ecosystems and third-party platforms.',
      'Gained hands-on experience in designing, developing, and maintaining production backend systems.',
    ],
    technologies: [
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'REST APIs',
      'Microservices',
      'Linux',
      'Docker',
      'IoT',
    ],
  },
  {
    role: 'Google Summer of Code Contributor',
    company: 'Apache Wayang · Apache Software Foundation',
    start: 'May 2026',
    end: 'August 2026',
    location: 'Remote',
    responsibilities: [
      'Designed and implemented a JDBC Driver for Apache Wayang from the ground up.',
      'Developed core JDBC components, including connection management, statements, result handling, and metadata support.',
      'Implemented client-server communication, connection state management, and custom TCP-based communication.',
      'Applied software design patterns, clean-code principles, and maintainable software engineering practices.',
      'Collaborated with the Apache Wayang community through code reviews, technical discussions, and iterative development.',
    ],
    achievements: [
      'Successfully completed Google Summer of Code 2026 with Apache Wayang.',
      'Implemented a complete JDBC Driver interface to enable JDBC-based interaction with Apache Wayang.',
      'Contributed to an open-source Apache Software Foundation project.',
      'Continued contributing to the Apache Wayang community beyond the GSoC program.',
    ],
    technologies: [
      'Java',
      'JDBC',
      'TCP/IP',
      'Client-Server Architecture',
      'Software Design Patterns',
      'Open Source',
    ],
  },
  {
    role: 'Back End Engineer Intern',
    company: 'Meteoros Automation',
    start: 'December 2024',
    end: 'June 2025',
    location: 'Chennai, India',
    responsibilities: [
      'Contributed to the development and maintenance of backend systems in an IoT-focused software environment.',
      'Collaborated with embedded systems engineers to enable seamless backend-device communication.',
      'Worked with frontend developers to integrate APIs and deliver application features.',
      'Gained practical experience in real-time data handling, database management, and microservice-based architecture.',
    ],
    achievements: [
      'Built practical experience in backend development and production software workflows.',
      'Developed an understanding of IoT integrations, backend operations, and Linux environments.',
    ],
    technologies: [
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'REST APIs',
      'Linux',
      'Docker',
    ],
  },
];

export const education: Education[] = [
  {
    institution:
      'Sharad Institute of Technology College of Engineering, Ichalkaranji',
    qualification: 'Bachelor of Technology (B.Tech)',
    field: 'Computer Science and Engineering',
    location: 'Ichalkaranji, Maharashtra, India',
    start: '2021',
    end: '2025',
    description:
      'Graduated in Computer Science and Engineering, developing a strong foundation in software development, data structures, algorithms, database management, and computer systems.',
  },
  {
    institution: 'Shraddha Junior College, Kagal',
    qualification: 'Higher Secondary Certificate (HSC)',
    field: 'Science',
    location: 'Kagal, Maharashtra, India',
    start: '2019',
    end: '2021',
    description:
      'Completed higher secondary education with a focus on Science, including mathematics, physics, and chemistry.',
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
