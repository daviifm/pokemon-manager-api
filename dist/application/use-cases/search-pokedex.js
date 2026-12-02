"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchPokedexUseCase = void 0;
// src/application/use-cases/search-pokedex.ts
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
// Consulta DIRETO na PokéAPI (via Gateway), sem tocar no banco.
// Serve para o cliente "olhar a Pokédex" antes de decidir capturar.
class SearchPokedexUseCase {
    pokemonGateway;
    constructor(pokemonGateway) {
        this.pokemonGateway = pokemonGateway;
    }
    async execute(name) {
        const details = await this.pokemonGateway.findByName(name);
        if (!details) {
            throw new not_found_error_1.NotFoundError('Pokémon não encontrado na base oficial da PokeAPI');
        }
        return details;
    }
}
exports.SearchPokedexUseCase = SearchPokedexUseCase;
