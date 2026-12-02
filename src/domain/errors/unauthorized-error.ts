// src/domain/errors/unauthorized-error.ts
import { AppError } from './app-error';

// 401 = "NÃO AUTENTICADO": token ausente/inválido/expirado ou credenciais erradas.
// ("Quem é você?" — a pergunta não foi respondida.)
export class UnauthorizedError extends AppError {
  constructor(message = 'Não autenticado') {
    super(message, 401);
  }
}
