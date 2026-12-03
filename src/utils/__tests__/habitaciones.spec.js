import { describe, expect, it } from 'vitest'
import { agruparPorPiso } from '../habitaciones'

const habitaciones = [
  { numero: '201', tipo: 'Simple' },
  { numero: '101', tipo: 'Doble' },
  { numero: '102', tipo: 'Simple' },
]

describe('agruparPorPiso', () => {
  it('agrupa las habitaciones según el primer dígito del número', () => {
    const grupos = agruparPorPiso(habitaciones)
    expect(grupos[0].habitaciones.map((h) => h.numero)).toEqual(['101', '102'])
    expect(grupos[1].habitaciones.map((h) => h.numero)).toEqual(['201'])
  })

  it('ordena los pisos aunque la lista llegue desordenada', () => {
    expect(agruparPorPiso(habitaciones).map((g) => g.piso)).toEqual(['1', '2'])
  })

  it('devuelve una lista vacía cuando no hay habitaciones', () => {
    expect(agruparPorPiso([])).toEqual([])
  })
})