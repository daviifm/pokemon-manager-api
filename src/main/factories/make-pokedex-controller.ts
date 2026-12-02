// src/main/factories/make-pokedex-controller.ts
import { SearchPokedexUseCase } from '@application/use-cases/search-pokedex';
import { PokedexController } from '@infrastructure/http/controllers/pokedex-controller';
import { makePokemonGateway } from './gateway';

export function makePokedexController(): PokedexController {
  return new PokedexController(new SearchPokedexUseCase(makePokemonGateway()));
}
