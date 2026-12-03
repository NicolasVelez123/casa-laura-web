<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { mensajeParaUsuario } from '../utils/errores'
import { validarReserva } from '../utils/validacionReserva'

const props = defineProps({
  habitaciones: { type: Array, required: true },
  enviando: { type: Boolean, default: false },
  errorApi: { type: Object, default: null },
})

const emit = defineEmits(['enviar'])

const datos = reactive({ habitacion: '', huesped: '', fecha_entrada: '', fecha_salida: '' })
const errores = ref({})
const intentado = ref(false)
const formulario = ref(null)
const alerta = ref(null)

// Tras el primer intento, los errores se actualizan mientras la persona corrige
watch(datos, () => {
  if (intentado.value) errores.value = validarReserva(datos)
})

// Cuando llega un error del servidor, el foco va al recuadro rojo
watch(
  () => props.errorApi,
  async (nuevo) => {
    if (!nuevo) return
    await nextTick()
    alerta.value?.focus()
  },
)

const tituloError = computed(() => {
  const codigo = props.errorApi?.codigo
  if (codigo === 'CONFLICTO_RESERVA') return 'Esa habitación no está disponible en esas fechas'
  if (codigo === 'VALIDACION') return 'El servidor rechazó los datos'
  return 'No se pudo crear la reserva'
})

const detalles = computed(() =>
  props.errorApi?.codigo === 'VALIDACION' ? (props.errorApi.detalles ?? []) : [],
)

async function enviar() {
  if (props.enviando) return
  intentado.value = true
  errores.value = validarReserva(datos)

  if (Object.keys(errores.value).length > 0) {
    await nextTick()
    formulario.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }

  emit('enviar', {
    habitacion: datos.habitacion,
    huesped: datos.huesped.trim(),
    fecha_entrada: datos.fecha_entrada,
    fecha_salida: datos.fecha_salida,
  })
}
</script>

<template>
  <form ref="formulario" class="formulario" novalidate :aria-busy="enviando" @submit.prevent="enviar">
    <div v-if="errorApi" ref="alerta" class="alerta" role="alert" tabindex="-1">
      <p class="alerta__titulo">{{ tituloError }}</p>
      <p>{{ mensajeParaUsuario(errorApi) }}</p>
      <ul v-if="detalles.length">
        <li v-for="detalle in detalles" :key="detalle">{{ detalle }}</li>
      </ul>
    </div>

    <div class="campo">
      <label for="campo-habitacion">Habitación (obligatorio)</label>
      <select
        id="campo-habitacion"
        v-model="datos.habitacion"
        :aria-invalid="errores.habitacion ? 'true' : undefined"
        :aria-describedby="errores.habitacion ? 'error-habitacion' : undefined"
      >
        <option value="" disabled>Elige una habitación</option>
        <option v-for="habitacion in habitaciones" :key="habitacion.numero" :value="habitacion.numero">
          {{ habitacion.numero }} · {{ habitacion.tipo }}
        </option>
      </select>
      <p v-if="errores.habitacion" id="error-habitacion" class="error-campo">{{ errores.habitacion }}</p>
    </div>

    <div class="campo">
      <label for="campo-huesped">Nombre del huésped (obligatorio)</label>
      <input
        id="campo-huesped"
        v-model="datos.huesped"
        type="text"
        autocomplete="name"
        :aria-invalid="errores.huesped ? 'true' : undefined"
        :aria-describedby="errores.huesped ? 'error-huesped' : undefined"
      />
      <p v-if="errores.huesped" id="error-huesped" class="error-campo">{{ errores.huesped }}</p>
    </div>

    <div class="campo">
      <label for="campo-entrada">Fecha de entrada (obligatorio)</label>
      <input
        id="campo-entrada"
        v-model="datos.fecha_entrada"
        type="date"
        :aria-invalid="errores.fecha_entrada ? 'true' : undefined"
        :aria-describedby="errores.fecha_entrada ? 'error-entrada' : undefined"
      />
      <p v-if="errores.fecha_entrada" id="error-entrada" class="error-campo">{{ errores.fecha_entrada }}</p>
    </div>

    <div class="campo">
      <label for="campo-salida">Fecha de salida (obligatorio)</label>
      <input
        id="campo-salida"
        v-model="datos.fecha_salida"
        type="date"
        :aria-invalid="errores.fecha_salida ? 'true' : undefined"
        :aria-describedby="errores.fecha_salida ? 'error-salida' : undefined"
      />
      <p v-if="errores.fecha_salida" id="error-salida" class="error-campo">{{ errores.fecha_salida }}</p>
    </div>

    <button type="submit" :disabled="enviando">
      {{ enviando ? 'Guardando…' : 'Guardar reserva' }}
    </button>
  </form>
</template>

<style scoped>
.formulario {
  display: grid;
  gap: 1rem;
  max-width: 28rem;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.error-campo {
  margin: 0;
  font-size: 0.9rem;
  color: #b91c1c;
}

[aria-invalid='true'] {
  border-color: #b91c1c;
}

.alerta {
  padding: 0.75rem 1rem;
  border: 1px solid #b91c1c;
  border-radius: 0.5rem;
  background: #fef2f2;
  color: #7f1d1d;
}

.alerta p {
  margin: 0;
}

.alerta__titulo {
  font-weight: 700;
}
</style>