// src/main/factories/providers.ts
// Composition Root dos providers de segurança: o único lugar que sabe que
// usamos bcryptjs e jsonwebtoken. Singletons (uma instância para a app toda).
import { HashProvider } from '@domain/providers/hash-provider';
import { TokenProvider } from '@domain/providers/token-provider';
import { BcryptHashProvider } from '@infrastructure/providers/bcrypt-hash-provider';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { env } from '@infrastructure/config/env';

let hashProvider: HashProvider | undefined;
let tokenProvider: TokenProvider | undefined;

export function makeHashProvider(): HashProvider {
  hashProvider ??= new BcryptHashProvider();
  return hashProvider;
}

export function makeTokenProvider(): TokenProvider {
  tokenProvider ??= new JwtTokenProvider({
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshTokenExpiresInDays: env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
  });
  return tokenProvider;
}
