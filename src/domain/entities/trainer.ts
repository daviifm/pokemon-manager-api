// src/domain/entities/trainer.ts
import { ValidationError } from '@domain/errors/validation-error';

// Regra de negócio do universo Pokémon: um treinador carrega no máximo 6 Pokémons.
export const MAX_TEAM_SIZE = 6;

// Perfis de acesso (RBAC). TRAINER = treinador comum (o "USER" do material);
// GYM_LEADER = líder de ginásio, o administrador do sistema.
export const TRAINER_ROLES = ['TRAINER', 'GYM_LEADER'] as const;
export type TrainerRole = (typeof TRAINER_ROLES)[number];

export interface TrainerProps {
  id: string;
  name: string;
  email: string;
  city: string;
  role?: TrainerRole;
  // Só o HASH da senha (nunca a senha em texto). null = treinador antigo,
  // cadastrado antes da Entrega 3, que ainda não tem senha (não consegue logar).
  passwordHash?: string | null;
}

export class Trainer {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly city: string;
  public readonly role: TrainerRole;
  public readonly passwordHash: string | null;

  constructor(props: TrainerProps) {
    if (!props.id?.trim()) {
      throw new ValidationError('O id do treinador é obrigatório');
    }

    const name = props.name?.trim();
    if (!name) {
      throw new ValidationError('O nome do treinador é obrigatório');
    }

    const email = props.email?.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw new ValidationError('O e-mail do treinador é inválido');
    }

    const city = props.city?.trim();
    if (!city) {
      throw new ValidationError('A cidade do treinador é obrigatória');
    }

    const role = props.role ?? 'TRAINER';
    if (!TRAINER_ROLES.includes(role)) {
      throw new ValidationError(
        `Perfil inválido. Use: ${TRAINER_ROLES.join(', ')}`,
      );
    }

    this.id = props.id;
    this.name = name;
    this.email = email;
    this.city = city;
    this.role = role;
    this.passwordHash = props.passwordHash ?? null;
  }

  get isGymLeader(): boolean {
    return this.role === 'GYM_LEADER';
  }

  // Entidade imutável: alterações geram uma NOVA instância (revalidada).
  with(changes: Partial<Omit<TrainerProps, 'id'>>): Trainer {
    return new Trainer({
      id: this.id,
      name: changes.name ?? this.name,
      email: changes.email ?? this.email,
      city: changes.city ?? this.city,
      role: changes.role ?? this.role,
      passwordHash:
        changes.passwordHash !== undefined
          ? changes.passwordHash
          : this.passwordHash,
    });
  }
}
