// src/main/server.ts
// 1º import: valida o .env (e carrega o arquivo). Se estiver inválido, o
// processo termina aqui, antes de abrir conexão com banco ou porta.
import { env } from '@infrastructure/config/env';
import { app } from './app';
import { EnsureGymLeaderUseCase } from '@application/use-cases/ensure-gym-leader';
import { makeHashProvider } from './factories/providers';
import { makeRepositories } from './factories/repositories';

async function bootstrapGymLeader(): Promise<void> {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return;

  const useCase = new EnsureGymLeaderUseCase(
    makeRepositories().trainerRepository,
    makeHashProvider(),
  );
  const result = await useCase.execute({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    city: env.ADMIN_CITY,
    password: env.ADMIN_PASSWORD,
  });

  if (result === 'created') {
    console.log(`🏅 Líder de ginásio inicial criado: ${env.ADMIN_EMAIL}`);
  }
}

async function start(): Promise<void> {
  await bootstrapGymLeader();

  app.listen(env.PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${env.PORT}`);
    console.log(`📚 Documentação em http://localhost:${env.PORT}/api/docs`);
  });
}

start().catch((error) => {
  console.error('💥 Falha ao iniciar o servidor:', error);
  process.exit(1);
});
