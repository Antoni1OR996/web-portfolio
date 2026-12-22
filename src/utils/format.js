// Formato de fechas y horas según el locale activo.
export function formatDate(isoDate, locale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(isoDate))
}

// Hora a la que se puede reintentar, o null si no se conoce o ya ha pasado.
// Se redondea hacia arriba al minuto para no anunciar una hora anterior a la real.
export function formatRetryTime(isoDate, locale, now = Date.now()) {
  const time = Date.parse(isoDate ?? '')
  if (!(time > now)) return null
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(Math.ceil(time / 60_000) * 60_000)
}
