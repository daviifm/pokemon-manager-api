"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnsureGymLeaderUseCase = void 0;
// src/application/use-cases/ensure-gym-leader.ts
const node_crypto_1 = require("node:crypto");
const trainer_1 = require("../../domain/entities/trainer.js");
// Problema do "ovo e a galinha": só um GYM_LEADER promove outros, mas o primeiro
// precisa vir de algum lugar. Na subida do servidor, se ADMIN_EMAIL/ADMIN_PASSWORD
// estiverem no .env e esse e-mail ainda não existir, ele é criado como líder.
class EnsureGymLeaderUseCase {
    trainerRepository;
    hashProvider;
    constructor(trainerRepository, hashProvider) {
        this.trainerRepository = trainerRepository;
        this.hashProvider = hashProvider;
    }
    async execute(seed) {
        const existing = await this.trainerRepository.findByEmail(seed.email);
        if (existing)
            return 'already-exists';
        const leader = new trainer_1.Trainer({
            id: (0, node_crypto_1.randomUUID)(),
            name: seed.name,
            email: seed.email,
            city: seed.city,
            role: 'GYM_LEADER',
            passwordHash: await this.hashProvider.generateHash(seed.password),
        });
        await this.trainerRepository.create(leader);
        return 'created';
    }
}
exports.EnsureGymLeaderUseCase = EnsureGymLeaderUseCase;
