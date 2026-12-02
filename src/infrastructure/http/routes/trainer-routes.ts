// src/infrastructure/http/routes/trainer-routes.ts
import { Router } from 'express';
import {
  ensureAuthenticated,
  optionalAuthentication,
} from '@main/factories/make-auth-middlewares';
import { makeTrainerController } from '@main/factories/make-trainer-controller';
import { asyncHandler } from '../middlewares/async-handler';
import { ensureRole, ensureSelfOrRole } from '../middlewares/ensure-role';
import { validateRequest } from '../middlewares/validate-request';
import {
  capturePokemonSchema,
  idParamSchema,
  trainerIdParamSchema,
} from '../schemas/pokemon-schemas';
import {
  changeRoleSchema,
  registerTrainerSchema,
  updateTrainerSchema,
} from '../schemas/trainer-schemas';

const trainerRoutes = Router();
const controller = makeTrainerController();

// Ordem dos middlewares: autenticação (401) -> autorização (403) -> Zod (400) -> controller.

trainerRoutes.post(
  '/',
  validateRequest({ body: registerTrainerSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Cadastra um treinador (equivale ao /auth/register)'
      #swagger.description = 'Rota da Entrega 2, mantida. Desde a Entrega 3 exige senha e todo cadastro nasce com perfil TRAINER (um campo role enviado é ignorado).'
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterTrainer' } } } }
      #swagger.responses[201] = { description: 'Criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerCreatedResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[409] = { description: 'E-mail já cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.create(req, res);
  }),
);

trainerRoutes.get(
  '/',
  optionalAuthentication,
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Lista treinadores'
      #swagger.description = 'Pública. O e-mail de cada treinador só aparece para ele mesmo ou para um GYM_LEADER (token opcional).'
      #swagger.security = [{ "bearerAuth": [] }, {}]
      #swagger.responses[200] = { description: 'Lista de treinadores', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerListResponse' } } } }
    */
    return controller.list(req, res);
  }),
);

trainerRoutes.get(
  '/:id',
  optionalAuthentication,
  validateRequest({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Busca um treinador pelo id'
      #swagger.security = [{ "bearerAuth": [] }, {}]
      #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador' }
      #swagger.responses[200] = { description: 'Treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerCreatedResponse' } } } }
      #swagger.responses[400] = { description: 'Id malformado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.show(req, res);
  }),
);

trainerRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  ensureRole(['GYM_LEADER']),
  validateRequest({ params: idParamSchema, body: changeRoleSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Altera o perfil de acesso de um treinador (só GYM_LEADER)'
      #swagger.description = 'Protegida por RBAC. O treinador promovido recebe o novo perfil no próximo login ou refresh do token.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador alvo' }
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangeRole' } } } }
      #swagger.responses[200] = { description: 'Perfil alterado', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerCreatedResponse' } } } }
      #swagger.responses[400] = { description: 'Perfil inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[403] = { description: 'Perfil sem permissão, ou tentativa de alterar o próprio perfil', content: { 'application/json': { schema: { $ref: '#/components/schemas/ForbiddenResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.changeRole(req, res);
  }),
);

trainerRoutes.patch(
  '/:id',
  ensureAuthenticated,
  ensureSelfOrRole('id', ['GYM_LEADER']),
  validateRequest({ params: idParamSchema, body: updateTrainerSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Atualiza parcialmente um treinador (ele mesmo ou GYM_LEADER)'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador' }
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateTrainer' } } } }
      #swagger.responses[200] = { description: 'Atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerCreatedResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[403] = { description: 'Tentando alterar outro treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/ForbiddenResponse' } } } }
      #swagger.responses[404] = { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'E-mail já cadastrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.update(req, res);
  }),
);

trainerRoutes.delete(
  '/:id',
  ensureAuthenticated,
  ensureSelfOrRole('id', ['GYM_LEADER']),
  validateRequest({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Remove um treinador (ele mesmo ou GYM_LEADER)'
      #swagger.description = 'Os Pokémons do treinador NÃO são apagados: ficam selvagens (trainerId = null).'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador' }
      #swagger.responses[204] = { description: 'Removido (sem corpo)' }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[403] = { description: 'Tentando remover outro treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/ForbiddenResponse' } } } }
      #swagger.responses[404] = { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.remove(req, res);
  }),
);

trainerRoutes.post(
  '/:trainerId/captures',
  ensureAuthenticated,
  ensureSelfOrRole('trainerId', ['GYM_LEADER']),
  validateRequest({ params: trainerIdParamSchema, body: capturePokemonSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Captura um Pokémon para o treinador (ele mesmo ou GYM_LEADER)'
      #swagger.description = 'Recebe o nome do Pokémon (e, opcionalmente, o nível; padrão 5). Consulta a PokéAPI (imagem, status base e tipos), valida a regra dos 6 Pokémons no time e salva a captura associada ao treinador. Para o próprio treinador, prefira POST /me/team/catch.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['trainerId'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador' }
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CapturePokemon' } } } }
      #swagger.responses[201] = { description: 'Capturado', content: { 'application/json': { schema: { $ref: '#/components/schemas/PokemonCapturedResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[403] = { description: 'Capturando para outro treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/ForbiddenResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não existe, ou espécie não existe na PokéAPI', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'Time já tem 6 Pokémons', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[503] = { description: 'PokéAPI indisponível', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.capture(req, res);
  }),
);

trainerRoutes.get(
  '/:trainerId/team',
  optionalAuthentication,
  validateRequest({ params: trainerIdParamSchema }),
  asyncHandler(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Lista o time atual do treinador'
      #swagger.security = [{ "bearerAuth": [] }, {}]
      #swagger.parameters['trainerId'] = { in: 'path', required: true, type: 'string', description: 'UUID do treinador' }
      #swagger.responses[200] = { description: 'Time do treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerTeamResponse' } } } }
      #swagger.responses[400] = { description: 'Id malformado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Treinador não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.team(req, res);
  }),
);

export { trainerRoutes };
