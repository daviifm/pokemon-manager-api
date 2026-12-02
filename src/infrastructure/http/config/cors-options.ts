// src/infrastructure/http/config/cors-options.ts
import { Request } from 'express';
import { CorsOptions, CorsOptionsDelegate } from 'cors';
import { AppError } from '@domain/errors/app-error';
import { env } from '@infrastructure/config/env';

// Whitelist de origens autorizadas (ex: http://localhost:3000). Aceita várias,
// separadas por vírgula, na variável FRONTEND_URL.
const allowedOrigins = env.FRONTEND_URL;

const baseOptions: CorsOptions = {
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// Mesma ideia do material (origin + callback), na forma "delegate", que recebe a
// requisição inteira. Precisamos dela para liberar a PRÓPRIA origem da API: o
// navegador envia o cabeçalho Origin até em POSTs do Swagger em /api/docs, e sem
// isso o "Try it out" de login seria bloqueado pelo CORS.
export const corsOptions: CorsOptionsDelegate<Request> = (req, callback) => {
  const origin = req.header('Origin');
  const ownOrigin = `${req.protocol}://${req.get('host')}`;

  // Permite chamadas sem origin (curl, Postman, mobile), da própria API ou da whitelist
  if (!origin || origin === ownOrigin || allowedOrigins.includes(origin)) {
    return callback(null, { ...baseOptions, origin: true });
  }

  // AppError (e não Error) para o errorHandler responder 403 em vez de 500.
  return callback(
    new AppError('Origem não permitida pela política de CORS.', 403),
  );
};
