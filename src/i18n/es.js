const es = {
  meta: {
    title: 'Antoni Orengo | Full-Stack Developer',
    description: 'Portfolio de Antoni Orengo, desarrollador web en formación: proyectos con PHP y Laravel, y aprendizaje de React, n8n y agentes de IA.',
  },
  a11y: {
    skipToContent: 'Saltar al contenido',
    mainNav: 'Navegación principal',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
  },
  header: {
    headline: 'Full-Stack Developer | IA & Automatización de Workflows',
  },
  avatar: {
    alt: 'Foto de perfil de Antoni Orengo',
    zoom: 'Ampliar la foto de perfil',
  },
  nav: {
    about: 'Sobre mí',
    skills: 'Habilidades',
    portfolio: 'Portfolio',
    contact: 'Contacta',
  },
  language: {
    label: 'Idioma',
    es: 'Español',
    en: 'Inglés',
  },
  theme: {
    toLight: 'Modo claro',
    toDark: 'Modo oscuro',
  },
  sections: {
    about: {
      title: 'Sobre mí',
      intro: 'Soy desarrollador web en formación: curso el último año de DAW y, además, el Grado en Ingeniería Informática.',
      background: 'Antes pasé cuatro años como técnico de laboratorio en I+D+i. Allí aprendí a trabajar con rigor, estandarizar procesos y resolver anomalías con método, y así afronto también el código.',
      current: 'Desarrollo aplicaciones web con PHP y Laravel, como una para crear y gestionar etiquetas alimentarias. Ahora estoy aprendiendo React y automatización con n8n y agentes de IA, y busco seguir creciendo en un equipo.',
    },
    skills: {
      title: 'Habilidades',
    },
    portfolio: {
      title: 'Portfolio',
    },
    contact: {
      title: 'Contacta',
    },
  },
  contact: {
    intro: '¿Tienes una oportunidad, un proyecto o una pregunta? Escríbeme.',
    required: 'Todos los campos son obligatorios.',
    fields: {
      name: 'Nombre',
      email: 'Correo electrónico',
      subject: 'Asunto',
      message: 'Mensaje',
    },
    errors: {
      name: 'El nombre debe tener entre 2 y 80 caracteres.',
      email: 'Escribe un correo válido, por ejemplo nombre@dominio.com.',
      subject: 'El asunto debe tener entre 3 y 120 caracteres.',
      message: 'El mensaje debe tener entre 10 y 2000 caracteres.',
    },
    counter: '{count} / 2000 caracteres',
    counterOverOne: '{count} / 2000 caracteres: sobra {over}',
    counterOver: '{count} / 2000 caracteres: sobran {over}',
    submit: 'Enviar mensaje',
    opening: 'Se abrirá tu aplicación de correo con el mensaje preparado.',
    copied: 'El mensaje es largo: lo he copiado, pégalo en el correo.',
    copyFailed: 'El mensaje es largo: cópialo y pégalo en el correo.',
    privacy: 'Usaré estos datos solo para responder a tu mensaje. Si quieres que los borre, escríbeme.',
    links: {
      title: 'Otras formas de contacto',
      linkedin: 'LinkedIn',
      github: 'GitHub',
    },
  },
  footer: {
    downloadCv: 'Descargar CV (PDF)',
  },
  skills: {
    groups: {
      ai: 'IA y Workflows',
      frontend: 'Frontend',
      backend: 'Backend y Datos',
      devops: 'DevOps y Cloud',
      learning: 'Aprendiendo',
      languages: 'Idiomas',
    },
    items: {
      aiAgents: 'Agentes de IA',
      agentProgramming: 'Programación asistida por agentes',
      responsive: 'Diseño responsivo',
      mvc: 'Arquitectura MVC',
      awsFoundations: 'AWS Cloud Foundations (en curso)',
      spanish: 'Español (nativo)',
      valencian: 'Valenciano (nativo)',
      english: 'Inglés (B2)',
    },
  },
  portfolio: {
    summaries: {
      foodLabels: 'Aplicación web con registro de usuarios para crear, guardar y filtrar etiquetas de alimentos, con código de barras y datos de envasado.',
    },
    noSummary: 'Sin descripción todavía.',
    lastVersion: 'Última versión',
    author: 'Autor',
    viewCode: 'Ver código en GitHub',
    filters: {
      label: 'Filtrar por tipo',
      all: 'Todos',
    },
    types: {
      'web-app': 'Aplicaciones web',
      frontend: 'Frontend',
      java: 'Java',
      automation: 'Automatización',
      other: 'Otros',
    },
    loading: 'Cargando proyectos...',
    loaded: 'Proyectos cargados',
    empty: 'Todavía no hay proyectos que mostrar.',
    error: {
      generic: 'No se han podido cargar los proyectos.',
      rateLimit: 'GitHub ha limitado temporalmente las consultas.',
      retryAt: 'Podrás reintentar a las {time}.',
      retryLater: 'Inténtalo de nuevo más tarde.',
    },
    stale: 'Mostrando datos guardados: no se han podido actualizar.',
    retry: 'Reintentar',
    retrying: 'Reintentando...',
    profileLink: 'Ver mi perfil de GitHub',
  },
  featured: {
    title: 'Proyectos destacados',
    inDevelopment: 'En desarrollo',
    viewInPortfolio: 'Ver en el Portfolio',
    foodLabels: {
      name: 'Etiquetas alimentarias',
      summary: 'Aplicación donde te registras y creas etiquetas de alimentos con descripción, código de barras, datos de envasado y otras características. Cada etiqueta se guarda en base de datos con su categoría y el usuario que la creó, y la página permite filtrarlas. El código está en GitHub para que cualquiera pueda desplegarla.',
    },
    emailAssistant: {
      name: 'Asistente de correo',
      summary: 'Un agente lee el correo, entiende el contexto, lo clasifica por importancia y tema, y redacta una respuesta. Tú decides: la apruebas para enviarla, pides que la rehaga o la guardas en borradores. Además, registra los correos en un Excel.',
    },
  },
}

export default es
