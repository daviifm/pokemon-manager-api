// tests/unit/team-limit.use-case.spec.ts
// Regra de negócio principal da especificação: um treinador tem no máximo 6 Pokémons.
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { CreatePokemonUseCase } from '@application/use-cases/create-pokemon';
import { ensureTeamHasRoom } from '@application/use-cases/ensure-team-has-room';
import { MAX_TEAM_SIZE } from '@domain/entities/trainer';
import { ConflictError } from '@domain/errors/conflict-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { ValidationError } from '@domain/errors/validation-error';
import { makePokemon, makeTrainer } from '../helpers/factories';
import { FakePokeApiGateway } from '../mocks/fake-poke-api-gateway';
import { InMemoryPokemonRepository } from '../mocks/in-memory-pokemon-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('Limite de 6 Pokémons no time (Unit)', () => {
  let pokemonRepository: InMemoryPokemonRepository;
  let trainerRepository: InMemoryTrainerRepository;
  let gateway: FakePokeApiGateway;
  let createPokemon: CreatePokemonUseCase;
  let sut: CapturePokemonUseCase;

  beforeEach(() => {
    pokemonRepository = new InMemoryPokemonRepository();
    trainerRepository = new InMemoryTrainerRepository();
    gateway = new FakePokeApiGateway();
    createPokemon = new CreatePokemonUseCase(pokemonRepository, gateway);
    sut = new CapturePokemonUseCase(trainerRepository, createPokemon);
  });

  it('deve permitir capturar até o 6º Pokémon', async () => {
    // Arrange: treinador com 5 Pokémons
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);
    for (let i = 0; i < MAX_TEAM_SIZE - 1; i++) {
      await pokemonRepository.create(makePokemon({ trainerId: trainer.id }));
    }

    // Act: captura o 6º
    const pokemon = await sut.execute(trainer.id, { name: 'pikachu', level: 5 });

    // Assert
    expect(pokemon.trainerId).toBe(trainer.id);
    expect(await pokemonRepository.countByTrainerId(trainer.id)).toBe(MAX_TEAM_SIZE);
  });

  it('deve lançar ConflictError ao tentar capturar o 7º Pokémon', async () => {
    // Arrange: time cheio
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await pokemonRepository.create(makePokemon({ trainerId: trainer.id }));
    }

    // Act & Assert
    await expect(sut.execute(trainer.id, { name: 'pikachu', level: 5 })).rejects.toThrow(
      'O treinador já possui o limite máximo de 6 Pokémons em seu time',
    );
    await expect(sut.execute(trainer.id, { name: 'pikachu', level: 5 })).rejects.toBeInstanceOf(
      ConflictError,
    );

    // Nada foi salvo além dos 6
    expect(pokemonRepository.items).toHaveLength(MAX_TEAM_SIZE);
  });

  it('não deve contar Pokémons de outros treinadores no limite', async () => {
    const ash = makeTrainer();
    const misty = makeTrainer({ name: 'Misty' });
    await trainerRepository.create(ash);
    await trainerRepository.create(misty);
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await pokemonRepository.create(makePokemon({ trainerId: misty.id }));
    }

    const pokemon = await sut.execute(ash.id, { name: 'bulbasaur', level: 5 });

    expect(pokemon.trainerId).toBe(ash.id);
  });

  it('deve lançar NotFoundError se o treinador não existir', async () => {
    await expect(
      sut.execute('3fa85f64-5717-4562-b3fc-2c963f66afa6', { name: 'pikachu', level: 5 }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('ensureTeamHasRoom: passa com time incompleto e falha com time cheio', async () => {
    const trainer = makeTrainer();
    await expect(ensureTeamHasRoom(pokemonRepository, trainer.id)).resolves.toBeUndefined();

    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await pokemonRepository.create(makePokemon({ trainerId: trainer.id }));
    }
    await expect(ensureTeamHasRoom(pokemonRepository, trainer.id)).rejects.toBeInstanceOf(
      ConflictError,
    );
  });
});

describe('CreatePokemonUseCase (Unit)', () => {
  let pokemonRepository: InMemoryPokemonRepository;
  let gateway: FakePokeApiGateway;
  let sut: CreatePokemonUseCase;

  beforeEach(() => {
    pokemonRepository = new InMemoryPokemonRepository();
    gateway = new FakePokeApiGateway();
    sut = new CreatePokemonUseCase(pokemonRepository, gateway);
  });

  it('deve montar o Pokémon com os dados oficiais da PokéAPI', async () => {
    const pokemon = await sut.execute({ name: 'Bulbasaur', level: 7 });

    expect(gateway.calls).toEqual(['Bulbasaur']); // consultou a PokéAPI (spy)
    expect(pokemon.name).toBe('bulbasaur');
    expect(pokemon.types).toEqual(['grass', 'poison']);
    expect(pokemon.baseStats.total).toBe(318);
    expect(pokemon.level).toBe(7);
    expect(pokemon.trainerId).toBeNull(); // sem treinador = selvagem
    expect(pokemonRepository.items).toHaveLength(1);
  });

  it('deve lançar NotFoundError se a espécie não existir na PokéAPI', async () => {
    await expect(sut.execute({ name: 'missingno', level: 5 })).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(pokemonRepository.items).toHaveLength(0);
  });

  it('deve lançar ValidationError se o tipo informado não for da espécie', async () => {
    await expect(sut.execute({ name: 'pikachu', level: 5, type: 'fire' })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('deve aceitar o tipo informado quando ele é da espécie', async () => {
    const pokemon = await sut.execute({ name: 'bulbasaur', level: 5, type: 'poison' });
    expect(pokemon.types).toContain('poison');
  });
});
