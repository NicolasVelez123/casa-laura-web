<script setup>
defineProps({
  tipo: {
    type: String,
    required: true,
    validator: (valor) => ['cargando', 'vacio', 'error'].includes(valor),
  },
  titulo: { type: String, required: true },
  mensaje: { type: String, default: '' },
})

const emit = defineEmits(['reintentar'])
</script>

<template>
  <div class="estado" :class="`estado--${tipo}`" :role="tipo === 'error' ? 'alert' : undefined">
    <div v-if="tipo === 'cargando'" class="spinner" aria-hidden="true"></div>
    <p class="estado__titulo">{{ titulo }}</p>
    <p v-if="mensaje" class="estado__mensaje">{{ mensaje }}</p>
    <button v-if="tipo === 'error'" type="button" @click="emit('reintentar')">Reintentar</button>
  </div>
</template>

<style scoped>
.estado {
  padding: 1.5rem 1rem;
  text-align: center;
  border: 1px dashed var(--color-borde);
  border-radius: 0.5rem;
}

.estado__titulo {
  margin: 0 0 0.25rem;
  font-weight: 700;
}

.estado__mensaje {
  margin: 0 0 1rem;
}

.estado--error {
  border: 1px solid #b91c1c;
  background: #fef2f2;
  color: #7f1d1d;
}

.spinner {
  width: 1.5rem;
  height: 1.5rem;
  margin: 0 auto 0.5rem;
  border: 3px solid var(--color-borde);
  border-top-color: var(--color-primario);
  border-radius: 50%;
  animation: girar 1s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

/* Quien prefiere menos movimiento no ve la animación */
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
</style>