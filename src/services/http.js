// Servicio HTTP centralizado: el único lugar de la SPA que llama a fetch.
// Los componentes nunca usan fetch directamente.

// En tu computador queda vacío y el proxy de Vite reenvía /api. Publicado, usa la dirección de Railway.
const BASE_URL = (import.meta.env.VITE_API_URL ?? '') + '/api'
const TIMEOUT_MS = 10000

// Error propio de la SPA. Refleja el formato de errores de la API:
// { error: { codigo, mensaje, detalles } }
export class ApiError extends Error {
  constructor(status, codigo, mensaje, detalles = []) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status // 0 si no hubo respuesta (sin red o timeout)
    this.codigo = codigo
    this.detalles = detalles
  }
}

// Una petición cancelada a propósito no es un fallo: quien llama debe ignorarla
export function fueCancelada(error) {
  return error?.name === 'AbortError'
}

async function solicitar(ruta, { metodo = 'GET', cuerpo, signal } = {}) {
  // Cortamos por tiempo y, si nos dan una señal, también por cancelación externa
  const senales = [AbortSignal.timeout(TIMEOUT_MS)]
  if (signal) senales.push(signal)

  const opciones = { method: metodo, signal: AbortSignal.any(senales) }
  if (cuerpo !== undefined) {
    opciones.headers = { 'Content-Type': 'application/json' }
    opciones.body = JSON.stringify(cuerpo)
  }

  let respuesta
  try {
    respuesta = await fetch(BASE_URL + ruta, opciones)
  } catch (error) {
    if (signal?.aborted) throw error // cancelada a propósito
    if (error?.name === 'TimeoutError') {
      throw new ApiError(0, 'TIMEOUT', 'El servidor tardó demasiado en responder')
    }
    throw new ApiError(0, 'SIN_CONEXION', 'No se pudo conectar con el servidor')
  }

  // fetch NO falla con 400, 404 o 409: hay que revisar ok nosotros
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => null)
    const detalle = datos?.error
    throw new ApiError(
      respuesta.status,
      detalle?.codigo ?? 'ERROR_HTTP',
      detalle?.mensaje ?? `La API respondió con el estado ${respuesta.status}`,
      detalle?.detalles ?? [],
    )
  }

  try {
    return await respuesta.json()
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(
      respuesta.status,
      'RESPUESTA_INVALIDA',
      'El servidor envió una respuesta no válida',
    )
  }
}

export const http = {
  get: (ruta, opciones) => solicitar(ruta, { ...opciones }),
  post: (ruta, cuerpo, opciones) => solicitar(ruta, { ...opciones, metodo: 'POST', cuerpo }),
  put: (ruta, cuerpo, opciones) => solicitar(ruta, { ...opciones, metodo: 'PUT', cuerpo }),
  delete: (ruta, opciones) => solicitar(ruta, { ...opciones, metodo: 'DELETE' }),
}