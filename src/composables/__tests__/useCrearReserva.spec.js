import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../services/http'
import { reservasService } from '../../services/reservasService'
import { useCrearReserva } from '../useCrearReserva'

vi.mock('../../services/reservasService', () => ({
  reservasService: { crearReserva: vi.fn() },
}))

const datos = {
  habitacion: '101',
  huesped: 'María Pérez',
  fecha_entrada: '2026-11-10',
  fecha_salida: '2026-11-13',
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('useCrearReserva', () => {
  it('guarda la reserva creada y termina de enviar', async () => {
    reservasService.crearReserva.mockResolvedValue({ id: 1, ...datos })
    const { enviando, creada, error, crear } = useCrearReserva()

    const promesa = crear(datos)
    expect(enviando.value).toBe(true)
    await expect(promesa).resolves.toBe(true)

    expect(enviando.value).toBe(false)
    expect(creada.value.id).toBe(1)
    expect(error.value).toBeNull()
  })

  it('guarda el error de la API cuando hay conflicto', async () => {
    reservasService.crearReserva.mockRejectedValue(
      new ApiError(409, 'CONFLICTO_RESERVA', 'La habitación 101 ya está reservada'),
    )
    const { creada, error, crear } = useCrearReserva()

    await expect(crear(datos)).resolves.toBe(false)

    expect(error.value.codigo).toBe('CONFLICTO_RESERVA')
    expect(creada.value).toBeNull()
  })

  it('ignora un segundo envío mientras el primero sigue en curso', async () => {
    let resolver
    reservasService.crearReserva.mockImplementation(
      () =>
        new Promise((resolverPromesa) => {
          resolver = resolverPromesa
        }),
    )
    const { crear } = useCrearReserva()

    const primero = crear(datos)
    const segundo = await crear(datos)
    resolver({ id: 1, ...datos })
    await primero

    expect(segundo).toBe(false)
    expect(reservasService.crearReserva).toHaveBeenCalledTimes(1)
  })
})