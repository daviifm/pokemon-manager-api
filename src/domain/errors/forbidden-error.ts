// src/domain/errors/forbidden-error.ts
import { AppError } from './app-error';

// 403 = "NÃO AUTORIZADO": sabemos quem você é, mas seu perfil/posse não permite.
// ("Aonde você pode ir?" — não aqui.)
export class ForbiddenError extends AppError {
  constructor(message = 'Acesso não autorizado para este recurso') {
    super(message, 403);
  }
}
