// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, fueCancelada, http } from '../http'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('servicio HTTP', () => {
  it('devuelve el JSON cuando la respuesta es correcta', async () => {
    const fetchFalso = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify([{ numero: '101' }]), { status: 200 }))
    vi.stubGlobal('fetch', fetchFalso)

    await expect(http.get('/habitaciones')).resolves.toEqual([{ numero: '101' }])
    expect(fetchFalso).toHaveBeenCalledWith('/api/habitaciones', expect.any(Object))
  })

  it('convierte un error de la API en un ApiError con su código y detalles', async () => {
    const cuerpo = {
      error: {
        codigo: 'CONFLICTO_RESERVA',
        mensaje: 'La habitación 101 ya está reservada en esas fechas',
        detalles: ['Reserva en conflicto: id 1'],
      },
    }
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(cuerpo), { status: 409 })),
    )

    const error = await http.post('/reservas', {}).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(409)
    expect(error.codigo).toBe('CONFLICTO_RESERVA')
    expect(error.detalles).toEqual(['Reserva en conflicto: id 1'])
  })

  it('usa un error genérico si la respuesta de error no es JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html>Error</html>', { status: 500 })),
    )

    const error = await http.get('/reservas').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(500)
    expect(error.codigo).toBe('ERROR_HTTP')
  })

  it('informa SIN_CONEXION cuando no hay red', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const error = await http.get('/reservas').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.codigo).toBe('SIN_CONEXION')
    expect(error.status).toBe(0)
  })

  it('deja pasar la cancelación sin convertirla en ApiError', async () => {
    // fetch simulado que nunca responde, solo reacciona a la cancelación
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (url, opciones) =>
          new Promise((resolver, rechazar) => {
            opciones.signal.addEventListener('abort', () => rechazar(opciones.signal.reason))
          }),
      ),
    )
    const controlador = new AbortController()

    const promesa = http.get('/reservas', { signal: controlador.signal })
    controlador.abort()
    const error = await promesa.catch((e) => e)

    expect(fueCancelada(error)).toBe(true)
    expect(error).not.toBeInstanceOf(ApiError)
  })
})