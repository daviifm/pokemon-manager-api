// tests/mocks/fake-poke-api-gateway.ts
// Dublê do tipo STUB: devolve respostas prontas no lugar da PokéAPI real.
import { ExternalPokemonDetails, IPokeApiGateway } from '@domain/providers/poke-api-gateway';

const SPECIES: Record<string, ExternalPokemonDetails> = {
  pikachu: {
    pokedexNumber: 25,
    name: 'pikachu',
    types: ['electric'],
    baseStats: {
      hp: 35,
      attack: 55,
      defense: 40,
      specialAttack: 50,
      specialDefense: 50,
      speed: 90,
    },
    spriteUrl: 'https://example.com/25.png',
    baseExperience: 112,
    height: 4,
    weight: 60,
  },
  bulbasaur: {
    pokedexNumber: 1,
    name: 'bulbasaur',
    types: ['grass', 'poison'],
    baseStats: {
      hp: 45,
      attack: 49,
      defense: 49,
      specialAttack: 65,
      specialDefense: 65,
      speed: 45,
    },
    spriteUrl: 'https://example.com/1.png',
    baseExperience: 64,
    height: 7,
    weight: 69,
  },
};

export class FakePokeApiGateway implements IPokeApiGateway {
  public calls: string[] = []; // registra as consultas (papel de SPY)

  async findByName(name: string): Promise<ExternalPokemonDetails | null> {
    this.calls.push(name);
    return SPECIES[name.trim().toLowerCase()] ?? null;
  }
}
