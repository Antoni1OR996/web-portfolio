// Acceso seguro a localStorage y sessionStorage (pueden fallar en modo privado o bloqueados).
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

export function readSessionStorage(key) {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeSessionStorage(key, value) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {
    // Almacenamiento bloqueado o lleno: se sigue sin caché.
  }
}
