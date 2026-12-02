"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makePokedexController = makePokedexController;
// src/main/factories/make-pokedex-controller.ts
const search_pokedex_1 = require("../../application/use-cases/search-pokedex.js");
const pokedex_controller_1 = require("../../infrastructure/http/controllers/pokedex-controller.js");
const gateway_1 = require("./gateway");
function makePokedexController() {
    return new pokedex_controller_1.PokedexController(new search_pokedex_1.SearchPokedexUseCase((0, gateway_1.makePokemonGateway)()));
}
