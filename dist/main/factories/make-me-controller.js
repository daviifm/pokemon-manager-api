"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeMeController = makeMeController;
// src/main/factories/make-me-controller.ts
const capture_pokemon_1 = require("../../application/use-cases/capture-pokemon.js");
const create_pokemon_1 = require("../../application/use-cases/create-pokemon.js");
const get_trainer_team_1 = require("../../application/use-cases/get-trainer-team.js");
const release_pokemon_1 = require("../../application/use-cases/release-pokemon.js");
const me_controller_1 = require("../../infrastructure/http/controllers/me-controller.js");
const gateway_1 = require("./gateway");
const repositories_1 = require("./repositories");
function makeMeController() {
    const { trainerRepository, pokemonRepository } = (0, repositories_1.makeRepositories)();
    const createPokemon = new create_pokemon_1.CreatePokemonUseCase(pokemonRepository, (0, gateway_1.makePokemonGateway)());
    return new me_controller_1.MeController(new get_trainer_team_1.GetTrainerTeamUseCase(trainerRepository, pokemonRepository), new capture_pokemon_1.CapturePokemonUseCase(trainerRepository, createPokemon), new release_pokemon_1.ReleasePokemonUseCase(pokemonRepository));
}
