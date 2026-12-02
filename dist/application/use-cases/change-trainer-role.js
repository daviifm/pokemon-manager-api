"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChangeTrainerRoleUseCase = void 0;
const forbidden_error_1 = require("../../domain/errors/forbidden-error.js");
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
// Quem pode chamar (só GYM_LEADER) é decidido na borda, pelo ensureRole.
// Aqui fica a regra de negócio da troca em si.
class ChangeTrainerRoleUseCase {
    trainerRepository;
    constructor(trainerRepository) {
        this.trainerRepository = trainerRepository;
    }
    async execute({ targetId, newRole, currentUserId, }) {
        // Evita que o único líder se rebaixe sem querer e o sistema fique sem admin.
        if (targetId === currentUserId) {
            throw new forbidden_error_1.ForbiddenError('Você não pode alterar o seu próprio perfil de acesso');
        }
        const trainer = await this.trainerRepository.findById(targetId);
        if (!trainer) {
            throw new not_found_error_1.NotFoundError('Treinador não encontrado');
        }
        const updated = trainer.with({ role: newRole });
        await this.trainerRepository.update(updated);
        return updated;
    }
}
exports.ChangeTrainerRoleUseCase = ChangeTrainerRoleUseCase;
