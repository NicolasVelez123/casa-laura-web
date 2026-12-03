// Funciones puras para trabajar con las fechas AAAA-MM-DD de la API.
// Se usa UTC para que la zona horaria del navegador no cambie el día.
const formato = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'UTC' })

function aFecha(texto) {
  return new Date(`${texto}T00:00:00Z`)
}

export function formatearFecha(texto) {
  return formato.format(aFecha(texto))
}

export function contarNoches(entrada, salida) {
  return Math.round((aFecha(salida) - aFecha(entrada)) / 86400000)
}