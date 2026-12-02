// src/main/factories/gateway.ts
import { IPokeApiGateway } from '@domain/providers/poke-api-gateway';
import { InMemoryPokemonGateway } from '@infrastructure/providers/in-memory-pokemon-gateway';
import { PokeApiAxiosGateway } from '@infrastructure/providers/poke-api-axios-gateway';
import { env } from '@infrastructure/config/env';

// USE_EXTERNAL_API=false (ou NODE_ENV=test) troca a PokéAPI real por um gateway
// em memória: dá para desenvolver offline e rodar testes sem rede.
// Singleton: todas as rotas compartilham o MESMO gateway, então o circuit
// breaker "lembra" das falhas independentemente de qual rota as causou.
let cached: IPokeApiGateway | undefined;

export function makePokemonGateway(): IPokeApiGateway {
  if (cached) return cached;
  const useReal = env.USE_EXTERNAL_API && env.NODE_ENV !== 'test';
  cached = useReal
    ? new PokeApiAxiosGateway({
        baseUrl: env.POKEAPI_BASE_URL,
        timeoutMs: env.POKEAPI_TIMEOUT_MS,
      })
    : new InMemoryPokemonGateway();
  return cached;
}
