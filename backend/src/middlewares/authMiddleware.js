const verifyToken = require("../utils/verifyToken");

function validarToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Token não fornecido!"
        });
    }

    const token = authorization.split(" ")[1];

    try {
        const decoded = verifyToken(token);

        req.user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Token inválido ou expirado!"
        });
    }
}

module.exports = {
  validarToken
};
