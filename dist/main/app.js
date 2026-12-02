"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
// src/main/app.ts
// Monta a aplicação Express (middlewares + rotas), mas NÃO sobe o servidor.
// Separar app de server facilita testes: dá para importar o `app` sem abrir porta.
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_output_json_1 = __importDefault(require("./config/swagger-output.json"));
const app_error_1 = require("../domain/errors/app-error.js");
const env_1 = require("../infrastructure/config/env.js");
// 1. Configurações dos 4 pilares de segurança de borda
const helmet_options_1 = require("../infrastructure/http/config/helmet-options.js");
const cors_options_1 = require("../infrastructure/http/config/cors-options.js");
const rate_limiter_1 = require("../infrastructure/http/middlewares/rate-limiter.js");
const sanitize_request_1 = require("../infrastructure/http/middlewares/sanitize-request.js");
// Rotas, documentação e tratamento de erros
// Import RELATIVO de propósito: o swagger-autogen só segue caminhos relativos ao
// procurar as rotas (com o alias @infrastructure ele não acha nenhuma).
const routes_1 = require("../infrastructure/http/routes");
const error_handler_1 = require("../infrastructure/http/middlewares/error-handler.js");
const app = (0, express_1.default)();
exports.app = app;
// Atrás de um proxy (Render, Railway...), o IP real do cliente vem no cabeçalho
// X-Forwarded-For. Sem isso, o rate limiter veria todo mundo com o IP do proxy.
app.set('trust proxy', env_1.env.TRUST_PROXY);
/* -------------------------------------------------------------------------- */
/* [PONTO 1] HEADERS DEFENSIVOS COM HELMET                                    */
/* -------------------------------------------------------------------------- */
// Aplica HSTS, No-Sniff, Frameguard (anti-clickjacking) e libera assets do Swagger
app.use((0, helmet_1.default)(helmet_options_1.helmetOptions));
/* -------------------------------------------------------------------------- */
/* [PONTO 2] ISOLAMENTO DE ORIGEM (CORS RESTRITIVO)                           */
/* -------------------------------------------------------------------------- */
// Limita o consumo do navegador à whitelist permitida (FRONTEND_URL)
app.use((0, cors_1.default)(cors_options_1.corsOptions));
/* -------------------------------------------------------------------------- */
/* [PONTO 3] RATE LIMITING GLOBAL (ANTI-DOS)                                  */
/* -------------------------------------------------------------------------- */
// Limita requisições por IP na borda antes de alocar memória com parse de body
app.use('/api', rate_limiter_1.apiRateLimiter);
/* -------------------------------------------------------------------------- */
/* BODY PARSERS COM LIMITE DE CARGA                                           */
/* -------------------------------------------------------------------------- */
// Evita exaustão de buffer com payloads gigantescos
app.use(express_1.default.json({ limit: '10kb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10kb' }));
/* -------------------------------------------------------------------------- */
/* [PONTO 4] SANITIZAÇÃO DE ENTRADA (ANTI-XSS & ANTI-NOSQL INJECTION)         */
/* -------------------------------------------------------------------------- */
// Remove operadores de injeção ($ e .) e higieniza tags HTML em body, query e params
app.use(sanitize_request_1.sanitizeRequest);
/* -------------------------------------------------------------------------- */
/* HEALTH CHECK E DOCUMENTAÇÃO DA API (SWAGGER UI)                            */
/* -------------------------------------------------------------------------- */
app.get('/', (_req, res) => {
    // #swagger.ignore = true
    res.status(200).json({
        status: 'ok',
        message: 'PokéManager API no ar',
        docs: '/api/docs',
    });
});
// Atalho: /swagger leva para a documentação oficial em /api/docs
app.get('/swagger', (_req, res) => {
    // #swagger.ignore = true
    res.redirect('/api/docs');
});
// persistAuthorization: mantém o token do botão "Authorize" ao recarregar a página
app.use('/api/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_output_json_1.default, {
    swaggerOptions: { persistAuthorization: true },
}));
/* -------------------------------------------------------------------------- */
/* [PONTO 3.B] RATE LIMITING ESTRITO PARA ENDPOINTS SENSÍVEIS (ANTI-BRUTE)    */
/* -------------------------------------------------------------------------- */
// Login (/auth/login, a rota da especificação; /auth/sessions no material) e
// renovação de token: no máximo 5 tentativas por IP a cada 5 minutos.
app.use('/api/v1/auth/login', rate_limiter_1.authRateLimiter);
app.use('/api/v1/auth/refresh-token', rate_limiter_1.authRateLimiter);
/* -------------------------------------------------------------------------- */
/* ROTEAMENTO PRINCIPAL                                                       */
/* -------------------------------------------------------------------------- */
app.use('/api/v1', routes_1.routes);
// Rota inexistente: devolve o MESMO formato de erro da API (em vez do HTML padrão do Express)
app.use((req, _res, next) => {
    next(new app_error_1.AppError(`Rota ${req.method} ${req.originalUrl} não encontrada`, 404));
});
/* -------------------------------------------------------------------------- */
/* TRATAMENTO GLOBAL DE EXCEÇÕES (último middleware, com 4 parâmetros)        */
/* -------------------------------------------------------------------------- */
app.use(error_handler_1.errorHandler);
