"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
// src/infrastructure/config/env.ts
// Governança de variáveis de ambiente com Fail-Fast: valida TODAS as variáveis
// no boot. Se algo estiver faltando ou errado (ex: JWT_SECRET curto), o processo
// é abortado com process.exit(1) antes de abrir a porta HTTP ou tocar no banco.
const dotenv_1 = require("dotenv");
const zod_1 = require("zod");
// Carrega o .env (se existir) sem sobrescrever variáveis já definidas no ambiente.
(0, dotenv_1.config)({ quiet: true });
// Variável presente mas vazia (ex: ADMIN_EMAIL= no .env ou no compose) = não informada.
const optional = (schema) => zod_1.z.preprocess((value) => (value === '' ? undefined : value), schema.optional());
// "http://a.com" ou "http://a.com,https://b.com" -> lista de URLs válidas.
const urlList = zod_1.z
    .string()
    .transform((value) => value
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean))
    .pipe(zod_1.z.array(zod_1.z.string().url('FRONTEND_URL deve conter URLs válidas')).min(1));
const envSchema = zod_1.z
    .object({
    // Configurações do Servidor
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().positive().default(3333),
    TRUST_PROXY: zod_1.z.coerce.number().int().min(0).default(0), // proxies na frente da API (Render/Railway = 1)
    // Banco de Dados
    DB_DRIVER: zod_1.z.enum(['prisma', 'pg', 'memory']).default('prisma'),
    DATABASE_URL: optional(zod_1.z.string().url('DATABASE_URL deve ser uma URL válida de conexão')),
    // Segurança e JWT
    JWT_SECRET: zod_1.z
        .string({ required_error: 'JWT_SECRET é obrigatória' })
        .min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres para segurança adequada'),
    JWT_EXPIRES_IN: zod_1.z.string().default('15m'),
    REFRESH_TOKEN_EXPIRES_IN_DAYS: zod_1.z.coerce.number().int().positive().default(7),
    // Integrações & Gateways
    USE_EXTERNAL_API: zod_1.z
        .enum(['true', 'false'], {
        errorMap: () => ({ message: 'Use true ou false' }),
    })
        .default('true')
        .transform((value) => value === 'true'),
    POKEAPI_BASE_URL: zod_1.z.string().url().default('https://pokeapi.co/api/v2'),
    POKEAPI_TIMEOUT_MS: zod_1.z.coerce.number().int().positive().default(3000),
    FRONTEND_URL: urlList.default('http://localhost:3000'),
    // Rate limiting (padrões do material: 100 req/15 min e 5 tentativas/5 min por IP)
    API_RATE_LIMIT_MAX: zod_1.z.coerce.number().int().positive().default(100),
    AUTH_RATE_LIMIT_MAX: zod_1.z.coerce.number().int().positive().default(5),
    // Primeiro líder de ginásio (opcional; criado no boot se ainda não existir)
    ADMIN_NAME: zod_1.z.string().min(3).default('Líder de Ginásio'),
    ADMIN_EMAIL: optional(zod_1.z.string().email('ADMIN_EMAIL inválido')),
    ADMIN_PASSWORD: optional(zod_1.z.string().min(8, 'ADMIN_PASSWORD deve ter pelo menos 8 caracteres')),
    ADMIN_CITY: zod_1.z.string().min(2).default('Pewter City'),
})
    .superRefine((env, ctx) => {
    if (env.DB_DRIVER !== 'memory' && env.NODE_ENV !== 'test' && !env.DATABASE_URL) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['DATABASE_URL'],
            message: `DATABASE_URL é obrigatória quando DB_DRIVER=${env.DB_DRIVER}`,
        });
    }
    if (Boolean(env.ADMIN_EMAIL) !== Boolean(env.ADMIN_PASSWORD)) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['ADMIN_PASSWORD'],
            message: 'Informe ADMIN_EMAIL e ADMIN_PASSWORD juntos (ou nenhum dos dois)',
        });
    }
});
// Faz o parsing das variáveis do process.env
const _env = envSchema.safeParse(process.env);
if (!_env.success) {
    console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
    for (const issue of _env.error.issues) {
        console.error(`   • ${issue.path.join('.') || '(geral)'}: ${issue.message}`);
    }
    // Encerra imediatamente o processo caso a configuração falhe (Fail-Fast)
    process.exit(1);
}
// Objeto congelado e tipado: o resto da aplicação lê daqui, nunca de process.env.
exports.env = Object.freeze(_env.data);
