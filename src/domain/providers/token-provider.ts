// src/domain/providers/token-provider.ts
import { TrainerRole } from '@domain/entities/trainer';

// O que vai DENTRO do access token. Atenção: o payload de um JWT é só
// codificado (Base64), não criptografado — nada sensível entra aqui.
export interface AccessTokenPayload {
  sub: string; // id do treinador
  role: TrainerRole;
}

export interface VerifiedAccessToken extends AccessTokenPayload {
  exp: number; // expiração (segundos desde 1970), usada para calcular o TTL da blacklist
}

export interface GeneratedRefreshToken {
  token: string; // valor opaco e aleatório (não é um JWT)
  expiresIn: Date;
}

// Contrato de emissão/validação de tokens. A implementação (jsonwebtoken + crypto)
// fica na infraestrutura; os Use Cases não importam as bibliotecas.
export interface TokenProvider {
  generateAccessToken(payload: AccessTokenPayload): string;
  // Lança UnauthorizedError se o token for inválido, adulterado ou expirado.
  verifyAccessToken(token: string): VerifiedAccessToken;
  generateRefreshToken(): GeneratedRefreshToken;
  readonly accessTokenExpiresIn: string; // ex: "15m"
}

// Par devolvido ao cliente no login e na renovação.
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
}
