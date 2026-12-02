"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CapturePokemonUseCase = void 0;
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
// Captura = "criar um Pokémon já dentro do time de um treinador".
// 1. Confere se o treinador existe (404 claro, em vez de depender da FK do banco);
// 2. Reaproveita o CreatePokemonUseCase, que consulta a PokéAPI (imagem, status
//    base, tipos), aplica a regra dos 6 e salva a captura associada ao treinador.
class CapturePokemonUseCase {
    trainerRepository;
    createPokemon;
    constructor(trainerRepository, createPokemon) {
        this.trainerRepository = trainerRepository;
        this.createPokemon = createPokemon;
    }
    async execute(trainerId, data) {
        const trainer = await this.trainerRepository.findById(trainerId);
        if (!trainer) {
            throw new not_found_error_1.NotFoundError('Treinador não encontrado');
        }
        return this.createPokemon.execute({
            name: data.name,
            level: data.level,
            trainerId: trainer.id,
        });
    }
}
exports.CapturePokemonUseCase = CapturePokemonUseCase;
