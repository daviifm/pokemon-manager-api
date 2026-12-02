// src/application/use-cases/get-trainer-team.ts
import { MAX_LEVEL, MIN_LEVEL, Pokemon } from '@domain/entities/pokemon';
import { MAX_TEAM_SIZE, Trainer } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found-error';
import { PokemonRepository } from '@domain/repositories/pokemon-repository';
import { TrainerRepository } from '@domain/repositories/trainer-repository';

export interface TrainerTeam {
  trainer: Trainer;
  pokemons: Pokemon[];
}

export class GetTrainerTeamUseCase {
  constructor(
    private readonly trainerRepository: TrainerRepository,
    private readonly pokemonRepository: PokemonRepository,
  ) {}

  async execute(trainerId: string): Promise<TrainerTeam> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado');
    }

    // Reaproveita a listagem com filtro por treinador. O time tem no máximo 6.
    const { items } = await this.pokemonRepository.findAll({
      trainerId,
      minLevel: MIN_LEVEL,
      maxLevel: MAX_LEVEL,
      page: 1,
      limit: MAX_TEAM_SIZE,
    });

    return { trainer, pokemons: items };
  }
}
