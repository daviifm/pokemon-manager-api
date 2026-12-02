// src/infrastructure/http/middlewares/ensure-authenticated.ts
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { TokenProvider } from '@domain/providers/token-provider';
import { TokenRepository } from '@domain/repositories/token-repository';

// Extrai o token de "Authorization: Bearer <token>". Qualquer outro formato = 401.
export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new UnauthorizedError(
      'Formato do token inválido. Use: Authorization: Bearer <token>',
    );
  }
  return token;
}

// Valida o token e preenche req.user. A ordem importa:
// 1. o token está na BLACKLIST (logout)? -> 401 "sessão encerrada";
// 2. a assinatura/validade do JWT confere? -> senão 401.
async function authenticate(
  token: string,
  req: Request,
  tokenProvider: TokenProvider,
  tokenRepository: TokenRepository,
): Promise<void> {
  if (await tokenRepository.isTokenInvalidated(token)) {
    throw new UnauthorizedError('Sessão encerrada. Faça login novamente.');
  }

  const payload = tokenProvider.verifyAccessToken(token);

  // Anexa as informações do usuário autenticado no objeto Request do Express
  req.user = { id: payload.sub, role: payload.role };
}

// Recebe o TokenProvider e o TokenRepository por parâmetro (injeção de dependência).
// A instância pronta sai de src/main/factories/make-auth-middlewares.ts.
export const createEnsureAuthenticated =
  (
    tokenProvider: TokenProvider,
    tokenRepository: TokenRepository,
  ): RequestHandler =>
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        throw new UnauthorizedError('Token JWT não fornecido');
      }
      await authenticate(token, req, tokenProvider, tokenRepository);
      next();
    } catch (error) {
      next(error);
    }
  };

// Versão "opcional": rotas públicas que mostram MAIS dados para quem está logado
// (ex: o e-mail do treinador só aparece para ele mesmo ou para o líder).
// Sem token = segue como anônimo; token presente mas inválido = 401.
export const createOptionalAuthentication =
  (
    tokenProvider: TokenProvider,
    tokenRepository: TokenRepository,
  ): RequestHandler =>
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = extractBearerToken(req);
      if (token) {
        await authenticate(token, req, tokenProvider, tokenRepository);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
