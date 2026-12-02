// src/infrastructure/http/routes/pokedex-routes.ts
import { Router } from 'express';
import { makePokedexController } from '@main/factories/make-pokedex-controller';
import { asyncHandler } from '../middlewares/async-handler';
import { validateRequest } from '../middlewares/validate-request';
import { searchPokemonsQuerySchema } from '../schemas/pokemon-schemas';

const pokedexRoutes = Router();
const controller = makePokedexController();

pokedexRoutes.get(
  '/search',
  validateRequest({ query: searchPokemonsQuerySchema }),
  asyncHandler(async (req, res) => {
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
  }),
);

export { pokedexRoutes };
