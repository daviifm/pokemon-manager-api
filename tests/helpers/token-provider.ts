// tests/helpers/token-provider.ts
// O JwtTokenProvider real é rápido e sem I/O (só assina/valida em memória),
// então os testes unitários usam ele mesmo, com um segredo de teste.
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';

export const makeTestTokenProvider = (expiresIn = '15m') =>
  new JwtTokenProvider({
    secret: 'unit_test_secret_with_more_than_32_characters',
    expiresIn,
    refreshTokenExpiresInDays: 7,
  });
