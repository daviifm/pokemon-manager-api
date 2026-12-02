// src/domain/repositories/token-repository.ts
// Contrato do ciclo de vida das sessões: refresh tokens (guardados no banco) e a
// blacklist de access tokens encerrados no logout.

export interface RefreshTokenRecord {
  id: string;
  userId: string; // id do treinador dono do token
  expiresIn: Date; // momento em que o refresh token expira
  createdAt: Date;
}

export interface TokenRepository {
  createRefreshToken(
    userId: string,
    token: string,
    expiresIn: Date,
  ): Promise<void>;
  findRefreshToken(token: string): Promise<RefreshTokenRecord | null>;
  // Queima TODOS os refresh tokens do treinador (rotação e logout).
  deleteRefreshTokenByUserId(userId: string): Promise<void>;

  // Blacklist: o access token fica bloqueado até expirar sozinho (ttl em segundos).
  // Entradas vencidas são expurgadas automaticamente.
  invalidateToken(token: string, ttlInSeconds: number): Promise<void>;
  isTokenInvalidated(token: string): Promise<boolean>;
}
