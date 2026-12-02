"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTrainerTeamUseCase = void 0;
// src/application/use-cases/get-trainer-team.ts
const pokemon_1 = require("../../domain/entities/pokemon.js");
const trainer_1 = require("../../domain/entities/trainer.js");
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
class GetTrainerTeamUseCase {
    trainerRepository;
    pokemonRepository;
    constructor(trainerRepository, pokemonRepository) {
        this.trainerRepository = trainerRepository;
        this.pokemonRepository = pokemonRepository;
    }
    async execute(trainerId) {
        const trainer = await this.trainerRepository.findById(trainerId);
        if (!trainer) {
            throw new not_found_error_1.NotFoundError('Treinador não encontrado');
        }
        // Reaproveita a listagem com filtro por treinador. O time tem no máximo 6.
        const { items } = await this.pokemonRepository.findAll({
            trainerId,
            minLevel: pokemon_1.MIN_LEVEL,
            maxLevel: pokemon_1.MAX_LEVEL,
            page: 1,
            limit: trainer_1.MAX_TEAM_SIZE,
        });
        return { trainer, pokemons: items };
    }
}
exports.GetTrainerTeamUseCase = GetTrainerTeamUseCase;
