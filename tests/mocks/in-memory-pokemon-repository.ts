// tests/mocks/in-memory-pokemon-repository.ts
// Implementação em memória (array) da interface de domínio PokemonRepository.
import { Pokemon } from '@domain/entities/pokemon';
import {
  PaginatedResult,
  PokemonListFilters,
  PokemonRepository,
} from '@domain/repositories/pokemon-repository';

export class InMemoryPokemonRepository implements PokemonRepository {
  public items: Pokemon[] = [];

  async create(pokemon: Pokemon): Promise<void> {
    this.items.push(pokemon);
  }

  async findAll(filters: PokemonListFilters): Promise<PaginatedResult<Pokemon>> {
    const matches = this.items.filter(
      (p) =>
        (!filters.type || p.types.includes(filters.type)) &&
        (!filters.trainerId || p.trainerId === filters.trainerId) &&
        p.level >= filters.minLevel &&
        p.level <= filters.maxLevel,
    );
    const start = (filters.page - 1) * filters.limit;
    return { items: matches.slice(start, start + filters.limit), total: matches.length };
  }

  async listAll(): Promise<Pokemon[]> {
    return [...this.items];
  }

  async findById(id: string): Promise<Pokemon | null> {
    return this.items.find((p) => p.id === id) ?? null;
  }

  async searchByName(term: string): Promise<Pokemon[]> {
    return this.items.filter((p) => p.name.toLowerCase().includes(term.toLowerCase()));
  }

  async countByTrainerId(trainerId: string): Promise<number> {
    return this.items.filter((p) => p.trainerId === trainerId).length;
  }

  async update(pokemon: Pokemon): Promise<void> {
    const index = this.items.findIndex((p) => p.id === pokemon.id);
    if (index >= 0) this.items[index] = pokemon;
  }

  async updateLevel(id: string, newLevel: number): Promise<void> {
    const index = this.items.findIndex((p) => p.id === id);
    if (index >= 0) this.items[index] = this.items[index].with({ level: newLevel });
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((p) => p.id !== id);
  }
}
