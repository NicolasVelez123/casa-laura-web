<script setup>
import { reactive } from 'vue'

const emit = defineEmits(['cambiar'])

const filtros = reactive({ habitacion: '', estado: '' })

function emitir() {
  emit('cambiar', { habitacion: filtros.habitacion.trim(), estado: filtros.estado })
}

// El estado se aplica al elegirlo; la habitación, al pulsar Filtrar o Enter
// (así no se lanza una petición por cada letra escrita)
function cambiarEstado(evento) {
  filtros.estado = evento.target.value
  emitir()
}

function limpiar() {
  filtros.habitacion = ''
  filtros.estado = ''
  emitir()
}
</script>

<template>
  <form class="filtros" @submit.prevent="emitir">
    <div class="campo">
      <label for="filtro-habitacion">Habitación</label>
      <input
        id="filtro-habitacion"
        v-model="filtros.habitacion"
        type="text"
        inputmode="numeric"
        maxlength="3"
        placeholder="Ej. 101"
      />
    </div>

    <div class="campo">
      <label for="filtro-estado">Estado</label>
      <select id="filtro-estado" :value="filtros.estado" @change="cambiarEstado">
        <option value="">Todos</option>
        <option value="activa">Activas</option>
        <option value="cancelada">Canceladas</option>
      </select>
    </div>

    <button type="submit">Filtrar</button>
    <button type="button" class="secundario" @click="limpiar">Limpiar</button>
  </form>
</template>

<style scoped>
.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>