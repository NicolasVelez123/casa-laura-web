// Convierte un error técnico en un mensaje que el usuario pueda entender
export function mensajeParaUsuario(error) {
  if (!error) return ''
  if (typeof error.status !== 'number') return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
  if (error.codigo === 'TIMEOUT') return 'El servidor tardó demasiado en responder. Inténtalo de nuevo.'
  if (error.status === 0 || error.status >= 500) {
    return 'No se pudo conectar con el servidor de reservas. Verifica que esté encendido e inténtalo de nuevo.'
  }
  return error.message
}