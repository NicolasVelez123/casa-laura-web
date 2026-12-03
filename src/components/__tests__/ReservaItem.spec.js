import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ReservaItem from '../ReservaItem.vue'

const activa = {
  id: 7,
  habitacion: '101',
  huesped: 'María Pérez',
  fecha_entrada: '2026-11-10',
  fecha_salida: '2026-11-13',
  estado: 'activa',
}

const boton = (wrapper, texto) => wrapper.findAll('button').find((b) => b.text() === texto)

describe('ReservaItem', () => {
  it('no ofrece cancelar una reserva que ya está cancelada', () => {
    const wrapper = mount(ReservaItem, {
      props: { reserva: { ...activa, estado: 'cancelada' } },
    })
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('pide confirmación antes de emitir el evento', async () => {
    const wrapper = mount(ReservaItem, { props: { reserva: activa } })

    await boton(wrapper, 'Cancelar reserva').trigger('click')

    expect(wrapper.emitted('cancelar')).toBeUndefined()
    expect(wrapper.text()).toContain('¿Cancelar la reserva de María Pérez?')
  })

  it('emite cancelar con el id cuando se confirma', async () => {
    const wrapper = mount(ReservaItem, { props: { reserva: activa } })

    await boton(wrapper, 'Cancelar reserva').trigger('click')
    await boton(wrapper, 'Sí, cancelar').trigger('click')

    expect(wrapper.emitted('cancelar')).toEqual([[7]])
  })
})