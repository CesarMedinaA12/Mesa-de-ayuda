const AppError = require('../utils/AppError');

const PRIORIDADES_VALIDAS = ['baja', 'media', 'alta'];
const ESTADOS_VALIDOS = ['abierto', 'en_proceso', 'resuelto', 'cerrado'];
const TRANSICIONES_VALIDAS = {
  abierto: 'en_proceso',
  en_proceso: 'resuelto',
  resuelto: 'cerrado',
};

let solicitudes = [];
let nextId = 1;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseId(rawId) {
  const str = String(rawId);
  if (!/^\d+$/.test(str)) {
    throw new AppError(400, 'El ID de la solicitud debe ser un número entero positivo.');
  }
  const id = Number(str);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(400, 'El ID de la solicitud debe ser un número entero positivo.');
  }
  return id;
}

function validateTitulo(titulo) {
  if (!isNonEmptyString(titulo)) {
    throw new AppError(400, 'El campo "titulo" es obligatorio y debe ser un texto no vacío.');
  }
}

function validateDescripcion(descripcion) {
  if (!isNonEmptyString(descripcion)) {
    throw new AppError(400, 'El campo "descripcion" es obligatorio y debe ser un texto no vacío.');
  }
}

function validatePrioridad(prioridad) {
  if (!PRIORIDADES_VALIDAS.includes(prioridad)) {
    throw new AppError(
      400,
      `El campo "prioridad" debe ser uno de: ${PRIORIDADES_VALIDAS.join(', ')}.`
    );
  }
}

function listar({ estado, prioridad } = {}) {
  if (estado !== undefined && !ESTADOS_VALIDOS.includes(estado)) {
    throw new AppError(
      400,
      `El filtro "estado" no es válido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}.`
    );
  }
  if (prioridad !== undefined && !PRIORIDADES_VALIDAS.includes(prioridad)) {
    throw new AppError(
      400,
      `El filtro "prioridad" no es válido. Valores permitidos: ${PRIORIDADES_VALIDAS.join(', ')}.`
    );
  }

  return solicitudes
    .filter((s) => {
      if (estado !== undefined && s.estado !== estado) return false;
      if (prioridad !== undefined && s.prioridad !== prioridad) return false;
      return true;
    })
    .map((s) => ({ ...s }));
}

function obtenerPorId(rawId) {
  const id = parseId(rawId);
  const solicitud = solicitudes.find((s) => s.id === id);
  if (!solicitud) {
    throw new AppError(404, `No existe una solicitud con el ID ${id}.`);
  }
  return { ...solicitud };
}

function crear(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'El cuerpo de la petición debe ser un objeto JSON válido.');
  }

  const { titulo, descripcion, prioridad } = payload;
  validateTitulo(titulo);
  validateDescripcion(descripcion);
  validatePrioridad(prioridad);

  const nuevaSolicitud = {
    id: nextId++,
    titulo: titulo.trim(),
    descripcion: descripcion.trim(),
    prioridad,
    estado: 'abierto',
    responsable: null,
    solucion: null,
  };

  solicitudes.push(nuevaSolicitud);
  return { ...nuevaSolicitud };
}

function reemplazar(rawId, payload) {
  const id = parseId(rawId);
  const solicitud = solicitudes.find((s) => s.id === id);
  if (!solicitud) {
    throw new AppError(404, `No existe una solicitud con el ID ${id}.`);
  }
  if (solicitud.estado === 'cerrado') {
    throw new AppError(409, 'Una solicitud cerrada no puede modificarse.');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'El cuerpo de la petición debe ser un objeto JSON válido.');
  }

  const { titulo, descripcion, prioridad, estado, responsable, solucion } = payload;

  if (estado !== undefined || responsable !== undefined || solucion !== undefined) {
    throw new AppError(
      400,
      'Los campos "estado", "responsable" y "solucion" solo pueden modificarse mediante PATCH /solicitudes/:id/estado.'
    );
  }

  validateTitulo(titulo);
  validateDescripcion(descripcion);
  validatePrioridad(prioridad);

  solicitud.titulo = titulo.trim();
  solicitud.descripcion = descripcion.trim();
  solicitud.prioridad = prioridad;

  return { ...solicitud };
}

function actualizarParcial(rawId, payload) {
  const id = parseId(rawId);
  const solicitud = solicitudes.find((s) => s.id === id);
  if (!solicitud) {
    throw new AppError(404, `No existe una solicitud con el ID ${id}.`);
  }
  if (solicitud.estado === 'cerrado') {
    throw new AppError(409, 'Una solicitud cerrada no puede modificarse.');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'El cuerpo de la petición debe ser un objeto JSON válido.');
  }

  const { titulo, descripcion, prioridad, estado, responsable, solucion } = payload;

  if (estado !== undefined || responsable !== undefined || solucion !== undefined) {
    throw new AppError(
      400,
      'Los campos "estado", "responsable" y "solucion" solo pueden modificarse mediante PATCH /solicitudes/:id/estado.'
    );
  }

  const hasTitulo = titulo !== undefined;
  const hasDescripcion = descripcion !== undefined;
  const hasPrioridad = prioridad !== undefined;

  if (!hasTitulo && !hasDescripcion && !hasPrioridad) {
    throw new AppError(
      400,
      'Debe proporcionar al menos un campo para actualizar: "titulo", "descripcion" o "prioridad".'
    );
  }

  if (hasTitulo) validateTitulo(titulo);
  if (hasDescripcion) validateDescripcion(descripcion);
  if (hasPrioridad) validatePrioridad(prioridad);

  if (hasTitulo) solicitud.titulo = titulo.trim();
  if (hasDescripcion) solicitud.descripcion = descripcion.trim();
  if (hasPrioridad) solicitud.prioridad = prioridad;

  return { ...solicitud };
}

function eliminar(rawId) {
  const id = parseId(rawId);
  const index = solicitudes.findIndex((s) => s.id === id);
  if (index === -1) {
    throw new AppError(404, `No existe una solicitud con el ID ${id}.`);
  }
  if (solicitudes[index].estado !== 'abierto') {
    throw new AppError(409, 'Solo se pueden eliminar solicitudes en estado "abierto".');
  }

  const [eliminada] = solicitudes.splice(index, 1);
  return { ...eliminada };
}

function cambiarEstado(rawId, payload) {
  const id = parseId(rawId);
  const solicitud = solicitudes.find((s) => s.id === id);
  if (!solicitud) {
    throw new AppError(404, `No existe una solicitud con el ID ${id}.`);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'El cuerpo de la petición debe ser un objeto JSON válido.');
  }

  const { estado, responsable, solucion } = payload;

  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw new AppError(
      400,
      `El campo "estado" es obligatorio y debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`
    );
  }

  if (solicitud.estado === 'cerrado') {
    throw new AppError(409, 'Una solicitud cerrada no puede modificarse.');
  }

  const siguienteEstado = TRANSICIONES_VALIDAS[solicitud.estado];
  if (estado !== siguienteEstado) {
    throw new AppError(
      409,
      `Transición de estado inválida: no se puede pasar de "${solicitud.estado}" a "${estado}". El siguiente estado permitido es "${siguienteEstado}".`
    );
  }

  if (estado === 'en_proceso' && !isNonEmptyString(responsable)) {
    throw new AppError(
      400,
      'Para pasar al estado "en_proceso" se debe indicar un "responsable" no vacío.'
    );
  }

  if (estado === 'resuelto' && !isNonEmptyString(solucion)) {
    throw new AppError(
      400,
      'Para pasar al estado "resuelto" se debe indicar una "solucion" no vacía.'
    );
  }

  solicitud.estado = estado;
  if (estado === 'en_proceso') {
    solicitud.responsable = responsable.trim();
  } else if (estado === 'resuelto') {
    solicitud.solucion = solucion.trim();
  }

  return { ...solicitud };
}

function _resetStore() {
  solicitudes = [];
  nextId = 1;
}

module.exports = {
  PRIORIDADES_VALIDAS,
  ESTADOS_VALIDOS,
  TRANSICIONES_VALIDAS,
  listar,
  obtenerPorId,
  crear,
  reemplazar,
  actualizarParcial,
  eliminar,
  cambiarEstado,
  _resetStore,
};
