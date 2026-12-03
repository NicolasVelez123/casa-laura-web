<script setup>
defineProps({
  conectado: { type: Boolean, required: true },
})
</script>

<template>
  <p class="conexion" :class="{ 'conexion--activa': conectado }" role="status">
    <span class="conexion__punto" aria-hidden="true"></span>
    {{ conectado ? 'Actualizaciones en vivo activas' : 'Sin actualizaciones en vivo. Reconectando…' }}
  </p>
</template>

<style scoped>
.conexion {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1rem;
  font-size: 0.9rem;
  color: #4b5563;
}

.conexion__punto {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: #9ca3af;
}

.conexion--activa {
  color: #14532d;
}

.conexion--activa .conexion__punto {
  background: #16a34a;
}
</style>