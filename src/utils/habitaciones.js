// Función pura: agrupa las habitaciones por piso (primer dígito del número).
// No modifica la lista original y devuelve los pisos ordenados.
export function agruparPorPiso(habitaciones) {
  const pisos = new Map()

  for (const habitacion of habitaciones) {
    const piso = habitacion.numero.charAt(0)
    pisos.set(piso, [...(pisos.get(piso) ?? []), habitacion])
  }

  return [...pisos.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([piso, items]) => ({ piso, habitaciones: items }))
}