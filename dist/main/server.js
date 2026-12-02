"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/main/server.ts
// 1º import: valida o .env (e carrega o arquivo). Se estiver inválido, o
// processo termina aqui, antes de abrir conexão com banco ou porta.
const env_1 = require("../infrastructure/config/env.js");
const app_1 = require("./app");
const ensure_gym_leader_1 = require("../application/use-cases/ensure-gym-leader.js");
const providers_1 = require("./factories/providers");
const repositories_1 = require("./factories/repositories");
async function bootstrapGymLeader() {
    if (!env_1.env.ADMIN_EMAIL || !env_1.env.ADMIN_PASSWORD)
        return;
    const useCase = new ensure_gym_leader_1.EnsureGymLeaderUseCase((0, repositories_1.makeRepositories)().trainerRepository, (0, providers_1.makeHashProvider)());
    const result = await useCase.execute({
        name: env_1.env.ADMIN_NAME,
        email: env_1.env.ADMIN_EMAIL,
        city: env_1.env.ADMIN_CITY,
        password: env_1.env.ADMIN_PASSWORD,
    });
    if (result === 'created') {
        // Log de inicialização intencional (a regra no-console barra só os esquecidos)
        // eslint-disable-next-line no-console
        console.log(`🏅 Líder de ginásio inicial criado: ${env_1.env.ADMIN_EMAIL}`);
    }
}
async function start() {
    await bootstrapGymLeader();
    app_1.app.listen(env_1.env.PORT, () => {
        // Logs de inicialização intencionais (a regra no-console barra só os esquecidos)
        // eslint-disable-next-line no-console
        console.log(`🚀 Servidor rodando em http://localhost:${env_1.env.PORT}`);
        // eslint-disable-next-line no-console
        console.log(`📚 Documentação em http://localhost:${env_1.env.PORT}/api/docs`);
    });
}
start().catch((error) => {
    console.error('💥 Falha ao iniciar o servidor:', error);
    process.exit(1);
});
