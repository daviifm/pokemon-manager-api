"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeAuthController = makeAuthController;
// src/main/factories/make-auth-controller.ts
const authenticate_trainer_1 = require("../../application/use-cases/authenticate-trainer.js");
const register_trainer_1 = require("../../application/use-cases/register-trainer.js");
const auth_controller_1 = require("../../infrastructure/http/controllers/auth-controller.js");
const providers_1 = require("./providers");
const repositories_1 = require("./repositories");
function makeAuthController() {
    const { trainerRepository, tokenRepository } = (0, repositories_1.makeRepositories)();
    const hashProvider = (0, providers_1.makeHashProvider)();
    return new auth_controller_1.AuthController(new register_trainer_1.RegisterTrainerUseCase(trainerRepository, hashProvider), new authenticate_trainer_1.AuthenticateTrainerUseCase(trainerRepository, hashProvider, (0, providers_1.makeTokenProvider)(), tokenRepository));
}
