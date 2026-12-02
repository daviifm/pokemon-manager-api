"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeTrainerController = makeTrainerController;
// src/main/factories/make-trainer-controller.ts
const capture_pokemon_1 = require("../../application/use-cases/capture-pokemon.js");
const change_trainer_role_1 = require("../../application/use-cases/change-trainer-role.js");
const create_pokemon_1 = require("../../application/use-cases/create-pokemon.js");
const delete_trainer_1 = require("../../application/use-cases/delete-trainer.js");
const get_trainer_by_id_1 = require("../../application/use-cases/get-trainer-by-id.js");
const get_trainer_team_1 = require("../../application/use-cases/get-trainer-team.js");
const list_trainers_1 = require("../../application/use-cases/list-trainers.js");
const register_trainer_1 = require("../../application/use-cases/register-trainer.js");
const update_trainer_1 = require("../../application/use-cases/update-trainer.js");
const trainer_controller_1 = require("../../infrastructure/http/controllers/trainer-controller.js");
const gateway_1 = require("./gateway");
const providers_1 = require("./providers");
const repositories_1 = require("./repositories");
function makeTrainerController() {
    const { trainerRepository, pokemonRepository } = (0, repositories_1.makeRepositories)();
    const createPokemon = new create_pokemon_1.CreatePokemonUseCase(pokemonRepository, (0, gateway_1.makePokemonGateway)());
    return new trainer_controller_1.TrainerController(new register_trainer_1.RegisterTrainerUseCase(trainerRepository, (0, providers_1.makeHashProvider)()), new list_trainers_1.ListTrainersUseCase(trainerRepository), new get_trainer_by_id_1.GetTrainerByIdUseCase(trainerRepository), new update_trainer_1.UpdateTrainerUseCase(trainerRepository), new delete_trainer_1.DeleteTrainerUseCase(trainerRepository), new capture_pokemon_1.CapturePokemonUseCase(trainerRepository, createPokemon), new get_trainer_team_1.GetTrainerTeamUseCase(trainerRepository, pokemonRepository), new change_trainer_role_1.ChangeTrainerRoleUseCase(trainerRepository));
}
