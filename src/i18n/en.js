const en = {
  meta: {
    title: 'Antoni Orengo | Portfolio',
  },
  a11y: {
    skipToContent: 'Skip to content',
    mainNav: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  header: {
    headline: 'Full-Stack Developer | AI & Workflow Automation',
  },
  avatar: {
    alt: 'Profile photo of Antoni Orengo',
  },
  nav: {
    about: 'About me',
    skills: 'Skills',
    portfolio: 'Portfolio',
    contact: 'Contact',
  },
  language: {
    label: 'Language',
    es: 'Spanish',
    en: 'English',
  },
  theme: {
    toLight: 'Light mode',
    toDark: 'Dark mode',
  },
  sections: {
    about: {
      title: 'About me',
      intro: "I'm a web developer in training, in the final year of a Higher Vocational Training Diploma in Web Application Development and also studying for a degree in Computer Engineering.",
      background: "Before this, I spent four years as a laboratory technician in R&D. There I learned to work rigorously, standardise processes and troubleshoot methodically, and that's how I approach code too.",
      current: "I build web applications with PHP and Laravel, such as one for creating and managing food labels. I'm now learning React and automation with n8n and AI agents, and I'm looking to keep growing as part of a team.",
    },
    skills: {
      title: 'Skills',
    },
    portfolio: {
      title: 'Portfolio',
    },
    contact: {
      title: 'Contact',
      placeholder: 'Contact section content coming soon.',
    },
  },
  skills: {
    groups: {
      ai: 'AI & Workflows',
      frontend: 'Frontend',
      backend: 'Backend & Data',
      devops: 'DevOps & Cloud',
      learning: 'Currently learning',
      languages: 'Languages',
    },
    items: {
      aiAgents: 'AI agents',
      agentProgramming: 'Agent-assisted programming',
      responsive: 'Responsive design',
      mvc: 'MVC architecture',
      awsFoundations: 'AWS Cloud Foundations (in progress)',
      spanish: 'Spanish (native)',
      valencian: 'Valencian (native)',
      english: 'English (B2)',
    },
  },
  portfolio: {
    summaries: {
      foodLabels: 'A web app with user sign-up for creating, saving and filtering food labels, including barcode and packaging details.',
    },
    noSummary: 'No description yet.',
    lastVersion: 'Latest version',
    author: 'Author',
    viewCode: 'View code on GitHub',
    filters: {
      label: 'Filter by type',
      all: 'All',
    },
    types: {
      'web-app': 'Web apps',
      frontend: 'Frontend',
      java: 'Java',
      automation: 'Automation',
      other: 'Other',
    },
    loading: 'Loading projects...',
    loaded: 'Projects loaded',
    empty: 'There are no projects to show yet.',
    error: {
      generic: 'Projects could not be loaded.',
      rateLimit: 'GitHub has temporarily limited requests.',
      retryAt: 'You can retry at {time}.',
      retryLater: 'Please try again later.',
    },
    stale: 'Showing saved data: it could not be updated.',
    retry: 'Retry',
    retrying: 'Retrying...',
    profileLink: 'View my GitHub profile',
  },
  featured: {
    title: 'Featured projects',
    inDevelopment: 'In development',
    viewInPortfolio: 'View in Portfolio',
    foodLabels: {
      name: 'Food labels',
      summary: 'A web app where you sign up and create food labels with a description, barcode, packaging details and other features. Each label is stored in a database with its category and author, and can be filtered on the page. The code is on GitHub and anyone can deploy it.',
    },
    emailAssistant: {
      name: 'Email assistant',
      summary: 'An agent reads incoming email, understands the context, classifies it by importance and topic, and drafts a reply. You decide whether to send it, have it rewritten or save it as a draft. Emails are also logged to a spreadsheet.',
    },
  },
}

export default en
