"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
const app_error_1 = require("../../../domain/errors/app-error.js");
const env_1 = require("../../config/env.js");
// Whitelist de origens autorizadas (ex: http://localhost:3000). Aceita várias,
// separadas por vírgula, na variável FRONTEND_URL.
const allowedOrigins = env_1.env.FRONTEND_URL;
const baseOptions = {
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};
// Mesma ideia do material (origin + callback), na forma "delegate", que recebe a
// requisição inteira. Precisamos dela para liberar a PRÓPRIA origem da API: o
// navegador envia o cabeçalho Origin até em POSTs do Swagger em /api/docs, e sem
// isso o "Try it out" de login seria bloqueado pelo CORS.
const corsOptions = (req, callback) => {
    const origin = req.header('Origin');
    const ownOrigin = `${req.protocol}://${req.get('host')}`;
    // Permite chamadas sem origin (curl, Postman, mobile), da própria API ou da whitelist
    if (!origin || origin === ownOrigin || allowedOrigins.includes(origin)) {
        return callback(null, { ...baseOptions, origin: true });
    }
    // AppError (e não Error) para o errorHandler responder 403 em vez de 500.
    return callback(new app_error_1.AppError('Origem não permitida pela política de CORS.', 403));
};
exports.corsOptions = corsOptions;
