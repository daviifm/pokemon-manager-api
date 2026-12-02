// src/application/use-cases/get-current-user.ts
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { TrainerRepository } from '@domain/repositories/trainer-repository';

// Perfil de quem está logado (o id vem do token). A saída passa pelo presenter,
// que nunca expõe a senha nem o hash.
export class GetCurrentUserUseCase {
  constructor(private readonly trainerRepository: TrainerRepository) {}

  async execute(userId: string): Promise<Trainer> {
    const trainer = await this.trainerRepository.findById(userId);

    // Token válido de um treinador que foi apagado: a sessão não vale mais.
    if (!trainer) {
      throw new UnauthorizedError('Sessão inválida. Faça login novamente.');
    }

    return trainer;
  }
}
