// tests/integration/team.e2e.test.ts
// Rotas HTTP do time: Catch, List e soltar Pokémon (com a regra dos 6).
import { api, bearer, closeConnections, registerAndLogin } from '../helpers/e2e';

afterAll(closeConnections);

describe('POST /api/v1/me/team/catch (E2E)', () => {
  it('401: sem token', async () => {
    const response = await api().post('/api/v1/me/team/catch').send({ name: 'pikachu' });
    expect(response.status).toBe(401);
  });

  it('201: captura com dados da PokéAPI, usando o treinador do TOKEN', async () => {
    const ash = await registerAndLogin('Ash Ketchum');
    const misty = await registerAndLogin('Misty Waterflower');

    const response = await api()
      .post('/api/v1/me/team/catch')
      .set(bearer(ash.accessToken))
      .send({ name: 'Pikachu', trainerId: misty.id }); // trainerId do corpo é ignorado

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      name: 'pikachu',
      types: ['electric'],
      level: 5, // nível padrão
      trainerId: ash.id,
    });
    expect(response.body.data.baseStats.total).toBe(320);
  });

  it('404: espécie que não existe na PokéAPI', async () => {
    const ash = await registerAndLogin();
    const response = await api()
      .post('/api/v1/me/team/catch')
      .set(bearer(ash.accessToken))
      .send({ name: 'missingno' });
    expect(response.status).toBe(404);
  });

  it('409: o 7º Pokémon é recusado (limite de 6 no time)', async () => {
    const ash = await registerAndLogin();
    for (let i = 0; i < 6; i++) {
      const ok = await api()
        .post('/api/v1/me/team/catch')
        .set(bearer(ash.accessToken))
        .send({ name: 'seedot' });
      expect(ok.status).toBe(201);
    }

    const seventh = await api()
      .post('/api/v1/me/team/catch')
      .set(bearer(ash.accessToken))
      .send({ name: 'seedot' });

    expect(seventh.status).toBe(409);
    expect(seventh.body.message).toBe(
      'O treinador já possui o limite máximo de 6 Pokémons em seu time',
    );
  });
});

describe('List: GET /api/v1/me/team, /trainers/:id/team e /pokemons (E2E)', () => {
  it('lista o time do treinador pelas três rotas', async () => {
    const ash = await registerAndLogin();
    for (const name of ['pikachu', 'bulbasaur']) {
      await api().post('/api/v1/me/team/catch').set(bearer(ash.accessToken)).send({ name });
    }

    const myTeam = await api().get('/api/v1/me/team').set(bearer(ash.accessToken));
    const publicTeam = await api().get(`/api/v1/trainers/${ash.id}/team`);
    const filtered = await api().get(`/api/v1/pokemons?trainerId=${ash.id}&limit=10`);

    expect(myTeam.status).toBe(200);
    expect(myTeam.body.meta).toEqual({ size: 2, maxSize: 6 });
    expect(myTeam.body.data.map((p: { name: string }) => p.name).sort()).toEqual([
      'bulbasaur',
      'pikachu',
    ]);
    expect(publicTeam.status).toBe(200);
    expect(publicTeam.body.data.team).toHaveLength(2);
    expect(publicTeam.body.data.trainer).not.toHaveProperty('email'); // anônimo não vê e-mail
    expect(filtered.status).toBe(200);
    expect(filtered.body.meta.total).toBe(2);
  });

  it('GET /pokemons: 400 para filtros inválidos', async () => {
    const response = await api().get('/api/v1/pokemons?limit=mil&type=DIGIMON');
    expect(response.status).toBe(400);
  });
});

describe('DELETE /api/v1/me/team/:captureId (E2E)', () => {
  it('403 para outro treinador; 204 para o dono; o Pokémon fica sem treinador', async () => {
    const ash = await registerAndLogin('Ash Ketchum');
    const gary = await registerAndLogin('Gary Oak');
    const caught = await api()
      .post('/api/v1/me/team/catch')
      .set(bearer(ash.accessToken))
      .send({ name: 'pikachu' });
    const captureId = caught.body.data.id;

    const byGary = await api().delete(`/api/v1/me/team/${captureId}`).set(bearer(gary.accessToken));
    const byAsh = await api().delete(`/api/v1/me/team/${captureId}`).set(bearer(ash.accessToken));
    const after = await api().get(`/api/v1/pokemons/${captureId}`);

    expect(byGary.status).toBe(403);
    expect(byGary.body.message).toBe(
      'Você não tem permissão para alterar Pokémons de outro treinador',
    );
    expect(byAsh.status).toBe(204);
    expect(after.body.data.trainerId).toBeNull();
  });
});
