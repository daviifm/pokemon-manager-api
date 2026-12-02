"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashToken = void 0;
// src/infrastructure/database/token-hash.ts
const node_crypto_1 = require("node:crypto");
// Tokens nunca são guardados "em claro": só o hash SHA-256 (64 caracteres hex).
// Se o banco vazar, quem copiou os hashes não consegue usá-los como token.
// (SHA-256 basta aqui: o token já é aleatório e longo, diferente de uma senha.)
const hashToken = (token) => (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
exports.hashToken = hashToken;
