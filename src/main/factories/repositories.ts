// src/main/factories/repositories.ts
// Composition Root dos repositórios: escolhe a implementação concreta conforme
// DB_DRIVER (prisma | pg | memory). Os Use Cases só enxergam as interfaces.
// Em NODE_ENV=test usamos sempre a memória (testes não dependem de banco).
import { PokemonRepository } from '@domain/repositories/pokemon-repository';
import { TokenRepository } from '@domain/repositories/token-repository';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/in-memory-pokemon-repository';
import { InMemoryTokenRepository } from '@infrastructure/database/in-memory/in-memory-token-repository';
import { InMemoryTrainerRepository } from '@infrastructure/database/in-memory/in-memory-trainer-repository';
import { PgPokemonRepository } from '@infrastructure/database/pg/pg-pokemon-repository';
import { PgTokenRepository } from '@infrastructure/database/pg/pg-token-repository';
import { PgTrainerRepository } from '@infrastructure/database/pg/pg-trainer-repository';
import { PrismaPokemonRepository } from '@infrastructure/database/prisma/repositories/prisma-pokemon-repository';
import { PrismaTokenRepository } from '@infrastructure/database/prisma/repositories/prisma-token.repository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/repositories/prisma-trainer-repository';

import { env } from '@infrastructure/config/env';

export type DbDriver = 'prisma' | 'pg' | 'memory';

// O valor já chega validado pelo Zod (src/infrastructure/config/env.ts).
// Nos testes, o .env.test define DB_DRIVER=memory; no CI, o workflow usa prisma.
export function resolveDbDriver(): DbDriver {
  return env.DB_DRIVER;
}

interface Repositories {
  pokemonRepository: PokemonRepository;
  trainerRepository: TrainerRepository;
  tokenRepository: TokenRepository;
}

// Singleton: pokémons e treinadores compartilham o mesmo "banco" (importante na memória).
let cached: Repositories | undefined;

export function makeRepositories(): Repositories {
  if (cached) return cached;

  switch (resolveDbDriver()) {
    case 'pg':
      cached = {
        pokemonRepository: new PgPokemonRepository(),
        trainerRepository: new PgTrainerRepository(),
        tokenRepository: new PgTokenRepository(),
      };
      break;
    case 'memory': {
      const pokemonRepository = new InMemoryPokemonRepository();
      cached = {
        pokemonRepository,
        trainerRepository: new InMemoryTrainerRepository(pokemonRepository),
        tokenRepository: new InMemoryTokenRepository(),
      };
      break;
    }
    default:
      cached = {
        pokemonRepository: new PrismaPokemonRepository(),
        trainerRepository: new PrismaTrainerRepository(),
        tokenRepository: new PrismaTokenRepository(),
      };
  }
  return cached;
}
