// src/main/factories/make-pokemon-controller.ts
import { CreatePokemonUseCase } from '@application/use-cases/create-pokemon';
import { DeletePokemonUseCase } from '@application/use-cases/delete-pokemon';
import { GetPokemonByIdUseCase } from '@application/use-cases/get-pokemon-by-id';
import { GetPokemonStatsUseCase } from '@application/use-cases/get-pokemon-stats';
import { ListPokemonsUseCase } from '@application/use-cases/list-pokemons';
import { SearchPokemonsByNameUseCase } from '@application/use-cases/search-pokemons-by-name';
import { UpdatePokemonLevelUseCase } from '@application/use-cases/update-pokemon-level';
import { UpdatePokemonUseCase } from '@application/use-cases/update-pokemon';
import { PokemonController } from '@infrastructure/http/controllers/pokemon-controller';
import { makePokemonGateway } from './gateway';
import { makeRepositories } from './repositories';

export function makePokemonController(): PokemonController {
  const { pokemonRepository } = makeRepositories();
  const gateway = makePokemonGateway();

  return new PokemonController(
    new CreatePokemonUseCase(pokemonRepository, gateway),
    new ListPokemonsUseCase(pokemonRepository),
    new SearchPokemonsByNameUseCase(pokemonRepository),
    new GetPokemonByIdUseCase(pokemonRepository),
    new UpdatePokemonUseCase(pokemonRepository),
    new UpdatePokemonLevelUseCase(pokemonRepository),
    new DeletePokemonUseCase(pokemonRepository),
    new GetPokemonStatsUseCase(pokemonRepository),
  );
}
