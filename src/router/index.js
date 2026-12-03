import { createRouter, createWebHistory } from 'vue-router'

// Las vistas se cargan solo cuando el usuario entra a ellas
export const routes = [
  {
    path: '/',
    name: 'reservas',
    component: () => import('../views/ReservasView.vue'),
    meta: { titulo: 'Reservas' },
  },
  {
    path: '/reservas/nueva',
    name: 'reserva-nueva',
    component: () => import('../views/NuevaReservaView.vue'),
    meta: { titulo: 'Nueva reserva' },
  },
  {
    path: '/habitaciones',
    name: 'habitaciones',
    component: () => import('../views/HabitacionesView.vue'),
    meta: { titulo: 'Habitaciones' },
  },
  {
    // Cualquier otra ruta
    path: '/:pathMatch(.*)*',
    name: 'no-encontrada',
    component: () => import('../views/NoEncontradaView.vue'),
    meta: { titulo: 'Página no encontrada' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// El título de la pestaña indica en qué pantalla estás
router.afterEach((to) => {
  document.title = `${to.meta.titulo ?? 'Casa Laura'} | Hotel Casa Laura`
})

export default router