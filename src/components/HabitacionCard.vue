<script setup>
// Componente de solo presentación: muestra una habitación
defineProps({
  habitacion: { type: Object, required: true },
})
</script>

<template>
  <li class="habitacion">
    <h3>Habitación {{ habitacion.numero }}</h3>
    <p>{{ habitacion.tipo }}</p>
  </li>
</template>

<style scoped>
.habitacion {
  padding: 1rem;
  border: 1px solid var(--color-borde);
  border-radius: 0.5rem;
}

.habitacion h3 {
  margin: 0;
  font-size: 1.1rem;
}

.habitacion p {
  margin: 0.25rem 0 0;
}
</style>