"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.presentPokedexEntry = exports.presentTrainer = exports.presentPokemon = void 0;
// Presenters: traduzem entidades do domínio para o JSON da API. Necessário porque
// o `total` (BST) é um getter da classe e o JSON.stringify não o enxergaria.
const presentPokemon = (p) => ({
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
exports.presentPokemon = presentPokemon;
// Serialização SEGURA do treinador (DTO de saída). Lista branca de campos:
// o hash da senha NUNCA sai, nem se alguém adicionar campos novos à entidade.
// O e-mail (dado pessoal) só aparece para o próprio treinador ou para o líder.
const presentTrainer = (t, viewer) => {
    const canSeePrivate = !!viewer && (viewer.id === t.id || viewer.role === 'GYM_LEADER');
    return {
        id: t.id,
        name: t.name,
        city: t.city,
        role: t.role,
        ...(canSeePrivate ? { email: t.email } : {}),
    };
};
exports.presentTrainer = presentTrainer;
// DTO da Pokédex: dados da espécie vindos da PokéAPI (nada aqui é salvo no banco).
const presentPokedexEntry = (d) => {
    const s = d.baseStats;
    return {
        pokedexNumber: d.pokedexNumber,
        name: d.name,
        types: [...d.types],
        baseStats: {
            ...s,
            total: s.hp +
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
exports.presentPokedexEntry = presentPokedexEntry;
