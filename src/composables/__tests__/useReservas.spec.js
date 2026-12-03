import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../services/http'
import { reservasService } from '../../services/reservasService'
import { useReservas } from '../useReservas'

vi.mock('../../services/reservasService', () => ({
  reservasService: { listarReservas: vi.fn() },
}))

beforeEach(() => {
  vi.resetAllMocks()
})

describe('useReservas', () => {
  it('pasa de cargando a éxito cuando llegan reservas', async () => {
    reservasService.listarReservas.mockResolvedValue([{ id: 1 }])
    const { reservas, estado, cargar } = useReservas()

    const promesa = cargar()
    expect(estado.value).toBe('cargando')
    await promesa

    expect(estado.value).toBe('exito')
    expect(reservas.value).toHaveLength(1)
  })

  it('queda en vacío cuando no hay reservas', async () => {
    reservasService.listarReservas.mockResolvedValue([])
    const { estado, cargar } = useReservas()

    await cargar()

    expect(estado.value).toBe('vacio')
  })

  it('queda en error cuando la API falla', async () => {
    reservasService.listarReservas.mockRejectedValue(
      new ApiError(500, 'ERROR_INTERNO', 'Falló el servidor'),
    )
    const { estado, error, cargar } = useReservas()

    await cargar()

    expect(estado.value).toBe('error')
    expect(error.value.message).toBe('Falló el servidor')
  })

  it('no muestra error cuando la petición fue cancelada', async () => {
    reservasService.listarReservas.mockRejectedValue(new DOMException('cancelada', 'AbortError'))
    const { estado, error, cargar } = useReservas()

    await cargar()

    expect(error.value).toBeNull()
    expect(estado.value).toBe('cargando')
  })

  it('ignora la respuesta vieja que llega después de una petición más nueva', async () => {
    let resolverPrimera
    reservasService.listarReservas
      .mockImplementationOnce(
        () =>
          new Promise((resolver) => {
            resolverPrimera = resolver
          }),
      )
      .mockResolvedValueOnce([{ id: 2 }, { id: 3 }])
    const { reservas, estado, cargar } = useReservas()

    const primera = cargar({ estado: 'activa' })
    const segunda = cargar({ estado: 'cancelada' })
    await segunda
    resolverPrimera([{ id: 1 }]) // la petición vieja responde tarde
    await primera

    expect(reservas.value.map((r) => r.id)).toEqual([2, 3])
    expect(estado.value).toBe('exito')
  })

  it('una recarga silenciosa no pasa por el estado cargando', async () => {
    reservasService.listarReservas
      .mockResolvedValueOnce([{ id: 1 }])
      .mockResolvedValueOnce([{ id: 1 }, { id: 2 }])
    const { reservas, estado, cargar } = useReservas()
    await cargar()

    const recarga = cargar({}, { silencioso: true })
    expect(estado.value).toBe('exito')
    await recarga

    expect(reservas.value).toHaveLength(2)
  })

  it('si falla una recarga silenciosa, conserva la lista que ya se mostraba', async () => {
    reservasService.listarReservas
      .mockResolvedValueOnce([{ id: 1 }])
      .mockRejectedValueOnce(new ApiError(500, 'ERROR_INTERNO', 'Falló el servidor'))
    const { reservas, estado, error, cargar } = useReservas()
    await cargar()

    await cargar({}, { silencioso: true })

    expect(estado.value).toBe('exito')
    expect(reservas.value).toHaveLength(1)
    expect(error.value).toBeNull()
  })
})