<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import EstadoMensaje from '../components/EstadoMensaje.vue'
import ReservaForm from '../components/ReservaForm.vue'
import { useCrearReserva } from '../composables/useCrearReserva'
import { useHabitaciones } from '../composables/useHabitaciones'
import { mensajeParaUsuario } from '../utils/errores'
import { formatearFecha } from '../utils/fechas'

const {
  habitaciones,
  estado,
  error: errorHabitaciones,
  cargar: cargarHabitaciones,
} = useHabitaciones()
const { enviando, error, creada, crear, reiniciar } = useCrearReserva()

const tituloExito = ref(null)

// Al crearse la reserva, el foco va al título de éxito para que se anuncie
watch(creada, async (valor) => {
  if (!valor) return
  await nextTick()
  tituloExito.value?.focus()
})

onMounted(cargarHabitaciones)
</script>

<template>
  <h1>Nueva reserva</h1>

  <section v-if="creada" class="exito">
    <h2 ref="tituloExito" tabindex="-1">Reserva creada</h2>
    <p>
      Habitación {{ creada.habitacion }} para {{ creada.huesped }}, del
      {{ formatearFecha(creada.fecha_entrada) }} al {{ formatearFecha(creada.fecha_salida) }}.
    </p>
    <p class="acciones">
      <RouterLink to="/">Ver reservas</RouterLink>
      <button type="button" class="secundario" @click="reiniciar">Crear otra reserva</button>
    </p>
  </section>

  <template v-else>
    <EstadoMensaje v-if="estado === 'cargando'" tipo="cargando" titulo="Cargando habitaciones…" />

    <EstadoMensaje
      v-else-if="estado === 'error'"
      tipo="error"
      titulo="No se pudieron cargar las habitaciones"
      :mensaje="mensajeParaUsuario(errorHabitaciones)"
      @reintentar="cargarHabitaciones"
    />

    <EstadoMensaje
      v-else-if="estado === 'vacio'"
      tipo="vacio"
      titulo="No hay habitaciones registradas"
      mensaje="Sin habitaciones no se puede crear una reserva."
    />

    <ReservaForm
      v-else
      :habitaciones="habitaciones"
      :enviando="enviando"
      :error-api="error"
      @enviar="crear"
    />
  </template>
</template>

<style scoped>
.exito {
  padding: 1rem;
  border: 1px solid #15803d;
  border-radius: 0.5rem;
  background: #f0fdf4;
  color: #14532d;
}

.exito h2 {
  margin: 0 0 0.5rem;
  font-size: 1.25rem;
}

.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
</style>