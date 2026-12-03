import { getCurrentScope, onScopeDispose, ref } from 'vue'
import { fueCancelada } from '../services/http'
import { reservasService } from '../services/reservasService'

// Estados de la lista: 'cargando' | 'exito' | 'vacio' | 'error'
export function useReservas() {
  const reservas = ref([])
  const estado = ref('cargando')
  const error = ref(null)
  let controlador = null

  // silencioso: refresco en segundo plano. No muestra "cargando" y,
  // si falla, conserva la lista que ya se estaba mostrando.
  async function cargar(filtros = {}, { silencioso = false } = {}) {
    // Una petición nueva cancela la anterior que siga en vuelo
    controlador?.abort()
    const actual = new AbortController()
    controlador = actual

    if (!silencioso) {
      estado.value = 'cargando'
      error.value = null
    }

    try {
      const datos = await reservasService.listarReservas(filtros, { signal: actual.signal })
      if (actual !== controlador) return // llegó tarde: ya hay una petición más nueva
      reservas.value = datos
      error.value = null
      estado.value = datos.length === 0 ? 'vacio' : 'exito'
    } catch (e) {
      if (actual !== controlador || fueCancelada(e)) return // cancelada a propósito: no es un fallo
      if (silencioso) return
      error.value = e
      estado.value = 'error'
    }
  }

  // Al salir de la pantalla se cancela lo que haya quedado pendiente
  if (getCurrentScope()) {
    onScopeDispose(() => controlador?.abort())
  }

  return { reservas, estado, error, cargar }
}