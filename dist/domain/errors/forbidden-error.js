"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForbiddenError = void 0;
// src/domain/errors/forbidden-error.ts
const app_error_1 = require("./app-error");
// 403 = "NÃO AUTORIZADO": sabemos quem você é, mas seu perfil/posse não permite.
// ("Aonde você pode ir?" — não aqui.)
class ForbiddenError extends app_error_1.AppError {
    constructor(message = 'Acesso não autorizado para este recurso') {
        super(message, 403);
    }
}
exports.ForbiddenError = ForbiddenError;
