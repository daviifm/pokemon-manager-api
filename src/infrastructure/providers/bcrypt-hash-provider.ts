// src/infrastructure/providers/bcrypt-hash-provider.ts
import { compare, hash } from 'bcryptjs';
import { HashProvider } from '@domain/providers/hash-provider';

// bcryptjs = o algoritmo bcrypt escrito em JavaScript puro (sem compilação nativa),
// o que evita dor de cabeça no Docker Alpine e no CI.
// O "custo" 10 = 2^10 rodadas: lento de propósito, para encarecer força bruta.
const SALT_ROUNDS = 10;

export class BcryptHashProvider implements HashProvider {
  async generateHash(payload: string): Promise<string> {
    // O salt aleatório é gerado e embutido no próprio hash: duas senhas iguais
    // produzem hashes diferentes.
    return hash(payload, SALT_ROUNDS);
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return compare(payload, hashed);
  }
}
