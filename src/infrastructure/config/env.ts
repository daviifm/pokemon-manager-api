// src/infrastructure/config/env.ts
// Governança de variáveis de ambiente com Fail-Fast: valida TODAS as variáveis
// no boot. Se algo estiver faltando ou errado (ex: JWT_SECRET curto), o processo
// é abortado com process.exit(1) antes de abrir a porta HTTP ou tocar no banco.
import 'dotenv/config';
import { z } from 'zod';

// Variável presente mas vazia (ex: ADMIN_EMAIL= no .env ou no compose) = não informada.
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (value) => (value === '' ? undefined : value),
    schema.optional(),
  );

// "http://a.com" ou "http://a.com,https://b.com" -> lista de URLs válidas.
const urlList = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean),
  )
  .pipe(
    z.array(z.string().url('FRONTEND_URL deve conter URLs válidas')).min(1),
  );

const envSchema = z
  .object({
    // Configurações do Servidor
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(3333),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0), // proxies na frente da API (Render/Railway = 1)

    // Banco de Dados
    DB_DRIVER: z.enum(['prisma', 'pg', 'memory']).default('prisma'),
    DATABASE_URL: optional(
      z.string().url('DATABASE_URL deve ser uma URL válida de conexão'),
    ),

    // Segurança e JWT
    JWT_SECRET: z
      .string({ required_error: 'JWT_SECRET é obrigatória' })
      .min(
        32,
        'JWT_SECRET deve ter no mínimo 32 caracteres para segurança adequada',
      ),
    JWT_EXPIRES_IN: z.string().default('15m'),
    REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce
      .number()
      .int()
      .positive()
      .default(7),

    // Integrações & Gateways
    USE_EXTERNAL_API: z
      .enum(['true', 'false'], {
        errorMap: () => ({ message: 'Use true ou false' }),
      })
      .default('true')
      .transform((value) => value === 'true'),
    POKEAPI_BASE_URL: z.string().url().default('https://pokeapi.co/api/v2'),
    POKEAPI_TIMEOUT_MS: z.coerce.number().int().positive().default(3000),
    FRONTEND_URL: urlList.default('http://localhost:3000'),

    // Rate limiting (padrões do material: 100 req/15 min e 5 tentativas/5 min por IP)
    API_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),

    // Primeiro líder de ginásio (opcional; criado no boot se ainda não existir)
    ADMIN_NAME: z.string().min(3).default('Líder de Ginásio'),
    ADMIN_EMAIL: optional(z.string().email('ADMIN_EMAIL inválido')),
    ADMIN_PASSWORD: optional(
      z.string().min(8, 'ADMIN_PASSWORD deve ter pelo menos 8 caracteres'),
    ),
    ADMIN_CITY: z.string().min(2).default('Pewter City'),
  })
  .superRefine((env, ctx) => {
    if (
      env.DB_DRIVER !== 'memory' &&
      env.NODE_ENV !== 'test' &&
      !env.DATABASE_URL
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_URL'],
        message: `DATABASE_URL é obrigatória quando DB_DRIVER=${env.DB_DRIVER}`,
      });
    }
    if (Boolean(env.ADMIN_EMAIL) !== Boolean(env.ADMIN_PASSWORD)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ADMIN_PASSWORD'],
        message:
          'Informe ADMIN_EMAIL e ADMIN_PASSWORD juntos (ou nenhum dos dois)',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

// Faz o parsing das variáveis do process.env
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
  for (const issue of _env.error.issues) {
    console.error(
      `   • ${issue.path.join('.') || '(geral)'}: ${issue.message}`,
    );
  }

  // Encerra imediatamente o processo caso a configuração falhe (Fail-Fast)
  process.exit(1);
}

// Objeto congelado e tipado: o resto da aplicação lê daqui, nunca de process.env.
export const env: Readonly<Env> = Object.freeze(_env.data);
