// src/main/factories/make-trainer-controller.ts
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { ChangeTrainerRoleUseCase } from '@application/use-cases/change-trainer-role';
import { CreatePokemonUseCase } from '@application/use-cases/create-pokemon';
import { DeleteTrainerUseCase } from '@application/use-cases/delete-trainer';
import { GetTrainerByIdUseCase } from '@application/use-cases/get-trainer-by-id';
import { GetTrainerTeamUseCase } from '@application/use-cases/get-trainer-team';
import { ListTrainersUseCase } from '@application/use-cases/list-trainers';
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { UpdateTrainerUseCase } from '@application/use-cases/update-trainer';
import { TrainerController } from '@infrastructure/http/controllers/trainer-controller';
import { makePokemonGateway } from './gateway';
import { makeHashProvider } from './providers';
import { makeRepositories } from './repositories';

export function makeTrainerController(): TrainerController {
  const { trainerRepository, pokemonRepository } = makeRepositories();
  const createPokemon = new CreatePokemonUseCase(
    pokemonRepository,
    makePokemonGateway(),
  );

  return new TrainerController(
    new RegisterTrainerUseCase(trainerRepository, makeHashProvider()),
    new ListTrainersUseCase(trainerRepository),
    new GetTrainerByIdUseCase(trainerRepository),
    new UpdateTrainerUseCase(trainerRepository),
    new DeleteTrainerUseCase(trainerRepository),
    new CapturePokemonUseCase(trainerRepository, createPokemon),
    new GetTrainerTeamUseCase(trainerRepository, pokemonRepository),
    new ChangeTrainerRoleUseCase(trainerRepository),
  );
}
