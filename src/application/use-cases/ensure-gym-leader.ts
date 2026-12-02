// src/application/use-cases/ensure-gym-leader.ts
import { randomUUID } from 'node:crypto';
import { Trainer } from '@domain/entities/trainer';
import { HashProvider } from '@domain/providers/hash-provider';
import { TrainerRepository } from '@domain/repositories/trainer-repository';

export interface GymLeaderSeed {
  name: string;
  email: string;
  city: string;
  password: string;
}

// Problema do "ovo e a galinha": só um GYM_LEADER promove outros, mas o primeiro
// precisa vir de algum lugar. Na subida do servidor, se ADMIN_EMAIL/ADMIN_PASSWORD
// estiverem no .env e esse e-mail ainda não existir, ele é criado como líder.
export class EnsureGymLeaderUseCase {
  constructor(
    private readonly trainerRepository: TrainerRepository,
    private readonly hashProvider: HashProvider,
  ) {}

  async execute(seed: GymLeaderSeed): Promise<'created' | 'already-exists'> {
    const existing = await this.trainerRepository.findByEmail(seed.email);
    if (existing) return 'already-exists';

    const leader = new Trainer({
      id: randomUUID(),
      name: seed.name,
      email: seed.email,
      city: seed.city,
      role: 'GYM_LEADER',
      passwordHash: await this.hashProvider.generateHash(seed.password),
    });

    await this.trainerRepository.create(leader);
    return 'created';
  }
}
