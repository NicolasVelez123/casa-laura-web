import { getCurrentScope, onScopeDispose, ref } from 'vue'
import { fueCancelada } from '../services/http'
import { reservasService } from '../services/reservasService'

// Estados: 'cargando' | 'exito' | 'vacio' | 'error'
export function useHabitaciones() {
  const habitaciones = ref([])
  const estado = ref('cargando')
  const error = ref(null)
  let controlador = null

  async function cargar() {
    controlador?.abort()
    const actual = new AbortController()
    controlador = actual

    estado.value = 'cargando'
    error.value = null

    try {
      const datos = await reservasService.listarHabitaciones({ signal: actual.signal })
      if (actual !== controlador) return
      habitaciones.value = datos
      estado.value = datos.length === 0 ? 'vacio' : 'exito'
    } catch (e) {
      if (actual !== controlador || fueCancelada(e)) return
      error.value = e
      estado.value = 'error'
    }
  }

  if (getCurrentScope()) {
    onScopeDispose(() => controlador?.abort())
  }

  return { habitaciones, estado, error, cargar }
}