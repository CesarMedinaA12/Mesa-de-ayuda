const authService = require('../services/authService');

function login(req, res, next) {
  try {
    const resultado = authService.login(req.body);
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
};
