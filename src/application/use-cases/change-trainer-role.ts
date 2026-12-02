// src/application/use-cases/change-trainer-role.ts
import { Trainer, TrainerRole } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { TrainerRepository } from '@domain/repositories/trainer-repository';

export interface ChangeTrainerRoleInput {
  targetId: string;
  newRole: TrainerRole;
  currentUserId: string;
}

// Quem pode chamar (só GYM_LEADER) é decidido na borda, pelo ensureRole.
// Aqui fica a regra de negócio da troca em si.
export class ChangeTrainerRoleUseCase {
  constructor(private readonly trainerRepository: TrainerRepository) {}

  async execute({
    targetId,
    newRole,
    currentUserId,
  }: ChangeTrainerRoleInput): Promise<Trainer> {
    // Evita que o único líder se rebaixe sem querer e o sistema fique sem admin.
    if (targetId === currentUserId) {
      throw new ForbiddenError(
        'Você não pode alterar o seu próprio perfil de acesso',
      );
    }

    const trainer = await this.trainerRepository.findById(targetId);
    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado');
    }

    const updated = trainer.with({ role: newRole });
    await this.trainerRepository.update(updated);
    return updated;
  }
}
