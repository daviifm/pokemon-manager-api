// tests/unit/rbac.use-case.spec.ts
// Exercícios 1 e 2 do material: promoção de perfil e "só o dono solta o Pokémon".
import { ChangeTrainerRoleUseCase } from '@application/use-cases/change-trainer-role';
import { EnsureGymLeaderUseCase } from '@application/use-cases/ensure-gym-leader';
import { ReleasePokemonUseCase } from '@application/use-cases/release-pokemon';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { makePokemon, makeTrainer } from '../helpers/factories';
import { FakeHashProvider } from '../mocks/fake-hash-provider';
import { InMemoryPokemonRepository } from '../mocks/in-memory-pokemon-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('ReleasePokemonUseCase (Unit)', () => {
  let pokemonRepository: InMemoryPokemonRepository;
  let sut: ReleasePokemonUseCase;
  const ownerId = 'ash-id';

  beforeEach(() => {
    pokemonRepository = new InMemoryPokemonRepository();
    sut = new ReleasePokemonUseCase(pokemonRepository);
  });

  it('o dono solta o próprio Pokémon: ele fica sem treinador', async () => {
    const pokemon = makePokemon({ trainerId: ownerId });
    await pokemonRepository.create(pokemon);

    const released = await sut.execute({
      captureId: pokemon.id,
      currentUserId: ownerId,
      currentUserRole: 'TRAINER',
    });

    expect(released.trainerId).toBeNull();
    expect((await pokemonRepository.findById(pokemon.id))?.trainerId).toBeNull();
  });

  it('um TRAINER não pode soltar Pokémon de outro treinador (403)', async () => {
    const pokemon = makePokemon({ trainerId: ownerId });
    await pokemonRepository.create(pokemon);

    await expect(
      sut.execute({ captureId: pokemon.id, currentUserId: 'misty-id', currentUserRole: 'TRAINER' }),
    ).rejects.toThrow('Você não tem permissão para alterar Pokémons de outro treinador');
    await expect(
      sut.execute({ captureId: pokemon.id, currentUserId: 'misty-id', currentUserRole: 'TRAINER' }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect((await pokemonRepository.findById(pokemon.id))?.trainerId).toBe(ownerId);
  });

  it('um GYM_LEADER pode soltar qualquer Pokémon', async () => {
    const pokemon = makePokemon({ trainerId: ownerId });
    await pokemonRepository.create(pokemon);

    const released = await sut.execute({
      captureId: pokemon.id,
      currentUserId: 'brock-id',
      currentUserRole: 'GYM_LEADER',
    });

    expect(released.trainerId).toBeNull();
  });

  it('soltar um Pokémon que já está livre não muda nada', async () => {
    const pokemon = makePokemon({ trainerId: null });
    await pokemonRepository.create(pokemon);

    const result = await sut.execute({
      captureId: pokemon.id,
      currentUserId: 'brock-id',
      currentUserRole: 'GYM_LEADER',
    });

    expect(result.trainerId).toBeNull();
  });

  it('Pokémon inexistente → 404', async () => {
    await expect(
      sut.execute({ captureId: 'nao-existe', currentUserId: ownerId, currentUserRole: 'TRAINER' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('ChangeTrainerRoleUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: ChangeTrainerRoleUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new ChangeTrainerRoleUseCase(trainerRepository);
  });

  it('promove um treinador a GYM_LEADER mantendo os demais dados', async () => {
    const misty = makeTrainer({ name: 'Misty' });
    await trainerRepository.create(misty);

    const updated = await sut.execute({
      targetId: misty.id,
      newRole: 'GYM_LEADER',
      currentUserId: 'brock-id',
    });

    expect(updated.role).toBe('GYM_LEADER');
    expect(updated.isGymLeader).toBe(true);
    expect(updated.passwordHash).toBe(misty.passwordHash);
    expect((await trainerRepository.findById(misty.id))?.role).toBe('GYM_LEADER');
  });

  it('não permite alterar o próprio perfil (evita ficar sem administrador)', async () => {
    const brock = makeTrainer({ role: 'GYM_LEADER' });
    await trainerRepository.create(brock);

    await expect(
      sut.execute({ targetId: brock.id, newRole: 'TRAINER', currentUserId: brock.id }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('treinador alvo inexistente → 404', async () => {
    await expect(
      sut.execute({ targetId: 'nao-existe', newRole: 'GYM_LEADER', currentUserId: 'brock-id' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('EnsureGymLeaderUseCase (Unit)', () => {
  it('cria o primeiro líder com senha hasheada, e não duplica na segunda vez', async () => {
    const trainerRepository = new InMemoryTrainerRepository();
    const sut = new EnsureGymLeaderUseCase(trainerRepository, new FakeHashProvider());
    const seed = {
      name: 'Brock',
      email: 'brock@pewter.com',
      city: 'Pewter',
      password: 'onix12345',
    };

    await expect(sut.execute(seed)).resolves.toBe('created');
    await expect(sut.execute(seed)).resolves.toBe('already-exists');

    expect(trainerRepository.items).toHaveLength(1);
    expect(trainerRepository.items[0].role).toBe('GYM_LEADER');
    expect(trainerRepository.items[0].passwordHash).toBe('hashed_onix12345');
  });
});
