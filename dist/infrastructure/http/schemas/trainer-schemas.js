"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTrainerSchema = exports.captureIdParamSchema = exports.changeRoleSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerTrainerSchema = void 0;
// src/infrastructure/http/schemas/trainer-schemas.ts
const zod_1 = require("zod");
const trainer_1 = require("../../../domain/entities/trainer.js");
const nameSchema = zod_1.z
    .string({
    required_error: 'O nome é obrigatório',
    invalid_type_error: 'O nome deve ser um texto',
})
    .trim()
    .min(3, 'O nome deve ter no mínimo 3 caracteres');
const emailSchema = zod_1.z
    .string({
    required_error: 'O e-mail é obrigatório',
    invalid_type_error: 'O e-mail deve ser um texto',
})
    .trim()
    .toLowerCase()
    .email('E-mail inválido');
const citySchema = zod_1.z
    .string({
    required_error: 'A cidade é obrigatória',
    invalid_type_error: 'A cidade deve ser um texto',
})
    .trim()
    .min(2, 'A cidade deve ter no mínimo 2 caracteres');
// bcrypt só considera os primeiros 72 bytes da senha: acima disso, o resto seria
// ignorado em silêncio. Por isso limitamos o tamanho na borda.
const passwordSchema = zod_1.z
    .string({
    required_error: 'A senha é obrigatória',
    invalid_type_error: 'A senha deve ser um texto',
})
    .min(8, 'A senha deve ter no mínimo 8 caracteres')
    .max(72, 'A senha deve ter no máximo 72 caracteres');
// Cadastro (POST /auth/register e POST /trainers). O Zod descarta campos que não
// estão no schema: um "role": "GYM_LEADER" enviado pelo cliente é simplesmente ignorado.
exports.registerTrainerSchema = zod_1.z.object({
    name: nameSchema,
    email: emailSchema,
    city: citySchema,
    password: passwordSchema,
});
exports.loginSchema = zod_1.z.object({
    email: emailSchema,
    password: zod_1.z
        .string({ required_error: 'A senha é obrigatória' })
        .min(1, 'A senha é obrigatória'),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z
        .string({ required_error: 'O refreshToken é obrigatório' })
        .min(1, 'O refreshToken é obrigatório'),
});
exports.changeRoleSchema = zod_1.z.object({
    role: zod_1.z.enum(trainer_1.TRAINER_ROLES, {
        errorMap: () => ({
            message: `Perfil inválido. Use: ${trainer_1.TRAINER_ROLES.join(', ')}`,
        }),
    }),
});
exports.captureIdParamSchema = zod_1.z.object({
    captureId: zod_1.z.string().uuid('O captureId deve ser um UUID válido'),
});
// PATCH: todos os campos opcionais, mas ao menos um precisa vir.
exports.updateTrainerSchema = zod_1.z
    .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    city: citySchema.optional(),
})
    .refine((body) => Object.keys(body).length > 0, {
    message: 'Informe ao menos um campo para atualizar (name, email ou city)',
});
