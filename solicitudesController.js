const solicitudesService = require('../services/solicitudesService');

function listar(req, res, next) {
  try {
    const { estado, prioridad } = req.query;
    const resultado = solicitudesService.listar({ estado, prioridad });
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}

function obtenerPorId(req, res, next) {
  try {
    const solicitud = solicitudesService.obtenerPorId(req.params.id);
    return res.status(200).json(solicitud);
  } catch (error) {
    return next(error);
  }
}

function crear(req, res, next) {
  try {
    const solicitud = solicitudesService.crear(req.body);
    return res.status(201).json(solicitud);
  } catch (error) {
    return next(error);
  }
}

function reemplazar(req, res, next) {
  try {
    const solicitud = solicitudesService.reemplazar(req.params.id, req.body);
    return res.status(200).json(solicitud);
  } catch (error) {
    return next(error);
  }
}

function actualizarParcial(req, res, next) {
  try {
    const solicitud = solicitudesService.actualizarParcial(req.params.id, req.body);
    return res.status(200).json(solicitud);
  } catch (error) {
    return next(error);
  }
}

function eliminar(req, res, next) {
  try {
    const eliminada = solicitudesService.eliminar(req.params.id);
    return res.status(200).json({
      mensaje: 'Solicitud eliminada correctamente.',
      solicitud: eliminada,
    });
  } catch (error) {
    return next(error);
  }
}

function cambiarEstado(req, res, next) {
  try {
    const solicitud = solicitudesService.cambiarEstado(req.params.id, req.body);
    return res.status(200).json(solicitud);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  reemplazar,
  actualizarParcial,
  eliminar,
  cambiarEstado,
};
