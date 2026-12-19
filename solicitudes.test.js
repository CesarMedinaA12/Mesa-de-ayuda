const assert = require('node:assert/strict');
const solicitudesService = require('../src/services/solicitudesService');
const solicitudesController = require('../src/controllers/solicitudesController');
const loggerMiddleware = require('../src/middlewares/loggerMiddleware');
const { notFoundHandler, errorHandler } = require('../src/middlewares/errorMiddleware');

function runTests() {
  solicitudesService._resetStore();

  // 1. Crear solicitud
  const creada = solicitudesService.crear({
    titulo: 'No funciona el proyector',
    descripcion: 'El proyector del salón 3 no enciende',
    prioridad: 'alta',
  });
  assert.equal(creada.id, 1);
  assert.equal(creada.estado, 'abierto');
  assert.equal(creada.responsable, null);
  assert.equal(creada.solucion, null);

  // 2. Validación de datos inválidos (400)
  assert.throws(
    () => solicitudesService.crear({ titulo: '   ', descripcion: 'desc', prioridad: 'alta' }),
    (err) => err.statusCode === 400
  );
  assert.throws(
    () => solicitudesService.crear({ titulo: 'Ok', descripcion: 'desc', prioridad: 'urgente' }),
    (err) => err.statusCode === 400
  );

  // 3. No permitir modificar estado/responsable/solucion en PUT o PATCH /:id
  assert.throws(
    () =>
      solicitudesService.actualizarParcial(1, {
        titulo: 'Nuevo',
        estado: 'resuelto',
      }),
    (err) => err.statusCode === 400
  );

  // 4. Ejemplo de comprobación: intentar pasar directamente a resuelto -> 409 y sin cambios
  assert.throws(
    () =>
      solicitudesService.cambiarEstado(1, {
        estado: 'resuelto',
        solucion: 'Se cambió el cable',
      }),
    (err) => err.statusCode === 409
  );
  assert.equal(solicitudesService.obtenerPorId(1).estado, 'abierto');

  // 5. Pasar a en_proceso sin responsable -> 400 y sin cambios
  assert.throws(
    () => solicitudesService.cambiarEstado(1, { estado: 'en_proceso', responsable: '  ' }),
    (err) => err.statusCode === 400
  );
  assert.equal(solicitudesService.obtenerPorId(1).estado, 'abierto');

  // 6. Transición válida: abierto -> en_proceso
  const enProceso = solicitudesService.cambiarEstado(1, {
    estado: 'en_proceso',
    responsable: 'Ana Pérez',
  });
  assert.equal(enProceso.estado, 'en_proceso');
  assert.equal(enProceso.responsable, 'Ana Pérez');

  // 7. No se puede eliminar si no está abierto -> 409
  assert.throws(
    () => solicitudesService.eliminar(1),
    (err) => err.statusCode === 409
  );

  // 8. No se puede regresar a abierto -> 409
  assert.throws(
    () => solicitudesService.cambiarEstado(1, { estado: 'abierto' }),
    (err) => err.statusCode === 409
  );

  // 9. Transición válida: en_proceso -> resuelto
  const resuelto = solicitudesService.cambiarEstado(1, {
    estado: 'resuelto',
    solucion: 'Se reemplazó el cable de corriente',
  });
  assert.equal(resuelto.estado, 'resuelto');
  assert.equal(resuelto.solucion, 'Se reemplazó el cable de corriente');

  // 10. Transición válida: resuelto -> cerrado
  const cerrado = solicitudesService.cambiarEstado(1, { estado: 'cerrado' });
  assert.equal(cerrado.estado, 'cerrado');

  // 11. Solicitud cerrada no puede modificarse (PUT, PATCH, cambiarEstado) -> 409
  assert.throws(
    () =>
      solicitudesService.reemplazar(1, {
        titulo: 'X',
        descripcion: 'Y',
        prioridad: 'baja',
      }),
    (err) => err.statusCode === 409
  );
  assert.throws(
    () => solicitudesService.actualizarParcial(1, { titulo: 'X' }),
    (err) => err.statusCode === 409
  );
  assert.throws(
    () => solicitudesService.cambiarEstado(1, { estado: 'resuelto', solucion: 'Otra' }),
    (err) => err.statusCode === 409
  );

  // 12. Crear segunda solicitud, filtrar y eliminar abierta
  const s2 = solicitudesService.crear({
    titulo: 'Sin internet',
    descripcion: 'Laboratorio 2 sin red',
    prioridad: 'media',
  });
  assert.equal(solicitudesService.listar({ estado: 'abierto' }).length, 1);
  assert.equal(solicitudesService.listar({ prioridad: 'alta' }).length, 1);
  assert.equal(solicitudesService.listar({ estado: 'abierto', prioridad: 'alta' }).length, 0);

  const eliminada = solicitudesService.eliminar(s2.id);
  assert.equal(eliminada.id, 2);
  assert.throws(
    () => solicitudesService.obtenerPorId(2),
    (err) => err.statusCode === 404
  );

  // 13. Verificar controlador y middleware de errores
  let statusCode = null;
  let jsonBody = null;
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      jsonBody = body;
      return this;
    },
  };

  solicitudesController.obtenerPorId({ params: { id: '1' } }, mockRes, (err) => {
    throw err;
  });
  assert.equal(statusCode, 200);
  assert.equal(jsonBody.id, 1);

  let nextCalled = false;
  loggerMiddleware({ method: 'GET', originalUrl: '/solicitudes' }, mockRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let capturedErr = null;
  notFoundHandler({ method: 'GET', originalUrl: '/inexistente' }, mockRes, (err) => {
    capturedErr = err;
  });
  errorHandler(capturedErr, {}, mockRes, () => {});
  assert.equal(statusCode, 404);
  assert.ok(jsonBody.error.includes('Ruta no encontrada'));

  console.log('Todas las pruebas pasaron correctamente.');
}

runTests();
