// src/application/dtos/trainer-dtos.ts
// Cadastro (POST /auth/register e POST /trainers). Não existe campo `role`:
// todo cadastro nasce TRAINER, mesmo que o cliente tente mandar "GYM_LEADER".
export interface RegisterTrainerDTO {
  name: string;
  email: string;
  city: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UpdateTrainerDTO {
  name?: string;
  email?: string;
  city?: string;
}
