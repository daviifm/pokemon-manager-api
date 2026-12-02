// tests/unit/register-trainer.use-case.spec.ts
// Equivalente ao "create-user.use-case.spec.ts" do material (aqui o usuário é o Treinador).
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { ConflictError } from '@domain/errors/conflict-error';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';
import { FakeHashProvider } from '../mocks/fake-hash-provider';

describe('RegisterTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let hashProvider: FakeHashProvider;
  let sut: RegisterTrainerUseCase; // SUT = System Under Test

  beforeEach(() => {
    // Isola cada teste em um ambiente limpo
    trainerRepository = new InMemoryTrainerRepository();
    hashProvider = new FakeHashProvider();
    sut = new RegisterTrainerUseCase(trainerRepository, hashProvider);
  });

  it('deve cadastrar um novo treinador com senha hasheada e papel TRAINER por padrão', async () => {
    // 1. Arrange
    const input = {
      name: 'Ash Ketchum',
      email: 'ash@pallettown.com',
      city: 'Pallet Town',
      password: 'pikachuMaster123',
    };

    // 2. Act
    const trainer = await sut.execute(input);

    // 3. Assert
    expect(trainer).toHaveProperty('id');
    expect(trainer.name).toBe(input.name);
    expect(trainer.email).toBe(input.email);
    expect(trainer.passwordHash).toBe('hashed_pikachuMaster123'); // Valida aplicação do hash
    expect(trainer.role).toBe('TRAINER'); // Garante papel de menor privilégio
    expect(trainerRepository.items).toHaveLength(1);
    expect(trainerRepository.items[0].email).toBe(input.email);
  });

  it('deve ignorar uma tentativa de se cadastrar como GYM_LEADER', async () => {
    const input = {
      name: 'Gary Oak',
      email: 'gary@pallettown.com',
      city: 'Pallet Town',
      password: 'eevee12345',
      role: 'GYM_LEADER', // campo extra que o cliente tentou enviar
    };

    const trainer = await sut.execute(input as Parameters<typeof sut.execute>[0]);

    expect(trainer.role).toBe('TRAINER');
  });

  it('deve rejeitar o cadastro lançando ConflictError caso o e-mail já esteja em uso', async () => {
    // 1. Arrange: pré-cadastra um treinador com o mesmo e-mail
    await sut.execute({
      name: 'Gary Oak',
      email: 'gary@pallettown.com',
      city: 'Pallet Town',
      password: 'blastoiseRocks123',
    });

    // 2. Act & 3. Assert: tenta recadastrar com o mesmo e-mail
    await expect(
      sut.execute({
        name: 'Gary Clone',
        email: 'gary@pallettown.com',
        city: 'Viridian City',
        password: 'outraSenha123',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    // Garante que o treinador duplicado não foi inserido
    expect(trainerRepository.items).toHaveLength(1);
  });
});
