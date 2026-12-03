<script setup>
import { computed, onMounted, ref } from 'vue'
import EstadoConexion from '../components/EstadoConexion.vue'
import EstadoMensaje from '../components/EstadoMensaje.vue'
import ReservaFiltros from '../components/ReservaFiltros.vue'
import ReservaItem from '../components/ReservaItem.vue'
import { useCancelarReserva } from '../composables/useCancelarReserva'
import { useReservas } from '../composables/useReservas'
import { useTiempoReal } from '../composables/useTiempoReal'
import { mensajeParaUsuario } from '../utils/errores'

const { reservas, estado, error, cargar } = useReservas()
const { cancelandoId, cancelar } = useCancelarReserva()

const filtros = ref({})
const aviso = ref(null) // { tipo: 'exito' | 'error', texto }

// Cuando otra persona crea, modifica o cancela una reserva, se refresca la lista
// con los filtros que se están usando, sin mostrar "cargando"
const { conectado } = useTiempoReal(() => cargar(filtros.value, { silencioso: true }))

const hayFiltros = computed(() => Object.values(filtros.value).some(Boolean))
const mensajeError = computed(() => mensajeParaUsuario(error.value))

function aplicarFiltros(nuevos) {
  aviso.value = null
  filtros.value = nuevos
  cargar(nuevos)
}

function reintentar() {
  cargar(filtros.value)
}

async function cancelarReserva(id) {
  if (cancelandoId.value !== null) return // ya hay una cancelación en curso
  aviso.value = null

  const resultado = await cancelar(id)
  if (resultado.ocupado) return

  aviso.value = resultado.ok
    ? {
        tipo: 'exito',
        texto: `Se canceló la reserva de ${resultado.reserva.huesped} (habitación ${resultado.reserva.habitacion}).`,
      }
    : { tipo: 'error', texto: mensajeParaUsuario(resultado.error) }

  // Se recarga siempre: la lista debe reflejar lo que realmente hay en el servidor
  cargar(filtros.value, { silencioso: true })
}

onMounted(() => cargar())
</script>

<template>
  <h1>Reservas</h1>

  <EstadoConexion :conectado="conectado" />

  <ReservaFiltros @cambiar="aplicarFiltros" />

  <div class="avisos" role="status">
    <p v-if="aviso" class="aviso" :class="`aviso--${aviso.tipo}`">{{ aviso.texto }}</p>
  </div>

  <div class="resultados" aria-live="polite" :aria-busy="estado === 'cargando'">
    <EstadoMensaje v-if="estado === 'cargando'" tipo="cargando" titulo="Cargando reservas…" />

    <EstadoMensaje
      v-else-if="estado === 'error'"
      tipo="error"
      titulo="No se pudieron cargar las reservas"
      :mensaje="mensajeError"
      @reintentar="reintentar"
    />

    <EstadoMensaje
      v-else-if="estado === 'vacio'"
      tipo="vacio"
      titulo="No hay reservas"
      :mensaje="
        hayFiltros
          ? 'Ninguna reserva coincide con los filtros elegidos.'
          : 'Todavía no se ha registrado ninguna reserva.'
      "
    />

    <ul v-else class="lista" aria-label="Lista de reservas">
      <ReservaItem
        v-for="reserva in reservas"
        :key="reserva.id"
        :reserva="reserva"
        :cancelando="cancelandoId === reserva.id"
        @cancelar="cancelarReserva"
      />
    </ul>
  </div>
</template>

<style scoped>
.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.aviso {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
}

.aviso--exito {
  background: #f0fdf4;
  border: 1px solid #15803d;
  color: #14532d;
}

.aviso--error {
  background: #fef2f2;
  border: 1px solid #b91c1c;
  color: #7f1d1d;
}
</style>