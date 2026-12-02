// tests/unit/pokemon-catalog.use-case.spec.ts
import { DeletePokemonUseCase } from '@application/use-cases/delete-pokemon';
import { GetPokemonByIdUseCase } from '@application/use-cases/get-pokemon-by-id';
import { GetPokemonStatsUseCase } from '@application/use-cases/get-pokemon-stats';
import { ListPokemonsUseCase } from '@application/use-cases/list-pokemons';
import { SearchPokedexUseCase } from '@application/use-cases/search-pokedex';
import { SearchPokemonsByNameUseCase } from '@application/use-cases/search-pokemons-by-name';
import { UpdatePokemonLevelUseCase } from '@application/use-cases/update-pokemon-level';
import { UpdatePokemonUseCase } from '@application/use-cases/update-pokemon';
import { ConflictError } from '@domain/errors/conflict-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { ValidationError } from '@domain/errors/validation-error';
import { makePokemon } from '../helpers/factories';
import { FakePokeApiGateway } from '../mocks/fake-poke-api-gateway';
import { InMemoryPokemonRepository } from '../mocks/in-memory-pokemon-repository';

const BULBASAUR = {
  pokedexNumber: 1,
  name: 'bulbasaur',
  types: ['grass', 'poison'],
  baseStats: { hp: 45, attack: 49, defense: 49, specialAttack: 65, specialDefense: 65, speed: 45 },
};

describe('Catálogo de Pokémons (Unit)', () => {
  let repository: InMemoryPokemonRepository;

  beforeEach(() => {
    repository = new InMemoryPokemonRepository();
  });

  it('ListPokemons: devolve a página pedida e o total geral no meta', async () => {
    for (let i = 0; i < 5; i++) await repository.create(makePokemon());
    const sut = new ListPokemonsUseCase(repository);

    const result = await sut.execute({ minLevel: 1, maxLevel: 100, page: 2, limit: 2 });

    expect(result.data).toHaveLength(2);
    expect(result.meta).toEqual({ page: 2, limit: 2, total: 5 });
  });

  it('SearchPokemonsByName: busca parcial ignorando maiúsculas', async () => {
    await repository.create(makePokemon({ name: 'pikachu' }));
    await repository.create(makePokemon(BULBASAUR));
    const sut = new SearchPokemonsByNameUseCase(repository);

    const found = await sut.execute('PIKA');

    expect(found.map((p) => p.name)).toEqual(['pikachu']);
  });

  it('GetPokemonById: encontra pelo id e lança 404 se não existir', async () => {
    const pokemon = makePokemon();
    await repository.create(pokemon);
    const sut = new GetPokemonByIdUseCase(repository);

    await expect(sut.execute(pokemon.id)).resolves.toBe(pokemon);
    await expect(sut.execute('nao-existe')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('UpdatePokemon (PUT): troca nível e treinador', async () => {
    const pokemon = makePokemon({ trainerId: 'ash-id' });
    await repository.create(pokemon);
    const sut = new UpdatePokemonUseCase(repository);

    const updated = await sut.execute(pokemon.id, { level: 30, trainerId: 'misty-id' });

    expect(updated.level).toBe(30);
    expect(updated.trainerId).toBe('misty-id');
  });

  it('UpdatePokemon (PUT): respeita a regra dos 6 ao trocar de treinador', async () => {
    for (let i = 0; i < 6; i++) await repository.create(makePokemon({ trainerId: 'misty-id' }));
    const pokemon = makePokemon({ trainerId: 'ash-id' });
    await repository.create(pokemon);
    const sut = new UpdatePokemonUseCase(repository);

    await expect(
      sut.execute(pokemon.id, { level: 30, trainerId: 'misty-id' }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('UpdatePokemon (PUT): manter o mesmo treinador não conta como troca', async () => {
    for (let i = 0; i < 5; i++) await repository.create(makePokemon({ trainerId: 'ash-id' }));
    const pokemon = makePokemon({ trainerId: 'ash-id' });
    await repository.create(pokemon); // time com 6

    const updated = await new UpdatePokemonUseCase(repository).execute(pokemon.id, {
      level: 50,
      trainerId: 'ash-id',
    });

    expect(updated.level).toBe(50);
  });

  it('UpdatePokemon (PUT): 404 se o Pokémon não existir', async () => {
    await expect(
      new UpdatePokemonUseCase(repository).execute('nao-existe', { level: 5, trainerId: null }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('UpdatePokemonLevel (PATCH): atualiza só o nível e valida a faixa 1–100', async () => {
    const pokemon = makePokemon({ level: 10, trainerId: 'ash-id' });
    await repository.create(pokemon);
    const sut = new UpdatePokemonLevelUseCase(repository);

    const updated = await sut.execute(pokemon.id, 36);

    expect(updated.level).toBe(36);
    expect(updated.trainerId).toBe('ash-id');
    expect((await repository.findById(pokemon.id))?.level).toBe(36);
    await expect(sut.execute(pokemon.id, 101)).rejects.toBeInstanceOf(ValidationError);
    await expect(sut.execute('nao-existe', 5)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('DeletePokemon: remove e lança 404 se não existir', async () => {
    const pokemon = makePokemon();
    await repository.create(pokemon);
    const sut = new DeletePokemonUseCase(repository);

    await sut.execute(pokemon.id);

    expect(repository.items).toHaveLength(0);
    await expect(sut.execute(pokemon.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('GetPokemonStats: Pokémon de tipo duplo conta nos dois tipos', async () => {
    await repository.create(makePokemon()); // electric
    await repository.create(makePokemon(BULBASAUR)); // grass + poison
    const sut = new GetPokemonStatsUseCase(repository);

    const stats = await sut.execute();

    expect(stats).toEqual({
      totalPokemons: 2,
      typesCount: { electric: 1, grass: 1, poison: 1 },
    });
  });

  it('SearchPokedex: consulta a PokéAPI sem salvar nada, e 404 se não existir', async () => {
    const gateway = new FakePokeApiGateway();
    const sut = new SearchPokedexUseCase(gateway);

    const details = await sut.execute('pikachu');

    expect(details.pokedexNumber).toBe(25);
    expect(repository.items).toHaveLength(0);
    await expect(sut.execute('missingno')).rejects.toBeInstanceOf(NotFoundError);
  });
});
