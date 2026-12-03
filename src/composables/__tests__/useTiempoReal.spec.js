import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useTiempoReal } from '../useTiempoReal'

// Socket falso: guarda los oyentes y permite "emitir" eventos a mano
function crearSocketFalso() {
  const oyentes = {}
  return {
    on: vi.fn((nombre, fn) => {
      ;(oyentes[nombre] ??= []).push(fn)
    }),
    off: vi.fn((nombre, fn) => {
      oyentes[nombre] = (oyentes[nombre] ?? []).filter((f) => f !== fn)
    }),
    disconnect: vi.fn(),
    emitir: (nombre, ...args) => (oyentes[nombre] ?? []).forEach((fn) => fn(...args)),
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useTiempoReal', () => {
  it('marca conectado y desconectado según el socket', () => {
    const socket = crearSocketFalso()
    const { conectado } = useTiempoReal(vi.fn(), { crearSocket: () => socket })

    expect(conectado.value).toBe(false)
    socket.emitir('connect')
    expect(conectado.value).toBe(true)
    socket.emitir('disconnect')
    expect(conectado.value).toBe(false)
  })

  it('avisa para refrescar cuando llega un evento de reserva', () => {
    const socket = crearSocketFalso()
    const alCambiar = vi.fn()
    useTiempoReal(alCambiar, { crearSocket: () => socket, espera: 200 })

    socket.emitir('reserva:creada', { id: 1 })
    vi.advanceTimersByTime(200)

    expect(alCambiar).toHaveBeenCalledTimes(1)
  })

  it('junta varios eventos seguidos en una sola recarga', () => {
    const socket = crearSocketFalso()
    const alCambiar = vi.fn()
    useTiempoReal(alCambiar, { crearSocket: () => socket, espera: 200 })

    socket.emitir('reserva:creada', { id: 1 })
    socket.emitir('reserva:modificada', { id: 1 })
    socket.emitir('reserva:cancelada', { id: 2 })
    vi.advanceTimersByTime(200)

    expect(alCambiar).toHaveBeenCalledTimes(1)
  })

  it('refresca al reconectar, pero no en la primera conexión', () => {
    const socket = crearSocketFalso()
    const alCambiar = vi.fn()
    useTiempoReal(alCambiar, { crearSocket: () => socket, espera: 200 })

    socket.emitir('connect')
    vi.advanceTimersByTime(200)
    expect(alCambiar).not.toHaveBeenCalled()

    socket.emitir('disconnect')
    socket.emitir('connect')
    vi.advanceTimersByTime(200)
    expect(alCambiar).toHaveBeenCalledTimes(1)
  })

  it('cierra la conexión y cancela recargas pendientes al terminar', () => {
    const socket = crearSocketFalso()
    const alCambiar = vi.fn()
    const alcance = effectScope()
    alcance.run(() => useTiempoReal(alCambiar, { crearSocket: () => socket, espera: 200 }))

    socket.emitir('reserva:creada', { id: 1 })
    alcance.stop()
    vi.advanceTimersByTime(200)

    expect(socket.disconnect).toHaveBeenCalledTimes(1)
    expect(alCambiar).not.toHaveBeenCalled()
  })
})