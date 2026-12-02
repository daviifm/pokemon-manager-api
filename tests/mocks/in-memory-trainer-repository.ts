// tests/mocks/in-memory-trainer-repository.ts
// Implementação em memória (array) da interface de domínio TrainerRepository.
// `items` é público para os testes conferirem o "banco" diretamente.
import { Trainer } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found-error';
import { TrainerRepository } from '@domain/repositories/trainer-repository';

export class InMemoryTrainerRepository implements TrainerRepository {
  public items: Trainer[] = [];

  async create(trainer: Trainer): Promise<void> {
    this.items.push(trainer);
  }

  async findAll(): Promise<Trainer[]> {
    return [...this.items];
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    return this.items.find((item) => item.email === email.trim().toLowerCase()) ?? null;
  }

  async update(trainer: Trainer): Promise<void> {
    const index = this.items.findIndex((item) => item.id === trainer.id);
    if (index >= 0) this.items[index] = trainer;
  }

  async delete(id: string): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index < 0) throw new NotFoundError('Treinador não encontrado no banco de dados');
    this.items.splice(index, 1);
  }
}
