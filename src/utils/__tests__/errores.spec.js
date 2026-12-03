import { describe, expect, it } from 'vitest'
import { ApiError } from '../../services/http'
import { mensajeParaUsuario } from '../errores'

describe('mensajeParaUsuario', () => {
  it('explica un problema de conexión sin detalles técnicos', () => {
    const error = new ApiError(0, 'SIN_CONEXION', 'Failed to fetch')
    expect(mensajeParaUsuario(error)).toContain('No se pudo conectar')
  })

  it('explica un tiempo de espera agotado', () => {
    const error = new ApiError(0, 'TIMEOUT', 'timeout')
    expect(mensajeParaUsuario(error)).toContain('tardó demasiado')
  })

  it('conserva el mensaje de la API en errores del cliente, como un conflicto', () => {
    const mensaje = 'La habitación 101 ya está reservada en esas fechas'
    const error = new ApiError(409, 'CONFLICTO_RESERVA', mensaje)
    expect(mensajeParaUsuario(error)).toBe(mensaje)
  })

  it('usa un mensaje genérico ante un error que no viene de la API', () => {
    expect(mensajeParaUsuario(new TypeError('x is undefined'))).toBe(
      'Ocurrió un error inesperado. Inténtalo de nuevo.',
    )
  })
})