import { useCallback, useEffect, useState } from 'react'
import { fetchProjects } from '../services/github.js'

const initialState = { projects: null, source: null, error: null, isLoading: true }

// `projects` es null hasta que hay datos. Un reintento conserva lo que ya se ve.
export function useProjects() {
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    // La señal se comprueba aquí porque la respuesta de caché no la mira.
    fetchProjects({ signal }).then(
      ({ projects, source, error = null }) => {
        if (!signal.aborted) setState({ projects, source, error, isLoading: false })
      },
      (error) => {
        if (!signal.aborted) setState((current) => ({ ...current, error, isLoading: false }))
      },
    )

    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState((current) => ({ ...current, isLoading: true }))
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}
