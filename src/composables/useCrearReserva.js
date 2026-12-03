import { ref } from 'vue'
import { reservasService } from '../services/reservasService'

export function useCrearReserva() {
  const enviando = ref(false)
  const error = ref(null)
  const creada = ref(null)

  // Devuelve true si la reserva se creó. Ignora un segundo envío mientras hay uno en curso.
  async function crear(datos) {
    if (enviando.value) return false
    enviando.value = true
    error.value = null
    creada.value = null
    try {
      creada.value = await reservasService.crearReserva(datos)
      return true
    } catch (e) {
      error.value = e
      return false
    } finally {
      enviando.value = false
    }
  }

  function reiniciar() {
    error.value = null
    creada.value = null
  }

  return { enviando, error, creada, crear, reiniciar }
}