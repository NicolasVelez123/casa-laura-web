<script setup>
import { computed, onMounted } from 'vue'
import EstadoMensaje from '../components/EstadoMensaje.vue'
import HabitacionCard from '../components/HabitacionCard.vue'
import { useHabitaciones } from '../composables/useHabitaciones'
import { mensajeParaUsuario } from '../utils/errores'
import { agruparPorPiso } from '../utils/habitaciones'

const { habitaciones, estado, error, cargar } = useHabitaciones()

const pisos = computed(() => agruparPorPiso(habitaciones.value))

onMounted(cargar)
</script>

<template>
  <h1>Habitaciones</h1>

  <div aria-live="polite" :aria-busy="estado === 'cargando'">
    <EstadoMensaje v-if="estado === 'cargando'" tipo="cargando" titulo="Cargando habitaciones…" />

    <EstadoMensaje
      v-else-if="estado === 'error'"
      tipo="error"
      titulo="No se pudieron cargar las habitaciones"
      :mensaje="mensajeParaUsuario(error)"
      @reintentar="cargar"
    />

    <EstadoMensaje
      v-else-if="estado === 'vacio'"
      tipo="vacio"
      titulo="No hay habitaciones registradas"
    />

    <template v-else>
      <section
        v-for="grupo in pisos"
        :key="grupo.piso"
        class="piso"
        :aria-labelledby="`piso-${grupo.piso}`"
      >
        <h2 :id="`piso-${grupo.piso}`">Piso {{ grupo.piso }}</h2>
        <ul class="lista">
          <HabitacionCard
            v-for="habitacion in grupo.habitaciones"
            :key="habitacion.numero"
            :habitacion="habitacion"
          />
        </ul>
      </section>
    </template>
  </div>
</template>

<style scoped>
.piso {
  margin-bottom: 1.5rem;
}

.piso h2 {
  margin: 0 0 0.5rem;
  font-size: 1.25rem;
}

.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>