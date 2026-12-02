"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureSelfOrRole = exports.ensureRole = void 0;
const forbidden_error_1 = require("../../../domain/errors/forbidden-error.js");
const unauthorized_error_1 = require("../../../domain/errors/unauthorized-error.js");
// Guarda de rota RBAC: só passa quem tem um dos perfis listados.
// Sempre DEPOIS do ensureAuthenticated (que preenche req.user).
const ensureRole = (roles) => (req, _res, next) => {
    if (!req.user) {
        throw new unauthorized_error_1.UnauthorizedError('Usuário não autenticado');
    }
    if (!roles.includes(req.user.role)) {
        throw new forbidden_error_1.ForbiddenError('Acesso não autorizado para este recurso');
    }
    next();
};
exports.ensureRole = ensureRole;
// Variação: passa se o recurso é do PRÓPRIO usuário (o id da URL é o dele)
// OU se ele tem um dos perfis listados. Ex: editar um treinador = ele mesmo ou o líder.
const ensureSelfOrRole = (paramName, roles) => (req, _res, next) => {
    if (!req.user) {
        throw new unauthorized_error_1.UnauthorizedError('Usuário não autenticado');
    }
    const isSelf = req.params[paramName] === req.user.id;
    if (!isSelf && !roles.includes(req.user.role)) {
        throw new forbidden_error_1.ForbiddenError('Você só pode alterar os seus próprios dados');
    }
    next();
};
exports.ensureSelfOrRole = ensureSelfOrRole;
