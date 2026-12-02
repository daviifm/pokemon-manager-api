"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeRequest = void 0;
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
// Campos que NUNCA são exibidos e vão direto para o hash: não os alteramos, senão
// uma senha com "<" ou "on...=" seria modificada em silêncio.
const SKIP_KEYS = new Set(['password']);
/**
 * Remove tags HTML e atributos inline maliciosos de strings.
 */
function sanitizeString(value) {
    return value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove blocos <script>
        .replace(/<[^>]+>/g, '') // Remove tags HTML remanescentes
        .replace(/javascript:/gi, '') // Remove esquemas de pseudo-protocolo
        .replace(/on\w+\s*=/gi, ''); // Remove eventos inline como onload=, onerror=
}
/**
 * Percorre recursivamente o objeto/array aplicando a assepsia de strings.
 */
function deepSanitize(target) {
    if (typeof target === 'string') {
        return sanitizeString(target);
    }
    if (Array.isArray(target)) {
        return target.map(deepSanitize);
    }
    if (target !== null && typeof target === 'object') {
        const sanitizedObj = {};
        for (const [key, value] of Object.entries(target)) {
            sanitizedObj[key] = SKIP_KEYS.has(key) ? value : deepSanitize(value);
        }
        return sanitizedObj;
    }
    return target;
}
// Remove operadores de injeção NoSQL (chaves com $ ou .), trocando por '_'.
// Usamos a função `sanitize` do express-mongo-sanitize, e não o middleware pronto:
// o middleware tenta reatribuir `req.query`, o que lança erro no Express 5
// (lá `req.query` é somente leitura).
function noSqlSanitize(target) {
    if (target !== null && typeof target === 'object') {
        express_mongo_sanitize_1.default.sanitize(target, {
            replaceWith: '_',
        });
    }
    return target;
}
/**
 * Middleware composto de sanitização profunda (NoSQL + XSS) em body, query e params.
 */
const sanitizeRequest = (req, _res, next) => {
    if (req.body && typeof req.body === 'object') {
        req.body = deepSanitize(noSqlSanitize(req.body));
    }
    if (req.query && typeof req.query === 'object') {
        // Express 5: `req.query` é um getter. defineProperty fixa o valor sanitizado.
        Object.defineProperty(req, 'query', {
            value: deepSanitize(noSqlSanitize({ ...req.query })),
            writable: true,
            configurable: true,
            enumerable: true,
        });
    }
    if (req.params && typeof req.params === 'object') {
        req.params = deepSanitize(noSqlSanitize({ ...req.params }));
    }
    next();
};
exports.sanitizeRequest = sanitizeRequest;
