"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makePokemonGateway = makePokemonGateway;
const in_memory_pokemon_gateway_1 = require("../../infrastructure/providers/in-memory-pokemon-gateway.js");
const poke_api_axios_gateway_1 = require("../../infrastructure/providers/poke-api-axios-gateway.js");
const env_1 = require("../../infrastructure/config/env.js");
// USE_EXTERNAL_API=false (ou NODE_ENV=test) troca a PokéAPI real por um gateway
// em memória: dá para desenvolver offline e rodar testes sem rede.
// Singleton: todas as rotas compartilham o MESMO gateway, então o circuit
// breaker "lembra" das falhas independentemente de qual rota as causou.
let cached;
function makePokemonGateway() {
    if (cached)
        return cached;
    const useReal = env_1.env.USE_EXTERNAL_API && env_1.env.NODE_ENV !== 'test';
    cached = useReal
        ? new poke_api_axios_gateway_1.PokeApiAxiosGateway({
            baseUrl: env_1.env.POKEAPI_BASE_URL,
            timeoutMs: env_1.env.POKEAPI_TIMEOUT_MS,
        })
        : new in_memory_pokemon_gateway_1.InMemoryPokemonGateway();
    return cached;
}
