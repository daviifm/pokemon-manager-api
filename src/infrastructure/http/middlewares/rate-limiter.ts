// src/infrastructure/http/middlewares/rate-limiter.ts
import rateLimit from 'express-rate-limit';
import { env } from '@infrastructure/config/env';

// Limitador global para rotas gerais da API
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Janela de 15 minutos
  limit: env.API_RATE_LIMIT_MAX, // Padrão: 100 requisições por IP por janela
  standardHeaders: true, // Retorna headers 'RateLimit-*'
  legacyHeaders: false,
  message: {
    status: 'error',
    statusCode: 429,
    message:
      'Muitas requisições originadas deste IP. Tente novamente em 15 minutos.',
  },
});

// Limitador estrito para rotas sensíveis (Login / Renovação de token)
export const authRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // Janela de 5 minutos
  limit: env.AUTH_RATE_LIMIT_MAX, // Padrão: apenas 5 tentativas antes de bloquear
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    statusCode: 429,
    message: 'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
  },
});
