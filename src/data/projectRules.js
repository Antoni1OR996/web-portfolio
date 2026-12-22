// Reglas locales sobre los repositorios de GitHub que aparecen en el Portfolio.

// Lista blanca: solo se muestran los repositorios escritos aquí, con su nombre
// exacto en GitHub. Los repositorios nuevos no aparecen por sí solos.
// Cada uno admite estos ajustes opcionales:
//   nameKey / summaryKey: claves i18n con el texto propio (ES/EN).
//   type: fuerza el tipo de proyecto por delante de topics y lenguaje.
export const authorizedRepos = {
  'creador-etiquetas-alimentarias-cliente': {
    nameKey: 'featured.foodLabels.name',
    summaryKey: 'portfolio.summaries.foodLabels',
  },
}

export const projectTypes = {
  webApp: 'web-app',
  frontend: 'frontend',
  java: 'java',
  automation: 'automation',
  other: 'other',
}

export const typeByTopic = {
  n8n: projectTypes.automation,
  ai: projectTypes.automation,
  automation: projectTypes.automation,
}

export const typeByLanguage = {
  PHP: projectTypes.webApp,
  Blade: projectTypes.webApp,
  JavaScript: projectTypes.frontend,
  HTML: projectTypes.frontend,
  CSS: projectTypes.frontend,
  Java: projectTypes.java,
}
