"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meRoutes = void 0;
// src/infrastructure/http/routes/me-routes.ts
const express_1 = require("express");
const make_auth_middlewares_1 = require("../../../main/factories/make-auth-middlewares.js");
const make_me_controller_1 = require("../../../main/factories/make-me-controller.js");
const async_handler_1 = require("../middlewares/async-handler");
const validate_request_1 = require("../middlewares/validate-request");
const pokemon_schemas_1 = require("../schemas/pokemon-schemas");
const trainer_schemas_1 = require("../schemas/trainer-schemas");
const meRoutes = (0, express_1.Router)();
exports.meRoutes = meRoutes;
const controller = (0, make_me_controller_1.makeMeController)();
// Todas as rotas /me exigem login: o treinador é sempre quem está no token.
meRoutes.use(make_auth_middlewares_1.ensureAuthenticated);
meRoutes.get('/team', (0, async_handler_1.asyncHandler)(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Me']
      #swagger.summary = 'Meu time atual'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.responses[200] = { description: 'Meu time', content: { 'application/json': { schema: { $ref: '#/components/schemas/MyTeamResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
    */
    return controller.team(req, res);
}));
meRoutes.post('/team/catch', (0, validate_request_1.validateRequest)({ body: pokemon_schemas_1.capturePokemonSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Me']
      #swagger.summary = 'Captura um Pokémon para o meu time'
      #swagger.description = 'O id do treinador vem do token JWT, nunca do corpo. Consulta a PokéAPI, aplica a regra dos 6 e salva a captura.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CapturePokemon' } } } }
      #swagger.responses[201] = { description: 'Capturado', content: { 'application/json': { schema: { $ref: '#/components/schemas/PokemonCapturedResponse' } } } }
      #swagger.responses[400] = { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[404] = { description: 'Espécie não existe na PokéAPI', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[409] = { description: 'Meu time já tem 6 Pokémons', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[503] = { description: 'PokéAPI indisponível', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.catch(req, res);
}));
meRoutes.delete('/team/:captureId', (0, validate_request_1.validateRequest)({ params: trainer_schemas_1.captureIdParamSchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Me']
      #swagger.summary = 'Solta um Pokémon do time'
      #swagger.description = 'Só o dono pode soltar o próprio Pokémon (GYM_LEADER pode soltar qualquer um). O Pokémon volta a ser selvagem (trainerId = null).'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['captureId'] = { in: 'path', required: true, type: 'string', description: 'UUID do Pokémon capturado' }
      #swagger.responses[204] = { description: 'Solto (sem corpo)' }
      #swagger.responses[400] = { description: 'Id malformado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[401] = { description: 'Sem token ou token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnauthorizedResponse' } } } }
      #swagger.responses[403] = { description: 'O Pokémon é de outro treinador', content: { 'application/json': { schema: { $ref: '#/components/schemas/ForbiddenResponse' } } } }
      #swagger.responses[404] = { description: 'Pokémon não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.release(req, res);
}));
