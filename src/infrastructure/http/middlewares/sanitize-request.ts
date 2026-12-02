// src/infrastructure/http/middlewares/sanitize-request.ts
import { NextFunction, Request, Response } from 'express';
import mongoSanitize from 'express-mongo-sanitize';

// Campos que NUNCA são exibidos e vão direto para o hash: não os alteramos, senão
// uma senha com "<" ou "on...=" seria modificada em silêncio.
const SKIP_KEYS = new Set(['password']);

/**
 * Remove tags HTML e atributos inline maliciosos de strings.
 */
function sanitizeString(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove blocos <script>
    .replace(/<[^>]+>/g, '') // Remove tags HTML remanescentes
    .replace(/javascript:/gi, '') // Remove esquemas de pseudo-protocolo
    .replace(/on\w+\s*=/gi, ''); // Remove eventos inline como onload=, onerror=
}

/**
 * Percorre recursivamente o objeto/array aplicando a assepsia de strings.
 */
function deepSanitize(target: unknown): unknown {
  if (typeof target === 'string') {
    return sanitizeString(target);
  }

  if (Array.isArray(target)) {
    return target.map(deepSanitize);
  }

  if (target !== null && typeof target === 'object') {
    const sanitizedObj: Record<string, unknown> = {};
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
function noSqlSanitize<T>(target: T): T {
  if (target !== null && typeof target === 'object') {
    mongoSanitize.sanitize(target as Record<string, unknown>, {
      replaceWith: '_',
    });
  }
  return target;
}

/**
 * Middleware composto de sanitização profunda (NoSQL + XSS) em body, query e params.
 */
export const sanitizeRequest = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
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
    req.params = deepSanitize(
      noSqlSanitize({ ...req.params }),
    ) as typeof req.params;
  }

  next();
};
