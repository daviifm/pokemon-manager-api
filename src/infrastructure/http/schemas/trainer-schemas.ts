// src/infrastructure/http/schemas/trainer-schemas.ts
import { z } from 'zod';
import { TRAINER_ROLES } from '@domain/entities/trainer';

const nameSchema = z
  .string({
    required_error: 'O nome é obrigatório',
    invalid_type_error: 'O nome deve ser um texto',
  })
  .trim()
  .min(3, 'O nome deve ter no mínimo 3 caracteres');

const emailSchema = z
  .string({
    required_error: 'O e-mail é obrigatório',
    invalid_type_error: 'O e-mail deve ser um texto',
  })
  .trim()
  .toLowerCase()
  .email('E-mail inválido');

const citySchema = z
  .string({
    required_error: 'A cidade é obrigatória',
    invalid_type_error: 'A cidade deve ser um texto',
  })
  .trim()
  .min(2, 'A cidade deve ter no mínimo 2 caracteres');

// bcrypt só considera os primeiros 72 bytes da senha: acima disso, o resto seria
// ignorado em silêncio. Por isso limitamos o tamanho na borda.
const passwordSchema = z
  .string({
    required_error: 'A senha é obrigatória',
    invalid_type_error: 'A senha deve ser um texto',
  })
  .min(8, 'A senha deve ter no mínimo 8 caracteres')
  .max(72, 'A senha deve ter no máximo 72 caracteres');

// Cadastro (POST /auth/register e POST /trainers). O Zod descarta campos que não
// estão no schema: um "role": "GYM_LEADER" enviado pelo cliente é simplesmente ignorado.
export const registerTrainerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  city: citySchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: 'A senha é obrigatória' })
    .min(1, 'A senha é obrigatória'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string({ required_error: 'O refreshToken é obrigatório' })
    .min(1, 'O refreshToken é obrigatório'),
});

export const changeRoleSchema = z.object({
  role: z.enum(TRAINER_ROLES, {
    errorMap: () => ({
      message: `Perfil inválido. Use: ${TRAINER_ROLES.join(', ')}`,
    }),
  }),
});

export const captureIdParamSchema = z.object({
  captureId: z.string().uuid('O captureId deve ser um UUID válido'),
});

// PATCH: todos os campos opcionais, mas ao menos um precisa vir.
export const updateTrainerSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    city: citySchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: 'Informe ao menos um campo para atualizar (name, email ou city)',
  });

export type RegisterTrainerInput = z.infer<typeof registerTrainerSchema>;
export type UpdateTrainerInput = z.infer<typeof updateTrainerSchema>;
