"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCurrentUserUseCase = void 0;
const unauthorized_error_1 = require("../../domain/errors/unauthorized-error.js");
// Perfil de quem está logado (o id vem do token). A saída passa pelo presenter,
// que nunca expõe a senha nem o hash.
class GetCurrentUserUseCase {
    trainerRepository;
    constructor(trainerRepository) {
        this.trainerRepository = trainerRepository;
    }
    async execute(userId) {
        const trainer = await this.trainerRepository.findById(userId);
        // Token válido de um treinador que foi apagado: a sessão não vale mais.
        if (!trainer) {
            throw new unauthorized_error_1.UnauthorizedError('Sessão inválida. Faça login novamente.');
        }
        return trainer;
    }
}
exports.GetCurrentUserUseCase = GetCurrentUserUseCase;
