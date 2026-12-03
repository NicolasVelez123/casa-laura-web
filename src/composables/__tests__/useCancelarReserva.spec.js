import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../services/http'
import { reservasService } from '../../services/reservasService'
import { useCancelarReserva } from '../useCancelarReserva'

vi.mock('../../services/reservasService', () => ({
  reservasService: { cancelarReserva: vi.fn() },
}))

beforeEach(() => {
  vi.resetAllMocks()
})

describe('useCancelarReserva', () => {
  it('devuelve la reserva cancelada y libera el estado', async () => {
    reservasService.cancelarReserva.mockResolvedValue({ id: 3, estado: 'cancelada' })
    const { cancelandoId, cancelar } = useCancelarReserva()

    const resultado = await cancelar(3)

    expect(resultado).toEqual({ ok: true, reserva: { id: 3, estado: 'cancelada' } })
    expect(cancelandoId.value).toBeNull()
  })

  it('devuelve el error de la API en lugar de lanzarlo', async () => {
    reservasService.cancelarReserva.mockRejectedValue(
      new ApiError(409, 'RESERVA_CANCELADA', 'La reserva ya estaba cancelada'),
    )
    const { cancelar } = useCancelarReserva()

    const resultado = await cancelar(3)

    expect(resultado.ok).toBe(false)
    expect(resultado.error.codigo).toBe('RESERVA_CANCELADA')
  })

  it('marca la reserva en curso e ignora otra cancelación simultánea', async () => {
    let resolver
    reservasService.cancelarReserva.mockImplementation(
      () =>
        new Promise((resolverPromesa) => {
          resolver = resolverPromesa
        }),
    )
    const { cancelandoId, cancelar } = useCancelarReserva()

    const primera = cancelar(3)
    expect(cancelandoId.value).toBe(3)
    const segunda = await cancelar(4)
    resolver({ id: 3, estado: 'cancelada' })
    await primera

    expect(segunda).toEqual({ ok: false, ocupado: true })
    expect(reservasService.cancelarReserva).toHaveBeenCalledTimes(1)
  })
})