"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BcryptHashProvider = void 0;
// src/infrastructure/providers/bcrypt-hash-provider.ts
const bcryptjs_1 = require("bcryptjs");
// bcryptjs = o algoritmo bcrypt escrito em JavaScript puro (sem compilação nativa),
// o que evita dor de cabeça no Docker Alpine e no CI.
// O "custo" 10 = 2^10 rodadas: lento de propósito, para encarecer força bruta.
const SALT_ROUNDS = 10;
class BcryptHashProvider {
    async generateHash(payload) {
        // O salt aleatório é gerado e embutido no próprio hash: duas senhas iguais
        // produzem hashes diferentes.
        return (0, bcryptjs_1.hash)(payload, SALT_ROUNDS);
    }
    async compareHash(payload, hashed) {
        return (0, bcryptjs_1.compare)(payload, hashed);
    }
}
exports.BcryptHashProvider = BcryptHashProvider;
