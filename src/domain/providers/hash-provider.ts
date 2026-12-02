// src/domain/providers/hash-provider.ts
// Contrato de criptografia de senhas (Inversão de Dependência): os Use Cases
// dependem disto, nunca do bcryptjs. Trocar por argon2 = nova implementação.
export interface HashProvider {
  generateHash(payload: string): Promise<string>;
  compareHash(payload: string, hashed: string): Promise<boolean>;
}
