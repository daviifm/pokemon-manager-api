"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveDbDriver = resolveDbDriver;
exports.makeRepositories = makeRepositories;
const in_memory_pokemon_repository_1 = require("../../infrastructure/database/in-memory/in-memory-pokemon-repository.js");
const in_memory_token_repository_1 = require("../../infrastructure/database/in-memory/in-memory-token-repository.js");
const in_memory_trainer_repository_1 = require("../../infrastructure/database/in-memory/in-memory-trainer-repository.js");
const pg_pokemon_repository_1 = require("../../infrastructure/database/pg/pg-pokemon-repository.js");
const pg_token_repository_1 = require("../../infrastructure/database/pg/pg-token-repository.js");
const pg_trainer_repository_1 = require("../../infrastructure/database/pg/pg-trainer-repository.js");
const prisma_pokemon_repository_1 = require("../../infrastructure/database/prisma/repositories/prisma-pokemon-repository.js");
const prisma_token_repository_1 = require("../../infrastructure/database/prisma/repositories/prisma-token.repository.js");
const prisma_trainer_repository_1 = require("../../infrastructure/database/prisma/repositories/prisma-trainer-repository.js");
const env_1 = require("../../infrastructure/config/env.js");
// O valor já chega validado pelo Zod (src/infrastructure/config/env.ts).
// Nos testes, o .env.test define DB_DRIVER=memory; no CI, o workflow usa prisma.
function resolveDbDriver() {
    return env_1.env.DB_DRIVER;
}
// Singleton: pokémons e treinadores compartilham o mesmo "banco" (importante na memória).
let cached;
function makeRepositories() {
    if (cached)
        return cached;
    switch (resolveDbDriver()) {
        case 'pg':
            cached = {
                pokemonRepository: new pg_pokemon_repository_1.PgPokemonRepository(),
                trainerRepository: new pg_trainer_repository_1.PgTrainerRepository(),
                tokenRepository: new pg_token_repository_1.PgTokenRepository(),
            };
            break;
        case 'memory': {
            const pokemonRepository = new in_memory_pokemon_repository_1.InMemoryPokemonRepository();
            cached = {
                pokemonRepository,
                trainerRepository: new in_memory_trainer_repository_1.InMemoryTrainerRepository(pokemonRepository),
                tokenRepository: new in_memory_token_repository_1.InMemoryTokenRepository(),
            };
            break;
        }
        default:
            cached = {
                pokemonRepository: new prisma_pokemon_repository_1.PrismaPokemonRepository(),
                trainerRepository: new prisma_trainer_repository_1.PrismaTrainerRepository(),
                tokenRepository: new prisma_token_repository_1.PrismaTokenRepository(),
            };
    }
    return cached;
}
