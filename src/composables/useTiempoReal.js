import { getCurrentScope, onScopeDispose, ref } from 'vue'
import { io } from 'socket.io-client'

const EVENTOS = ['reserva:creada', 'reserva:modificada', 'reserva:cancelada']
const ESPERA_MS = 200

// Escucha los eventos de la API y avisa (alCambiar) cuando hay que refrescar datos.
// crearSocket se puede reemplazar en las pruebas por un socket falso.
export function useTiempoReal(alCambiar, { crearSocket = () => io(import.meta.env.VITE_API_URL || undefined), espera = ESPERA_MS } = {}) {
  const conectado = ref(false)
  const socket = crearSocket()
  let temporizador = null
  let conectoAntes = false

  // Varios eventos seguidos se juntan en una sola recarga
  function programarRecarga() {
    clearTimeout(temporizador)
    temporizador = setTimeout(alCambiar, espera)
  }

  function alConectar() {
    conectado.value = true
    // Al reconectar pudieron perderse eventos: se vuelve a pedir la lista
    if (conectoAntes) programarRecarga()
    conectoAntes = true
  }

  function alDesconectar() {
    conectado.value = false
  }

  socket.on('connect', alConectar)
  socket.on('disconnect', alDesconectar)
  EVENTOS.forEach((nombre) => socket.on(nombre, programarRecarga))

  function cerrar() {
    clearTimeout(temporizador)
    socket.off('connect', alConectar)
    socket.off('disconnect', alDesconectar)
    EVENTOS.forEach((nombre) => socket.off(nombre, programarRecarga))
    socket.disconnect()
  }

  // Al salir de la pantalla se cierra la conexión
  if (getCurrentScope()) {
    onScopeDispose(cerrar)
  }

  return { conectado, cerrar }
}