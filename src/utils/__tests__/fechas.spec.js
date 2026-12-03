import { describe, expect, it } from 'vitest'
import { contarNoches, formatearFecha } from '../fechas'

describe('fechas', () => {
  it('cuenta las noches entre dos fechas', () => {
    expect(contarNoches('2026-11-10', '2026-11-13')).toBe(3)
  })

  it('cuenta bien las noches cuando se cruza de mes', () => {
    expect(contarNoches('2026-11-29', '2026-12-02')).toBe(3)
  })

  it('formatea la fecha incluyendo el año', () => {
    expect(formatearFecha('2026-11-10')).toContain('2026')
  })
})