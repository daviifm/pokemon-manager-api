// tests/integration/rbac.e2e.test.ts
// Controle de acesso por perfil (RBAC): PATCH /trainers/:id/role e o catálogo.
import { EnsureGymLeaderUseCase } from '@application/use-cases/ensure-gym-leader';
import { makeHashProvider } from '@main/factories/providers';
import { makeRepositories } from '@main/factories/repositories';
import { api, bearer, closeConnections, registerAndLogin, uniqueEmail } from '../helpers/e2e';

afterAll(closeConnections);

let leaderToken: string;
let leaderId: string;

beforeAll(async () => {
  // O primeiro líder nasce como no boot do servidor (ADMIN_EMAIL / ADMIN_PASSWORD)
  const email = uniqueEmail('brock');
  await new EnsureGymLeaderUseCase(
    makeRepositories().trainerRepository,
    makeHashProvider(),
  ).execute({ name: 'Brock', email, city: 'Pewter City', password: 'onix12345' });
  const login = await api().post('/api/v1/auth/login').send({ email, password: 'onix12345' });
  leaderToken = login.body.data.accessToken;
  leaderId = login.body.data.trainer.id;
});

describe('PATCH /api/v1/trainers/:id/role (E2E)', () => {
  it('401 sem token, 403 para TRAINER, 200 para GYM_LEADER', async () => {
    const ash = await registerAndLogin('Ash Ketchum');
    const misty = await registerAndLogin('Misty Waterflower');
    const url = `/api/v1/trainers/${misty.id}/role`;

    const anonymous = await api().patch(url).send({ role: 'GYM_LEADER' });
    const byTrainer = await api()
      .patch(url)
      .set(bearer(ash.accessToken))
      .send({ role: 'GYM_LEADER' });
    const byLeader = await api().patch(url).set(bearer(leaderToken)).send({ role: 'GYM_LEADER' });

    expect(anonymous.status).toBe(401);
    expect(byTrainer.status).toBe(403);
    expect(byLeader.status).toBe(200);
    expect(byLeader.body.data.role).toBe('GYM_LEADER');
  });

  it('400 para perfil inválido e 403 ao tentar alterar o próprio perfil', async () => {
    const ash = await registerAndLogin();

    const invalid = await api()
      .patch(`/api/v1/trainers/${ash.id}/role`)
      .set(bearer(leaderToken))
      .send({ role: 'ADMIN' });
    const self = await api()
      .patch(`/api/v1/trainers/${leaderId}/role`)
      .set(bearer(leaderToken))
      .send({ role: 'TRAINER' });

    expect(invalid.status).toBe(400);
    expect(self.status).toBe(403);
  });

  it('a promoção vale no próximo refresh: o novo token já é de GYM_LEADER', async () => {
    const misty = await registerAndLogin('Misty Waterflower');
    await api()
      .patch(`/api/v1/trainers/${misty.id}/role`)
      .set(bearer(leaderToken))
      .send({ role: 'GYM_LEADER' });

    const oldToken = await api()
      .post('/api/v1/pokemons')
      .set(bearer(misty.accessToken))
      .send({ name: 'pikachu', level: 10 });
    const refreshed = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: misty.refreshToken });
    const newToken = await api()
      .post('/api/v1/pokemons')
      .set(bearer(refreshed.body.data.accessToken))
      .send({ name: 'pikachu', level: 10 });

    expect(oldToken.status).toBe(403);
    expect(newToken.status).toBe(201);
  });
});

describe('Catálogo protegido (E2E)', () => {
  it('leitura pública; escrita só para GYM_LEADER', async () => {
    const ash = await registerAndLogin();

    const read = await api().get('/api/v1/pokemons?limit=1');
    const pokedex = await api().get('/api/v1/pokedex/search?name=pikachu');
    const byTrainer = await api()
      .post('/api/v1/pokemons')
      .set(bearer(ash.accessToken))
      .send({ name: 'pikachu', level: 10 });
    const byLeader = await api()
      .post('/api/v1/pokemons')
      .set(bearer(leaderToken))
      .send({ name: 'pikachu', level: 10 });

    expect(read.status).toBe(200);
    expect(pokedex.status).toBe(200);
    expect(pokedex.body.data).toMatchObject({ name: 'pikachu', pokedexNumber: 25 });
    expect(byTrainer.status).toBe(403);
    expect(byLeader.status).toBe(201);
  });

  it('um treinador edita o próprio cadastro, mas não o de outro', async () => {
    const ash = await registerAndLogin('Ash Ketchum');
    const misty = await registerAndLogin('Misty Waterflower');

    const own = await api()
      .patch(`/api/v1/trainers/${ash.id}`)
      .set(bearer(ash.accessToken))
      .send({ city: 'Viridian City' });
    const other = await api()
      .patch(`/api/v1/trainers/${misty.id}`)
      .set(bearer(ash.accessToken))
      .send({ city: 'Hackeada' });

    expect(own.status).toBe(200);
    expect(own.body.data.city).toBe('Viridian City');
    expect(other.status).toBe(403);
  });
});
