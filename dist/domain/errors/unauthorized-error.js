"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnauthorizedError = void 0;
// src/domain/errors/unauthorized-error.ts
const app_error_1 = require("./app-error");
// 401 = "NÃO AUTENTICADO": token ausente/inválido/expirado ou credenciais erradas.
// ("Quem é você?" — a pergunta não foi respondida.)
class UnauthorizedError extends app_error_1.AppError {
    constructor(message = 'Não autenticado') {
        super(message, 401);
    }
}
exports.UnauthorizedError = UnauthorizedError;
