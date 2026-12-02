"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReleasePokemonUseCase = void 0;
const forbidden_error_1 = require("../../domain/errors/forbidden-error.js");
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
// "Soltar" = o Pokémon sai do time e volta a ser selvagem (trainerId = null).
// O registro continua existindo, como já acontece quando um treinador é removido.
class ReleasePokemonUseCase {
    pokemonRepository;
    constructor(pokemonRepository) {
        this.pokemonRepository = pokemonRepository;
    }
    async execute({ captureId, currentUserId, currentUserRole, }) {
        const pokemon = await this.pokemonRepository.findById(captureId);
        if (!pokemon) {
            throw new not_found_error_1.NotFoundError('Pokémon não encontrado');
        }
        // Treinador comum só solta o que é DELE. O líder de ginásio solta qualquer um.
        if (currentUserRole !== 'GYM_LEADER' &&
            pokemon.trainerId !== currentUserId) {
            throw new forbidden_error_1.ForbiddenError('Você não tem permissão para alterar Pokémons de outro treinador');
        }
        if (pokemon.trainerId === null) {
            return pokemon; // já está livre: nada a fazer
        }
        const released = pokemon.with({ trainerId: null });
        await this.pokemonRepository.update(released);
        return released;
    }
}
exports.ReleasePokemonUseCase = ReleasePokemonUseCase;
