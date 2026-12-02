// tests/helpers/factories.ts
// Fábricas de dados de teste (Arrange mais curto e legível).
import { randomUUID } from 'node:crypto';
import { Pokemon, PokemonProps } from '@domain/entities/pokemon';
import { Trainer, TrainerProps } from '@domain/entities/trainer';

export const makeTrainer = (overrides: Partial<TrainerProps> = {}): Trainer =>
  new Trainer({
    id: randomUUID(),
    name: 'Ash Ketchum',
    email: `ash-${randomUUID()}@pallet.com`,
    city: 'Pallet Town',
    role: 'TRAINER',
    passwordHash: 'hashed_pikachu123',
    ...overrides,
  });

export const makePokemon = (overrides: Partial<PokemonProps> = {}): Pokemon =>
  new Pokemon({
    id: randomUUID(),
    pokedexNumber: 25,
    name: 'pikachu',
    types: ['electric'],
    baseStats: {
      hp: 35,
      attack: 55,
      defense: 40,
      specialAttack: 50,
      specialDefense: 50,
      speed: 90,
    },
    level: 10,
    trainerId: null,
    ...overrides,
  });
