import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../App.vue'
import { routes } from '../router'

// La app real abre una conexión en vivo; en las pruebas se sustituye por una falsa
vi.mock('socket.io-client', () => ({
  io: () => ({ on: vi.fn(), off: vi.fn(), connect: vi.fn(), disconnect: vi.fn() }),
}))

// Monta la app con un router en memoria, ya situado en la ruta indicada
async function montar(ruta) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(ruta)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] } })
  await flushPromises()
  return wrapper
}

describe('App', () => {
  it('muestra el menú con los tres enlaces principales', async () => {
    const wrapper = await montar('/')
    const enlaces = wrapper.findAll('nav a').map((enlace) => enlace.text())
    expect(enlaces).toEqual(['Reservas', 'Nueva reserva', 'Habitaciones'])
  })

  it('muestra la vista de reservas en la ruta raíz', async () => {
    const wrapper = await montar('/')
    expect(wrapper.find('h1').text()).toBe('Reservas')
  })

  it('muestra la página 404 en una ruta que no existe', async () => {
    const wrapper = await montar('/ruta-inventada')
    expect(wrapper.find('h1').text()).toBe('Página no encontrada')
  })
})