// src/application/use-cases/search-pokedex.ts
import { NotFoundError } from '@domain/errors/not-found-error';
import {
  ExternalPokemonDetails,
  IPokeApiGateway,
} from '@domain/providers/poke-api-gateway';

// Consulta DIRETO na PokéAPI (via Gateway), sem tocar no banco.
// Serve para o cliente "olhar a Pokédex" antes de decidir capturar.
export class SearchPokedexUseCase {
  constructor(private readonly pokemonGateway: IPokeApiGateway) {}

  async execute(name: string): Promise<ExternalPokemonDetails> {
    const details = await this.pokemonGateway.findByName(name);

    if (!details) {
      throw new NotFoundError(
        'Pokémon não encontrado na base oficial da PokeAPI',
      );
    }

    return details;
  }
}
