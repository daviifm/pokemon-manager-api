"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trainerRoutes = void 0;
// src/infrastructure/http/routes/trainer-routes.ts
const express_1 = require("express");
const make_auth_middlewares_1 = require("../../../main/factories/make-auth-middlewares.js");
const make_trainer_controller_1 = require("../../../main/factories/make-trainer-controller.js");
const async_handler_1 = require("../middlewares/async-handler");
const ensure_role_1 = require("../middlewares/ensure-role");
const validate_request_1 = require("../middlewares/validate-request");
const pokemon_schemas_1 = require("../schemas/pokemon-schemas");
const trainer_schemas_1 = require("../schemas/trainer-schemas");
const trainerRoutes = (0, express_1.Router)();
exports.trainerRoutes = trainerRoutes;
const controller = (0, make_trainer_controller_1.makeTrainerController)();
// Ordem dos middlewares: autenticação (401) -> autorização (403) -> Zod (400) -> controller.
trainerRoutes.post('/', (0, validate_request_1.validateRequest)({ body: trainer_schemas_1.registerTrainerSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.get('/', make_auth_middlewares_1.optionalAuthentication, (0, async_handler_1.asyncHandler)(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Lista treinadores'
      #swagger.description = 'Pública. O e-mail de cada treinador só aparece para ele mesmo ou para um GYM_LEADER (token opcional).'
      #swagger.security = [{ "bearerAuth": [] }, {}]
      #swagger.responses[200] = { description: 'Lista de treinadores', content: { 'application/json': { schema: { $ref: '#/components/schemas/TrainerListResponse' } } } }
    */
    return controller.list(req, res);
}));
trainerRoutes.get('/:id', make_auth_middlewares_1.optionalAuthentication, (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.idParamSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.patch('/:id/role', make_auth_middlewares_1.ensureAuthenticated, (0, ensure_role_1.ensureRole)(['GYM_LEADER']), (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.idParamSchema, body: trainer_schemas_1.changeRoleSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.patch('/:id', make_auth_middlewares_1.ensureAuthenticated, (0, ensure_role_1.ensureSelfOrRole)('id', ['GYM_LEADER']), (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.idParamSchema, body: trainer_schemas_1.updateTrainerSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.delete('/:id', make_auth_middlewares_1.ensureAuthenticated, (0, ensure_role_1.ensureSelfOrRole)('id', ['GYM_LEADER']), (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.idParamSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.post('/:trainerId/captures', make_auth_middlewares_1.ensureAuthenticated, (0, ensure_role_1.ensureSelfOrRole)('trainerId', ['GYM_LEADER']), (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.trainerIdParamSchema, body: pokemon_schemas_1.capturePokemonSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
trainerRoutes.get('/:trainerId/team', make_auth_middlewares_1.optionalAuthentication, (0, validate_request_1.validateRequest)({ params: pokemon_schemas_1.trainerIdParamSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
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
}));
