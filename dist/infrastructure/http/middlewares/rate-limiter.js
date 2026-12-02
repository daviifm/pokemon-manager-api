"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRateLimiter = exports.apiRateLimiter = void 0;
// src/infrastructure/http/middlewares/rate-limiter.ts
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const env_1 = require("../../config/env.js");
// Limitador global para rotas gerais da API
exports.apiRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // Janela de 15 minutos
    limit: env_1.env.API_RATE_LIMIT_MAX, // Padrão: 100 requisições por IP por janela
    standardHeaders: true, // Retorna headers 'RateLimit-*'
    legacyHeaders: false,
    message: {
        status: 'error',
        statusCode: 429,
        message: 'Muitas requisições originadas deste IP. Tente novamente em 15 minutos.',
    },
});
// Limitador estrito para rotas sensíveis (Login / Renovação de token)
exports.authRateLimiter = (0, express_rate_limit_1.default)({
    windowMs: 5 * 60 * 1000, // Janela de 5 minutos
    limit: env_1.env.AUTH_RATE_LIMIT_MAX, // Padrão: apenas 5 tentativas antes de bloquear
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'error',
        statusCode: 429,
        message: 'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
    },
});
