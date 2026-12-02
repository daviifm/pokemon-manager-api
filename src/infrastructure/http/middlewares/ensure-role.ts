// src/infrastructure/http/middlewares/ensure-role.ts
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { TrainerRole } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

// Guarda de rota RBAC: só passa quem tem um dos perfis listados.
// Sempre DEPOIS do ensureAuthenticated (que preenche req.user).
export const ensureRole =
  (roles: TrainerRole[]): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado');
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Acesso não autorizado para este recurso');
    }
    next();
  };

// Variação: passa se o recurso é do PRÓPRIO usuário (o id da URL é o dele)
// OU se ele tem um dos perfis listados. Ex: editar um treinador = ele mesmo ou o líder.
export const ensureSelfOrRole =
  (paramName: string, roles: TrainerRole[]): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado');
    }
    const isSelf = req.params[paramName] === req.user.id;
    if (!isSelf && !roles.includes(req.user.role)) {
      throw new ForbiddenError('Você só pode alterar os seus próprios dados');
    }
    next();
  };
