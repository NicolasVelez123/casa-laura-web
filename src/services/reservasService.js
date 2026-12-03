import { http } from './http'

// Todas las funciones aceptan { signal } como último parámetro para poder cancelarlas
export const reservasService = {
  listarHabitaciones: (opciones) => http.get('/habitaciones', opciones),

  // filtros: { habitacion: '101', estado: 'activa' }; los vacíos se ignoran
  listarReservas: (filtros = {}, opciones) => {
    const params = new URLSearchParams()
    Object.entries(filtros).forEach(([clave, valor]) => {
      if (valor) params.set(clave, valor)
    })
    const consulta = params.toString()
    return http.get(`/reservas${consulta ? `?${consulta}` : ''}`, opciones)
  },

  obtenerReserva: (id, opciones) => http.get(`/reservas/${id}`, opciones),
  crearReserva: (datos, opciones) => http.post('/reservas', datos, opciones),
  reemplazarReserva: (id, datos, opciones) => http.put(`/reservas/${id}`, datos, opciones),
  cancelarReserva: (id, opciones) => http.delete(`/reservas/${id}`, opciones),
}