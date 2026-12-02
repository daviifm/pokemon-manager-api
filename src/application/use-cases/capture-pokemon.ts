// src/application/use-cases/capture-pokemon.ts
import { Pokemon } from '@domain/entities/pokemon';
import { NotFoundError } from '@domain/errors/not-found-error';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { CreatePokemonUseCase } from './create-pokemon';

export interface CapturePokemonDTO {
  name: string;
  level: number;
}

// Captura = "criar um Pokémon já dentro do time de um treinador".
// 1. Confere se o treinador existe (404 claro, em vez de depender da FK do banco);
// 2. Reaproveita o CreatePokemonUseCase, que consulta a PokéAPI (imagem, status
//    base, tipos), aplica a regra dos 6 e salva a captura associada ao treinador.
export class CapturePokemonUseCase {
  constructor(
    private readonly trainerRepository: TrainerRepository,
    private readonly createPokemon: CreatePokemonUseCase,
  ) {}

  async execute(trainerId: string, data: CapturePokemonDTO): Promise<Pokemon> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado');
    }

    return this.createPokemon.execute({
      name: data.name,
      level: data.level,
      trainerId: trainer.id,
    });
  }
}
