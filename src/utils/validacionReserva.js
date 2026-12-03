// Función pura: revisa los datos del formulario y devuelve los errores por campo.
// Un objeto vacío significa que todo está bien. Refleja las reglas de la API.
export function validarReserva(datos) {
  const errores = {}
  const huesped = (datos.huesped ?? '').trim()

  if (!datos.habitacion) errores.habitacion = 'Elige una habitación.'
  if (huesped.length < 3) errores.huesped = 'Escribe el nombre del huésped (mínimo 3 caracteres).'
  if (!datos.fecha_entrada) errores.fecha_entrada = 'Elige la fecha de entrada.'
  if (!datos.fecha_salida) errores.fecha_salida = 'Elige la fecha de salida.'

  if (
    !errores.fecha_entrada &&
    !errores.fecha_salida &&
    datos.fecha_salida <= datos.fecha_entrada
  ) {
    errores.fecha_salida = 'La fecha de salida debe ser posterior a la de entrada.'
  }

  return errores
}