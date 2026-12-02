"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pokedexRoutes = void 0;
// src/infrastructure/http/routes/pokedex-routes.ts
const express_1 = require("express");
const make_pokedex_controller_1 = require("../../../main/factories/make-pokedex-controller.js");
const async_handler_1 = require("../middlewares/async-handler");
const validate_request_1 = require("../middlewares/validate-request");
const pokemon_schemas_1 = require("../schemas/pokemon-schemas");
const pokedexRoutes = (0, express_1.Router)();
exports.pokedexRoutes = pokedexRoutes;
const controller = (0, make_pokedex_controller_1.makePokedexController)();
pokedexRoutes.get('/search', (0, validate_request_1.validateRequest)({ query: pokemon_schemas_1.searchPokemonsQuerySchema }), (0, async_handler_1.asyncHandler)(async (req, res) => {
    /*
      #swagger.auto = false
      #swagger.tags = ['Pokedex']
      #swagger.summary = 'Consulta uma espécie direto na PokéAPI'
      #swagger.description = 'Busca na PokéAPI oficial (nada é salvo no banco) e devolve o DTO formatado: tipos, status base com BST, imagem, experiência, altura e peso.'
      #swagger.parameters['name'] = { in: 'query', required: true, type: 'string', description: 'Nome exato da espécie', example: 'pikachu' }
      #swagger.responses[200] = { description: 'Espécie encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/PokedexEntryResponse' } } } }
      #swagger.responses[400] = { description: 'Parâmetro inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
      #swagger.responses[404] = { description: 'Espécie não existe na PokéAPI', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
      #swagger.responses[503] = { description: 'PokéAPI indisponível', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return controller.search(req, res);
}));
