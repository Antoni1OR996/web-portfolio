// Funciones puras de la vista del Portfolio.
import { projectTypes } from '../data/projectRules.js'

export const ALL_FILTER = 'all'

// 'loading' | 'error' | 'empty' | 'list'. Mientras se reintenta se mantiene la vista anterior.
export function getPortfolioView({ projects, error }) {
  if (!projects) return error ? 'error' : 'loading'
  return projects.length === 0 ? 'empty' : 'list'
}

// Tipos presentes en los proyectos, en el orden en que se declaran.
export function getFilterTypes(projects) {
  const present = new Set((projects ?? []).map((project) => project.type))
  return Object.values(projectTypes).filter((type) => present.has(type))
}

export function resolveFilter(selected, types) {
  return types.includes(selected) ? selected : ALL_FILTER
}

export function filterProjects(projects, filter) {
  if (filter === ALL_FILTER) return projects
  return projects.filter((project) => project.type === filter)
}
