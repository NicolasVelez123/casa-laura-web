<script setup>
import { computed, nextTick, ref } from 'vue'
import { contarNoches, formatearFecha } from '../utils/fechas'

// Muestra una reserva. No la modifica: solo avisa (evento) cuando se pide cancelarla.
const props = defineProps({
  reserva: { type: Object, required: true },
  cancelando: { type: Boolean, default: false },
})

const emit = defineEmits(['cancelar'])

const noches = computed(() => contarNoches(props.reserva.fecha_entrada, props.reserva.fecha_salida))
const activa = computed(() => props.reserva.estado === 'activa')

const confirmando = ref(false)
const botonConservar = ref(null)

async function pedirConfirmacion() {
  confirmando.value = true
  await nextTick()
  botonConservar.value?.focus() // el foco va a la opción segura
}

function confirmar() {
  confirmando.value = false
  emit('cancelar', props.reserva.id)
}
</script>

<template>
  <li class="reserva" :class="{ 'reserva--cancelada': !activa }">
    <div class="reserva__cabecera">
      <h2>Habitación {{ reserva.habitacion }}</h2>
      <span class="etiqueta" :class="activa ? 'etiqueta--activa' : 'etiqueta--cancelada'">
        {{ activa ? 'Activa' : 'Cancelada' }}
      </span>
    </div>
    <p class="reserva__huesped">{{ reserva.huesped }}</p>
    <p>
      {{ formatearFecha(reserva.fecha_entrada) }} al {{ formatearFecha(reserva.fecha_salida) }}
      ({{ noches }} {{ noches === 1 ? 'noche' : 'noches' }})
    </p>

    <div v-if="activa" class="reserva__acciones">
      <template v-if="confirmando">
        <p class="reserva__pregunta">¿Cancelar la reserva de {{ reserva.huesped }}?</p>
        <button type="button" class="peligro" @click="confirmar">Sí, cancelar</button>
        <button ref="botonConservar" type="button" class="secundario" @click="confirmando = false">
          No, conservar
        </button>
      </template>
      <button
        v-else
        type="button"
        class="secundario"
        :disabled="cancelando"
        :aria-label="`Cancelar reserva de ${reserva.huesped}, habitación ${reserva.habitacion}`"
        @click="pedirConfirmacion"
      >
        {{ cancelando ? 'Cancelando…' : 'Cancelar reserva' }}
      </button>
    </div>
  </li>
</template>

<style scoped>
.reserva {
  padding: 1rem;
  border: 1px solid var(--color-borde);
  border-radius: 0.5rem;
}

.reserva--cancelada {
  background: #f3f4f6;
}

.reserva__cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.reserva h2 {
  margin: 0;
  font-size: 1.1rem;
}

.reserva p {
  margin: 0.25rem 0 0;
}

.reserva__huesped {
  font-weight: 600;
}

.reserva__acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.reserva__pregunta {
  flex-basis: 100%;
  margin: 0;
  font-weight: 600;
}

.etiqueta {
  padding: 0.1rem 0.6rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.etiqueta--activa {
  background: #dcfce7;
  color: #14532d;
}

.etiqueta--cancelada {
  background: #e5e7eb;
  color: #374151;
}
</style>