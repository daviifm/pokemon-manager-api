// src/application/use-cases/register-trainer.ts
import { randomUUID } from 'node:crypto';
import { Trainer } from '@domain/entities/trainer';
import { ConflictError } from '@domain/errors/conflict-error';
import { HashProvider } from '@domain/providers/hash-provider';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { RegisterTrainerDTO } from '@application/dtos/trainer-dtos';

export class RegisterTrainerUseCase {
  constructor(
    private readonly trainerRepository: TrainerRepository,
    private readonly hashProvider: HashProvider,
  ) {}

  async execute(data: RegisterTrainerDTO): Promise<Trainer> {
    // Checagem amigável; a constraint UNIQUE do banco continua como última barreira
    // (corrida entre dois cadastros simultâneos => P2002/23505 => 409).
    const existing = await this.trainerRepository.findByEmail(data.email);
    if (existing) {
      throw new ConflictError(
        'Já existe um Treinador cadastrado com este e-mail.',
      );
    }

    // A senha em texto puro morre aqui: só o hash segue para o banco.
    const passwordHash = await this.hashProvider.generateHash(data.password);

    const trainer = new Trainer({
      id: randomUUID(),
      name: data.name,
      email: data.email,
      city: data.city,
      role: 'TRAINER', // fixo: ninguém se autopromove a líder de ginásio
      passwordHash,
    });

    await this.trainerRepository.create(trainer);
    return trainer;
  }
}
