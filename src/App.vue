<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <a class="saltar" href="#contenido">Saltar al contenido</a>

  <header class="cabecera">
    <p class="marca">Hotel Casa Laura</p>
    <nav aria-label="Principal">
      <RouterLink to="/">Reservas</RouterLink>
      <RouterLink to="/reservas/nueva">Nueva reserva</RouterLink>
      <RouterLink to="/habitaciones">Habitaciones</RouterLink>
    </nav>
  </header>

  <main id="contenido" tabindex="-1">
    <RouterView />
  </main>
</template>