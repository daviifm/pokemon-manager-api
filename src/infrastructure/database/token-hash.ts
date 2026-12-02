// src/infrastructure/database/token-hash.ts
import { createHash } from 'node:crypto';

// Tokens nunca são guardados "em claro": só o hash SHA-256 (64 caracteres hex).
// Se o banco vazar, quem copiou os hashes não consegue usá-los como token.
// (SHA-256 basta aqui: o token já é aleatório e longo, diferente de uma senha.)
export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
