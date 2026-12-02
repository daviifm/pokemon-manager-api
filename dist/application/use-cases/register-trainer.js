"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterTrainerUseCase = void 0;
// src/application/use-cases/register-trainer.ts
const node_crypto_1 = require("node:crypto");
const trainer_1 = require("../../domain/entities/trainer.js");
const conflict_error_1 = require("../../domain/errors/conflict-error.js");
class RegisterTrainerUseCase {
    trainerRepository;
    hashProvider;
    constructor(trainerRepository, hashProvider) {
        this.trainerRepository = trainerRepository;
        this.hashProvider = hashProvider;
    }
    async execute(data) {
        // Checagem amigável; a constraint UNIQUE do banco continua como última barreira
        // (corrida entre dois cadastros simultâneos => P2002/23505 => 409).
        const existing = await this.trainerRepository.findByEmail(data.email);
        if (existing) {
            throw new conflict_error_1.ConflictError('Já existe um Treinador cadastrado com este e-mail.');
        }
        // A senha em texto puro morre aqui: só o hash segue para o banco.
        const passwordHash = await this.hashProvider.generateHash(data.password);
        const trainer = new trainer_1.Trainer({
            id: (0, node_crypto_1.randomUUID)(),
            name: data.name,
            email: data.email,
            city: data.city,
            role: 'TRAINER', // fixo: ninguém se autopromove a líder de ginásio
            passwordHash,
        });
        await this.trainerRepository.create(trainer);
        return trainer;
    }
}
exports.RegisterTrainerUseCase = RegisterTrainerUseCase;
