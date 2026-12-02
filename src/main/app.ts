// src/main/app.ts
// Monta a aplicação Express (middlewares + rotas), mas NÃO sobe o servidor.
// Separar app de server facilita testes: dá para importar o `app` sem abrir porta.
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import swaggerFile from './config/swagger-output.json';
import { AppError } from '@domain/errors/app-error';
import { env } from '@infrastructure/config/env';

// 1. Configurações dos 4 pilares de segurança de borda
import { helmetOptions } from '@infrastructure/http/config/helmet-options';
import { corsOptions } from '@infrastructure/http/config/cors-options';
import {
  apiRateLimiter,
  authRateLimiter,
} from '@infrastructure/http/middlewares/rate-limiter';
import { sanitizeRequest } from '@infrastructure/http/middlewares/sanitize-request';

// Rotas, documentação e tratamento de erros
// Import RELATIVO de propósito: o swagger-autogen só segue caminhos relativos ao
// procurar as rotas (com o alias @infrastructure ele não acha nenhuma).
import { routes } from '../infrastructure/http/routes';
import { errorHandler } from '@infrastructure/http/middlewares/error-handler';

const app: Express = express();

// Atrás de um proxy (Render, Railway...), o IP real do cliente vem no cabeçalho
// X-Forwarded-For. Sem isso, o rate limiter veria todo mundo com o IP do proxy.
app.set('trust proxy', env.TRUST_PROXY);

/* -------------------------------------------------------------------------- */
/* [PONTO 1] HEADERS DEFENSIVOS COM HELMET                                    */
/* -------------------------------------------------------------------------- */
// Aplica HSTS, No-Sniff, Frameguard (anti-clickjacking) e libera assets do Swagger
app.use(helmet(helmetOptions));

/* -------------------------------------------------------------------------- */
/* [PONTO 2] ISOLAMENTO DE ORIGEM (CORS RESTRITIVO)                           */
/* -------------------------------------------------------------------------- */
// Limita o consumo do navegador à whitelist permitida (FRONTEND_URL)
app.use(cors(corsOptions));

/* -------------------------------------------------------------------------- */
/* [PONTO 3] RATE LIMITING GLOBAL (ANTI-DOS)                                  */
/* -------------------------------------------------------------------------- */
// Limita requisições por IP na borda antes de alocar memória com parse de body
app.use('/api', apiRateLimiter);

/* -------------------------------------------------------------------------- */
/* BODY PARSERS COM LIMITE DE CARGA                                           */
/* -------------------------------------------------------------------------- */
// Evita exaustão de buffer com payloads gigantescos
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* -------------------------------------------------------------------------- */
/* [PONTO 4] SANITIZAÇÃO DE ENTRADA (ANTI-XSS & ANTI-NOSQL INJECTION)         */
/* -------------------------------------------------------------------------- */
// Remove operadores de injeção ($ e .) e higieniza tags HTML em body, query e params
app.use(sanitizeRequest);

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
app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerFile, {
    swaggerOptions: { persistAuthorization: true },
  }),
);

/* -------------------------------------------------------------------------- */
/* [PONTO 3.B] RATE LIMITING ESTRITO PARA ENDPOINTS SENSÍVEIS (ANTI-BRUTE)    */
/* -------------------------------------------------------------------------- */
// Login (/auth/login, a rota da especificação; /auth/sessions no material) e
// renovação de token: no máximo 5 tentativas por IP a cada 5 minutos.
app.use('/api/v1/auth/login', authRateLimiter);
app.use('/api/v1/auth/refresh-token', authRateLimiter);

/* -------------------------------------------------------------------------- */
/* ROTEAMENTO PRINCIPAL                                                       */
/* -------------------------------------------------------------------------- */
app.use('/api/v1', routes);

// Rota inexistente: devolve o MESMO formato de erro da API (em vez do HTML padrão do Express)
app.use((req, _res, next) => {
  next(
    new AppError(`Rota ${req.method} ${req.originalUrl} não encontrada`, 404),
  );
});

/* -------------------------------------------------------------------------- */
/* TRATAMENTO GLOBAL DE EXCEÇÕES (último middleware, com 4 parâmetros)        */
/* -------------------------------------------------------------------------- */
app.use(errorHandler);

export { app };
