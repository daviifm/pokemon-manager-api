// src/infrastructure/http/routes/auth-routes.ts
import { Router } from 'express';
import { makeAuthAdvancedController } from '@main/factories/make-auth-advanced-controller';
import { makeAuthController } from '@main/factories/make-auth-controller';
import { ensureAuthenticated } from '@main/factories/make-auth-middlewares';
import { asyncHandler } from '../middlewares/async-handler';
import { validateRequest } from '../middlewares/validate-request';
import {
  loginSchema,
  refreshTokenSchema,
  registerTrainerSchema,
} from '../schemas/trainer-schemas';

const authRoutes = Router();
const controller = makeAuthController();
const advancedController = makeAuthAdvancedController();

// O rate limiter estrito (5 tentativas a cada 5 min) é aplicado no app.ts sobre
// /auth/login e /auth/refresh-token, como no material.

authRoutes.post(
  '/register',
  validateRequest({ body: registerTrainerSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Auth']
      #swagger.summary = 'Cadastro de treinador com senha criptografada'
      #swagger.description = 'A senha é guardada só como hash bcrypt. Todo cadastro nasce com perfil TRAINER: um campo role enviado é ignorado.'
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterTrainer' } } } }
      #swagger.responses[201] = { description: 'Cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerCreatedResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos (ex: senha com menos de 8 caracteres)', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[409] = { description: 'E-mail já cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[429] = { description: 'Muitas tentativas', content: { 'application/json': { schema: { $ref: '#/components/schemas/TooManyRequestsResponse' } } } }
    */
    return controller.register(req, res);
  }),
);

authRoutes.post(
  '/login',
  validateRequest({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Auth']
      #swagger.summary = 'Login: emite o access token (JWT Bearer) e o refresh token'
      #swagger.description = 'Copie o accessToken e cole no botão Authorize (cadeado) para usar as rotas protegidas. O access token vale 15 minutos; use /auth/refresh-token para renovar.'
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Login' } } } }
      #swagger.responses[200] = { description: 'Autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'E-mail ou senha inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[429] = { description: 'Mais de 5 tentativas em 5 minutos (proteção contra força bruta)', content: { 'application/json': { schema: { $ref: '#/components/schemas/TooManyRequestsResponse' } } } }
    */
    return controller.login(req, res);
  }),
);

authRoutes.get(
  '/me',
  ensureAuthenticated,
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Auth']
      #swagger.summary = 'Perfil do treinador logado'
      #swagger.description = 'Usa o id do token JWT. A resposta nunca traz a senha nem o hash.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.responses[200] = { description: 'Perfil', content: { 'application/json': { schema: { $ref: '#/components/schemas/MeResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token, token inválido/expirado ou sessão encerrada (logout)', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[429] = { description: 'Muitas requisições', content: { 'application/json': { schema: { $ref: '#/components/schemas/TooManyRequestsResponse' } } } }
    */
    return advancedController.me(req, res);
  }),
);

authRoutes.post(
  '/refresh-token',
  validateRequest({ body: refreshTokenSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Auth']
      #swagger.summary = 'Renova a sessão (rotação de tokens)'
      #swagger.description = 'Troca o refresh token por um par novo (access token de 15 min + refresh token). O refresh token usado é queimado: não funciona uma segunda vez.'
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshToken' } } } }
      #swagger.responses[200] = { description: 'Novo par de tokens', content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshResponse' } } } }
      #swagger.responses[400] = { description: 'Corpo inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Refresh token inválido, expirado ou já usado', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[429] = { description: 'Mais de 5 tentativas em 5 minutos', content: { 'application/json': { schema: { $ref: '#/components/schemas/TooManyRequestsResponse' } } } }
    */
    return advancedController.refreshToken(req, res);
  }),
);

authRoutes.post(
  '/logout',
  ensureAuthenticated,
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Auth']
      #swagger.summary = 'Encerra a sessão (logout)'
      #swagger.description = 'O access token atual entra na blacklist até expirar e os refresh tokens do treinador são apagados. Depois disso, o mesmo token responde 401.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.responses[200] = { description: 'Sessão encerrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/LogoutResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token, token inválido ou sessão já encerrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[429] = { description: 'Muitas requisições', content: { 'application/json': { schema: { $ref: '#/components/schemas/TooManyRequestsResponse' } } } }
    */
    return advancedController.logout(req, res);
  }),
);

export { authRoutes };
