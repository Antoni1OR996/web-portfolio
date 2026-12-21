// Acceso seguro a localStorage (puede fallar en modo privado o con almacenamiento bloqueado).
export function readStorage(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Sin persistencia disponible: se ignora.
  }
}
