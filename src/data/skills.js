// Orden = orden en la página. `name` no se traduce; `labelKey` apunta a src/i18n/.
export const skillGroups = [
  {
    id: 'ai',
    titleKey: 'skills.groups.ai',
    featured: true,
    items: [
      { id: 'n8n', name: 'n8n' },
      { id: 'ai-agents', labelKey: 'skills.items.aiAgents' },
      { id: 'agent-programming', labelKey: 'skills.items.agentProgramming' },
    ],
  },
  {
    id: 'frontend',
    titleKey: 'skills.groups.frontend',
    items: [
      { id: 'javascript', name: 'JavaScript (ES6+)' },
      { id: 'html', name: 'HTML5' },
      { id: 'css', name: 'CSS3 / SASS' },
      { id: 'responsive', labelKey: 'skills.items.responsive' },
    ],
  },
  {
    id: 'backend',
    titleKey: 'skills.groups.backend',
    items: [
      { id: 'php', name: 'PHP' },
      { id: 'laravel', name: 'Laravel' },
      { id: 'java', name: 'Java' },
      { id: 'sql', name: 'SQL' },
      { id: 'mysql', name: 'MySQL / MariaDB' },
      { id: 'mvc', labelKey: 'skills.items.mvc' },
    ],
  },
  {
    id: 'devops',
    titleKey: 'skills.groups.devops',
    items: [
      { id: 'docker', name: 'Docker' },
      { id: 'docker-compose', name: 'Docker Compose' },
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub' },
      { id: 'linux', name: 'Linux / Bash' },
      { id: 'apache', name: 'Apache' },
      { id: 'nginx', name: 'Nginx' },
      { id: 'aws', labelKey: 'skills.items.awsFoundations' },
    ],
  },
  {
    id: 'learning',
    titleKey: 'skills.groups.learning',
    items: [
      { id: 'react', name: 'React' },
      { id: 'n8n', name: 'n8n' },
    ],
  },
  {
    id: 'languages',
    titleKey: 'skills.groups.languages',
    items: [
      { id: 'spanish', labelKey: 'skills.items.spanish' },
      { id: 'valencian', labelKey: 'skills.items.valencian' },
      { id: 'english', labelKey: 'skills.items.english' },
    ],
  },
]
