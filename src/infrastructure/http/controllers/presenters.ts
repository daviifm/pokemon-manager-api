// src/infrastructure/http/controllers/presenters.ts
import { Pokemon } from '@domain/entities/pokemon';
import { Trainer } from '@domain/entities/trainer';
import { ExternalPokemonDetails } from '@domain/providers/poke-api-gateway';

// Presenters: traduzem entidades do domínio para o JSON da API. Necessário porque
// o `total` (BST) é um getter da classe e o JSON.stringify não o enxergaria.
export const presentPokemon = (p: Pokemon) => ({
  id: p.id,
  pokedexNumber: p.pokedexNumber,
  name: p.name,
  types: [...p.types],
  level: p.level,
  baseStats: {
    hp: p.baseStats.hp,
    attack: p.baseStats.attack,
    defense: p.baseStats.defense,
    specialAttack: p.baseStats.specialAttack,
    specialDefense: p.baseStats.specialDefense,
    speed: p.baseStats.speed,
    total: p.baseStats.total,
  },
  trainerId: p.trainerId,
  spriteUrl: p.spriteUrl,
  baseExperience: p.baseExperience,
  height: p.height,
  weight: p.weight,
});

// Quem está vendo (vem do token, ou undefined se for anônimo).
export interface Viewer {
  id: string;
  role: 'TRAINER' | 'GYM_LEADER';
}

// Serialização SEGURA do treinador (DTO de saída). Lista branca de campos:
// o hash da senha NUNCA sai, nem se alguém adicionar campos novos à entidade.
// O e-mail (dado pessoal) só aparece para o próprio treinador ou para o líder.
export const presentTrainer = (t: Trainer, viewer?: Viewer) => {
  const canSeePrivate =
    !!viewer && (viewer.id === t.id || viewer.role === 'GYM_LEADER');

  return {
    id: t.id,
    name: t.name,
    city: t.city,
    role: t.role,
    ...(canSeePrivate ? { email: t.email } : {}),
  };
};

// DTO da Pokédex: dados da espécie vindos da PokéAPI (nada aqui é salvo no banco).
export const presentPokedexEntry = (d: ExternalPokemonDetails) => {
  const s = d.baseStats;
  return {
    pokedexNumber: d.pokedexNumber,
    name: d.name,
    types: [...d.types],
    baseStats: {
      ...s,
      total:
        s.hp +
        s.attack +
        s.defense +
        s.specialAttack +
        s.specialDefense +
        s.speed,
    },
    spriteUrl: d.spriteUrl,
    baseExperience: d.baseExperience,
    height: d.height,
    weight: d.weight,
  };
};
