"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateTrainerUseCase = void 0;
const not_found_error_1 = require("../../domain/errors/not-found-error.js");
class UpdateTrainerUseCase {
    trainerRepository;
    constructor(trainerRepository) {
        this.trainerRepository = trainerRepository;
    }
    async execute(id, data) {
        const existing = await this.trainerRepository.findById(id);
        if (!existing) {
            throw new not_found_error_1.NotFoundError('Treinador não encontrado');
        }
        // `with` preserva o que não mudou (inclusive perfil e hash da senha).
        const updated = existing.with({
            name: data.name,
            email: data.email,
            city: data.city,
        });
        await this.trainerRepository.update(updated);
        return updated;
    }
}
exports.UpdateTrainerUseCase = UpdateTrainerUseCase;
