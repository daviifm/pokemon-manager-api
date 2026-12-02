// src/main/factories/make-me-controller.ts
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { CreatePokemonUseCase } from '@application/use-cases/create-pokemon';
import { GetTrainerTeamUseCase } from '@application/use-cases/get-trainer-team';
import { ReleasePokemonUseCase } from '@application/use-cases/release-pokemon';
import { MeController } from '@infrastructure/http/controllers/me-controller';
import { makePokemonGateway } from './gateway';
import { makeRepositories } from './repositories';

export function makeMeController(): MeController {
  const { trainerRepository, pokemonRepository } = makeRepositories();
  const createPokemon = new CreatePokemonUseCase(
    pokemonRepository,
    makePokemonGateway(),
  );

  return new MeController(
    new GetTrainerTeamUseCase(trainerRepository, pokemonRepository),
    new CapturePokemonUseCase(trainerRepository, createPokemon),
    new ReleasePokemonUseCase(pokemonRepository),
  );
}
