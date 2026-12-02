// src/main/factories/make-auth-middlewares.ts
// Instâncias prontas dos middlewares de autenticação, já com as dependências
// injetadas. As rotas importam daqui.
import {
  createEnsureAuthenticated,
  createOptionalAuthentication,
} from '@infrastructure/http/middlewares/ensure-authenticated';
import { makeTokenProvider } from './providers';
import { makeRepositories } from './repositories';

const { tokenRepository } = makeRepositories();

export const ensureAuthenticated = createEnsureAuthenticated(
  makeTokenProvider(),
  tokenRepository,
);
export const optionalAuthentication = createOptionalAuthentication(
  makeTokenProvider(),
  tokenRepository,
);
