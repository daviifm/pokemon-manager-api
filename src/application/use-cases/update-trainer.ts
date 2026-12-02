// src/application/use-cases/update-trainer.ts
import { Trainer } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found-error';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { UpdateTrainerDTO } from '@application/dtos/trainer-dtos';

export class UpdateTrainerUseCase {
  constructor(private readonly trainerRepository: TrainerRepository) {}

  async execute(id: string, data: UpdateTrainerDTO): Promise<Trainer> {
    const existing = await this.trainerRepository.findById(id);

    if (!existing) {
      throw new NotFoundError('Treinador não encontrado');
    }

    // `with` preserva o que não mudou (inclusive perfil e hash da senha).
    const updated = existing.with({
      name: data.name,
      email: data.email,
      city: data.city,
    });

    await this.trainerRepository.update(updated);
    return updated;
  }
}
