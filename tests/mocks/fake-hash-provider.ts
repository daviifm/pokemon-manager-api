// tests/mocks/fake-hash-provider.ts
// Dublê do tipo FAKE: o bcrypt gasta CPU de propósito (centenas de ms); nos testes
// unitários usamos um "hash" determinístico e instantâneo.
import { HashProvider } from '@domain/providers/hash-provider';

export class FakeHashProvider implements HashProvider {
  async generateHash(payload: string): Promise<string> {
    return `hashed_${payload}`;
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return `hashed_${payload}` === hashed;
  }
}
