// src/infrastructure/providers/jwt-token-provider.ts
import { randomBytes } from 'node:crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { TRAINER_ROLES, TrainerRole } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import {
  AccessTokenPayload,
  GeneratedRefreshToken,
  TokenProvider,
  VerifiedAccessToken,
} from '@domain/providers/token-provider';

export interface JwtConfig {
  secret: string;
  expiresIn: string; // validade do access token, ex: "15m"
  refreshTokenExpiresInDays: number; // validade do refresh token, ex: 7
}

// Fixar o algoritmo impede o ataque "alg: none" / troca de algoritmo (OWASP).
const ALGORITHM = 'HS256' as const;

export class JwtTokenProvider implements TokenProvider {
  constructor(private readonly config: JwtConfig) {}

  get accessTokenExpiresIn(): string {
    return this.config.expiresIn;
  }

  // Access token (JWT): curto e autocontido, carrega o perfil para o RBAC.
  generateAccessToken({ sub, role }: AccessTokenPayload): string {
    return jwt.sign({ role }, this.config.secret, {
      subject: sub,
      algorithm: ALGORITHM,
      expiresIn: this.config.expiresIn as SignOptions['expiresIn'],
    });
  }

  verifyAccessToken(token: string): VerifiedAccessToken {
    let decoded: jwt.JwtPayload | string;
    try {
      decoded = jwt.verify(token, this.config.secret, {
        algorithms: [ALGORITHM],
      });
    } catch {
      // Assinatura errada, expirado, malformado... tudo vira o mesmo 401.
      throw new UnauthorizedError('Token JWT inválido ou expirado');
    }

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number' ||
      !TRAINER_ROLES.includes(decoded.role as TrainerRole)
    ) {
      throw new UnauthorizedError('Token JWT inválido ou expirado');
    }

    return {
      sub: decoded.sub,
      role: decoded.role as TrainerRole,
      exp: decoded.exp,
    };
  }

  // Refresh token: valor OPACO (64 caracteres aleatórios), não um JWT. Ele só tem
  // valor enquanto existir no banco — é isso que permite revogá-lo no logout.
  generateRefreshToken(): GeneratedRefreshToken {
    const days = this.config.refreshTokenExpiresInDays;
    return {
      token: randomBytes(32).toString('hex'),
      expiresIn: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    };
  }
}
