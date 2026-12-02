// src/application/use-cases/release-pokemon.ts
import { Pokemon } from '@domain/entities/pokemon';
import { TrainerRole } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { PokemonRepository } from '@domain/repositories/pokemon-repository';

export interface ReleasePokemonInput {
  captureId: string; // id do Pokémon capturado
  currentUserId: string; // vindos do token (req.user), nunca do corpo
  currentUserRole: TrainerRole;
}

// "Soltar" = o Pokémon sai do time e volta a ser selvagem (trainerId = null).
// O registro continua existindo, como já acontece quando um treinador é removido.
export class ReleasePokemonUseCase {
  constructor(private readonly pokemonRepository: PokemonRepository) {}

  async execute({
    captureId,
    currentUserId,
    currentUserRole,
  }: ReleasePokemonInput): Promise<Pokemon> {
    const pokemon = await this.pokemonRepository.findById(captureId);

    if (!pokemon) {
      throw new NotFoundError('Pokémon não encontrado');
    }

    // Treinador comum só solta o que é DELE. O líder de ginásio solta qualquer um.
    if (
      currentUserRole !== 'GYM_LEADER' &&
      pokemon.trainerId !== currentUserId
    ) {
      throw new ForbiddenError(
        'Você não tem permissão para alterar Pokémons de outro treinador',
      );
    }

    if (pokemon.trainerId === null) {
      return pokemon; // já está livre: nada a fazer
    }

    const released = pokemon.with({ trainerId: null });
    await this.pokemonRepository.update(released);
    return released;
  }
}
