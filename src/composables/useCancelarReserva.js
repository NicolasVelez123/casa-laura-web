import { ref } from 'vue'
import { reservasService } from '../services/reservasService'

export function useCancelarReserva() {
  const cancelandoId = ref(null)

  // No lanza errores: devuelve { ok, reserva } o { ok: false, error } o { ok: false, ocupado: true }
  async function cancelar(id) {
    if (cancelandoId.value !== null) return { ok: false, ocupado: true }
    cancelandoId.value = id
    try {
      const reserva = await reservasService.cancelarReserva(id)
      return { ok: true, reserva }
    } catch (error) {
      return { ok: false, error }
    } finally {
      cancelandoId.value = null
    }
  }

  return { cancelandoId, cancelar }
}