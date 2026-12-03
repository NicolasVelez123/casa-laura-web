import { describe, expect, it } from 'vitest'
import { validarReserva } from '../validacionReserva'

const valida = {
  habitacion: '101',
  huesped: 'María Pérez',
  fecha_entrada: '2026-11-10',
  fecha_salida: '2026-11-13',
}

describe('validarReserva', () => {
  it('no devuelve errores con datos completos y correctos', () => {
    expect(validarReserva(valida)).toEqual({})
  })

  it('pide la habitación y un nombre de al menos 3 caracteres', () => {
    const errores = validarReserva({ ...valida, habitacion: '', huesped: 'Al' })
    expect(errores.habitacion).toBeDefined()
    expect(errores.huesped).toBeDefined()
  })

  it('pide las dos fechas', () => {
    const errores = validarReserva({ ...valida, fecha_entrada: '', fecha_salida: '' })
    expect(errores.fecha_entrada).toBeDefined()
    expect(errores.fecha_salida).toBeDefined()
  })

  it('rechaza una salida igual o anterior a la entrada', () => {
    expect(validarReserva({ ...valida, fecha_salida: '2026-11-10' }).fecha_salida).toBeDefined()
    expect(validarReserva({ ...valida, fecha_salida: '2026-11-01' }).fecha_salida).toBeDefined()
  })
})