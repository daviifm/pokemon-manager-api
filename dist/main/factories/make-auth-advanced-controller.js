"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeAuthAdvancedController = makeAuthAdvancedController;
// src/main/factories/make-auth-advanced-controller.ts
const get_current_user_1 = require("../../application/use-cases/get-current-user.js");
const logout_1 = require("../../application/use-cases/logout.js");
const refresh_token_1 = require("../../application/use-cases/refresh-token.js");
const auth_advanced_controller_1 = require("../../infrastructure/http/controllers/auth-advanced-controller.js");
const providers_1 = require("./providers");
const repositories_1 = require("./repositories");
function makeAuthAdvancedController() {
    const { trainerRepository, tokenRepository } = (0, repositories_1.makeRepositories)();
    const tokenProvider = (0, providers_1.makeTokenProvider)();
    return new auth_advanced_controller_1.AuthAdvancedController(new get_current_user_1.GetCurrentUserUseCase(trainerRepository), new refresh_token_1.RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider), new logout_1.LogoutUseCase(tokenRepository, tokenProvider));
}
