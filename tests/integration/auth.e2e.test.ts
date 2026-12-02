// tests/integration/auth.e2e.test.ts
// Rotas HTTP de autenticação: Register, Login, /auth/me, refresh-token e logout.
import { api, bearer, closeConnections, registerAndLogin, uniqueEmail } from '../helpers/e2e';

afterAll(closeConnections);

describe('POST /api/v1/auth/register (E2E)', () => {
  it('201: cadastra com perfil TRAINER e não devolve senha nem hash', async () => {
    const email = uniqueEmail();

    const response = await api().post('/api/v1/auth/register').send({
      name: 'Ash Ketchum',
      email,
      city: 'Pallet Town',
      password: 'pikachu123',
      role: 'GYM_LEADER', // tentativa de se autopromover: deve ser ignorada
    });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ name: 'Ash Ketchum', email, role: 'TRAINER' });
    expect(JSON.stringify(response.body)).not.toMatch(/password|\$2[aby]\$/i);
  });

  it('409: e-mail já cadastrado', async () => {
    const email = uniqueEmail();
    const body = { name: 'Ash Ketchum', email, city: 'Pallet Town', password: 'pikachu123' };
    await api().post('/api/v1/auth/register').send(body);

    const response = await api().post('/api/v1/auth/register').send(body);

    expect(response.status).toBe(409);
  });

  it('400: dados inválidos, com os erros por campo', async () => {
    const response = await api()
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'nao-e-email', city: 'X', password: '123' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ status: 'error', statusCode: 400 });
    const fields = response.body.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'city', 'password']));
  });
});

describe('POST /api/v1/auth/login (E2E)', () => {
  it('200: devolve access token (Bearer) e refresh token', async () => {
    const email = uniqueEmail();
    await api()
      .post('/api/v1/auth/register')
      .send({ name: 'Misty', email, city: 'Cerulean', password: 'starmie123' });

    const response = await api().post('/api/v1/auth/login').send({ email, password: 'starmie123' });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ tokenType: 'Bearer', expiresIn: '15m' });
    expect(response.body.data.accessToken.split('.')).toHaveLength(3); // JWT
    expect(response.body.data.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    expect(response.body.data.trainer.email).toBe(email);
  });

  it('401: senha errada ou e-mail inexistente, com a mesma mensagem', async () => {
    const { email } = await registerAndLogin();

    const wrongPassword = await api()
      .post('/api/v1/auth/login')
      .send({ email, password: 'errada123' });
    const unknownEmail = await api()
      .post('/api/v1/auth/login')
      .send({ email: uniqueEmail('ninguem'), password: 'errada123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });
});

describe('Sessão: /auth/me, /auth/refresh-token e /auth/logout (E2E)', () => {
  it('GET /auth/me: 401 sem token, 401 com token falso, 200 com token válido', async () => {
    const session = await registerAndLogin();

    const noToken = await api().get('/api/v1/auth/me');
    const fakeToken = await api().get('/api/v1/auth/me').set(bearer('abc.def.ghi'));
    const valid = await api().get('/api/v1/auth/me').set(bearer(session.accessToken));

    expect(noToken.status).toBe(401);
    expect(fakeToken.status).toBe(401);
    expect(valid.status).toBe(200);
    expect(valid.body.data).toMatchObject({ id: session.id, email: session.email });
  });

  it('refresh-token: rotação — o token novo funciona e o antigo é recusado', async () => {
    const session = await registerAndLogin();

    const first = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: session.refreshToken });
    const reused = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: session.refreshToken });
    const second = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: first.body.data.refreshToken });

    expect(first.status).toBe(200);
    expect(reused.status).toBe(401);
    expect(second.status).toBe(200);
  });

  it('logout: o mesmo access token passa a responder 401 (blacklist)', async () => {
    const session = await registerAndLogin();

    const logout = await api().post('/api/v1/auth/logout').set(bearer(session.accessToken));
    const after = await api().get('/api/v1/auth/me').set(bearer(session.accessToken));
    const refreshAfter = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: session.refreshToken });

    expect(logout.status).toBe(200);
    expect(after.status).toBe(401);
    expect(after.body.message).toMatch(/Sessão encerrada/);
    expect(refreshAfter.status).toBe(401);
  });
});
