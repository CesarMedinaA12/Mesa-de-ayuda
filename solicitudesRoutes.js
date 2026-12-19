const express = require('express');
const solicitudesController = require('../controllers/solicitudesController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Rutas públicas (GET)
router.get('/', solicitudesController.listar);
router.get('/:id', solicitudesController.obtenerPorId);

// Rutas protegidas (requieren JWT válido)
router.post('/', authMiddleware, solicitudesController.crear);
router.put('/:id', authMiddleware, solicitudesController.reemplazar);
router.patch('/:id', authMiddleware, solicitudesController.actualizarParcial);
router.delete('/:id', authMiddleware, solicitudesController.eliminar);
router.patch('/:id/estado', authMiddleware, solicitudesController.cambiarEstado);

module.exports = router;
