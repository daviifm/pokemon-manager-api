// tests/unit/domain-entities.spec.ts
// Invariantes do domínio: nenhum Pokémon ou Treinador inválido consegue existir.
import { Pokemon } from '@domain/entities/pokemon';
import { Trainer } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app-error';
import { ConflictError } from '@domain/errors/conflict-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { NotFoundError } from '@domain/errors/not-found-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { ValidationError } from '@domain/errors/validation-error';
import { BaseStats } from '@domain/value-objects/base-stats';
import { isPokemonType } from '@domain/value-objects/pokemon-type';
import { makePokemon, makeTrainer } from '../helpers/factories';

const STATS = { hp: 35, attack: 55, defense: 40, specialAttack: 50, specialDefense: 50, speed: 90 };

describe('BaseStats (Value Object)', () => {
  it('calcula o BST (soma dos status base) e serializa com o total', () => {
    const stats = new BaseStats(STATS);
    expect(stats.total).toBe(320);
    expect(stats.toJSON()).toEqual({ ...STATS, total: 320 });
  });

  it.each([0, 256, 10.5])('recusa status fora de 1–255 ou não inteiro (%p)', (value) => {
    expect(() => new BaseStats({ ...STATS, speed: value })).toThrow(ValidationError);
  });
});

describe('PokemonType', () => {
  it('reconhece só os 18 tipos oficiais', () => {
    expect(isPokemonType('fairy')).toBe(true);
    expect(isPokemonType('digimon')).toBe(false);
  });
});

describe('Pokemon (Entidade)', () => {
  it('cria um Pokémon válido com valores padrão', () => {
    const pokemon = makePokemon();
    expect(pokemon.trainerId).toBeNull();
    expect(pokemon.spriteUrl).toBeNull();
    expect(pokemon.baseStats.total).toBe(320);
  });

  it.each([
    ['id vazio', { id: '' }],
    ['número da Pokédex inválido', { pokedexNumber: 0 }],
    ['nome vazio', { name: '  ' }],
    ['nível 0', { level: 0 }],
    ['nível 101', { level: 101 }],
    ['sem tipos', { types: [] }],
    ['três tipos', { types: ['fire', 'water', 'grass'] }],
    ['tipos repetidos', { types: ['fire', 'fire'] }],
    ['tipo inexistente', { types: ['digimon'] }],
    ['peso negativo', { weight: -1 }],
  ])('recusa %s', (_label, overrides) => {
    expect(() =>
      makePokemon(overrides as Partial<ConstructorParameters<typeof Pokemon>[0]>),
    ).toThrow(ValidationError);
  });

  it('with() gera uma NOVA instância, revalidada, preservando o resto', () => {
    const pokemon = makePokemon({ trainerId: 'ash-id', weight: 60 });

    const leveled = pokemon.with({ level: 50 });
    const released = pokemon.with({ trainerId: null });

    expect(leveled).not.toBe(pokemon);
    expect(leveled.level).toBe(50);
    expect(leveled.trainerId).toBe('ash-id');
    expect(leveled.weight).toBe(60);
    expect(released.trainerId).toBeNull();
    expect(pokemon.level).toBe(10); // original intacto (imutável)
    expect(() => pokemon.with({ level: 0 })).toThrow(ValidationError);
  });
});

describe('Trainer (Entidade)', () => {
  it('normaliza o e-mail e assume perfil TRAINER por padrão', () => {
    const trainer = new Trainer({
      id: '1',
      name: ' Ash ',
      email: ' ASH@Pallet.com ',
      city: 'Pallet',
    });
    expect(trainer.email).toBe('ash@pallet.com');
    expect(trainer.name).toBe('Ash');
    expect(trainer.role).toBe('TRAINER');
    expect(trainer.passwordHash).toBeNull();
    expect(trainer.isGymLeader).toBe(false);
  });

  it.each([
    ['id vazio', { id: '' }],
    ['nome vazio', { name: '' }],
    ['e-mail sem @', { email: 'ash.pallet.com' }],
    ['cidade vazia', { city: ' ' }],
    ['perfil inválido', { role: 'ADMIN' }],
  ])('recusa %s', (_label, overrides) => {
    expect(() =>
      makeTrainer(overrides as Partial<ConstructorParameters<typeof Trainer>[0]>),
    ).toThrow(ValidationError);
  });

  it('with() preserva perfil e hash quando não são alterados', () => {
    const trainer = makeTrainer({ role: 'GYM_LEADER', passwordHash: 'hashed_x' });

    const moved = trainer.with({ city: 'Viridian' });
    const noPassword = trainer.with({ passwordHash: null });

    expect(moved.city).toBe('Viridian');
    expect(moved.role).toBe('GYM_LEADER');
    expect(moved.passwordHash).toBe('hashed_x');
    expect(noPassword.passwordHash).toBeNull();
  });
});

describe('Erros de domínio', () => {
  it.each([
    [new NotFoundError('x'), 404],
    [new ConflictError('x'), 409],
    [new ValidationError('x'), 400],
    [new UnauthorizedError(), 401],
    [new ForbiddenError(), 403],
    [new AppError('x'), 400],
  ])('%p carrega o status HTTP sugerido %i', (error, status) => {
    expect(error).toBeInstanceOf(AppError);
    expect(error.statusCode).toBe(status);
  });
});
