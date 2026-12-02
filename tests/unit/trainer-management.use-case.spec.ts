// tests/unit/trainer-management.use-case.spec.ts
import { DeleteTrainerUseCase } from '@application/use-cases/delete-trainer';
import { GetTrainerByIdUseCase } from '@application/use-cases/get-trainer-by-id';
import { GetTrainerTeamUseCase } from '@application/use-cases/get-trainer-team';
import { ListTrainersUseCase } from '@application/use-cases/list-trainers';
import { UpdateTrainerUseCase } from '@application/use-cases/update-trainer';
import { NotFoundError } from '@domain/errors/not-found-error';
import { makePokemon, makeTrainer } from '../helpers/factories';
import { InMemoryPokemonRepository } from '../mocks/in-memory-pokemon-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('Gestão de Treinadores (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let pokemonRepository: InMemoryPokemonRepository;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    pokemonRepository = new InMemoryPokemonRepository();
  });

  it('ListTrainers e GetTrainerById', async () => {
    const ash = makeTrainer();
    await trainerRepository.create(ash);

    await expect(new ListTrainersUseCase(trainerRepository).execute()).resolves.toHaveLength(1);
    await expect(new GetTrainerByIdUseCase(trainerRepository).execute(ash.id)).resolves.toBe(ash);
    await expect(
      new GetTrainerByIdUseCase(trainerRepository).execute('nao-existe'),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('UpdateTrainer: altera só o que veio e preserva perfil e hash da senha', async () => {
    const misty = makeTrainer({ name: 'Misty', role: 'GYM_LEADER', passwordHash: 'hashed_x' });
    await trainerRepository.create(misty);
    const sut = new UpdateTrainerUseCase(trainerRepository);

    const updated = await sut.execute(misty.id, { city: 'Cerulean City' });

    expect(updated.city).toBe('Cerulean City');
    expect(updated.name).toBe('Misty');
    expect(updated.role).toBe('GYM_LEADER');
    expect(updated.passwordHash).toBe('hashed_x');
    await expect(sut.execute('nao-existe', { city: 'X' })).rejects.toBeInstanceOf(NotFoundError);
  });

  it('DeleteTrainer: remove, e o repositório sinaliza 404 se não existir', async () => {
    const ash = makeTrainer();
    await trainerRepository.create(ash);
    const sut = new DeleteTrainerUseCase(trainerRepository);

    await sut.execute(ash.id);

    expect(trainerRepository.items).toHaveLength(0);
    await expect(sut.execute(ash.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('GetTrainerTeam: devolve o treinador e só os Pokémons dele', async () => {
    const ash = makeTrainer();
    await trainerRepository.create(ash);
    await pokemonRepository.create(makePokemon({ trainerId: ash.id }));
    await pokemonRepository.create(makePokemon({ trainerId: ash.id }));
    await pokemonRepository.create(makePokemon({ trainerId: 'outro' }));
    const sut = new GetTrainerTeamUseCase(trainerRepository, pokemonRepository);

    const { trainer, pokemons } = await sut.execute(ash.id);

    expect(trainer.id).toBe(ash.id);
    expect(pokemons).toHaveLength(2);
    await expect(sut.execute('nao-existe')).rejects.toBeInstanceOf(NotFoundError);
  });
});
