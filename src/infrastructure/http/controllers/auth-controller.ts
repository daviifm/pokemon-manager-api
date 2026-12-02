// src/infrastructure/http/controllers/auth-controller.ts
import { Request, Response } from 'express';
import { AuthenticateTrainerUseCase } from '@application/use-cases/authenticate-trainer';
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { presentTrainer } from './presenters';

export class AuthController {
  constructor(
    private readonly registerTrainer: RegisterTrainerUseCase,
    private readonly authenticateTrainer: AuthenticateTrainerUseCase,
  ) {}

  // POST /auth/register
  register = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.registerTrainer.execute(req.body);
    res.status(201).json({
      message:
        'Treinador cadastrado com sucesso! Faça login para obter seu token.',
      data: presentTrainer(trainer, { id: trainer.id, role: trainer.role }),
    });
  };

  // POST /auth/login
  login = async (req: Request, res: Response): Promise<void> => {
    const { trainer, tokens } = await this.authenticateTrainer.execute(
      req.body,
    );
    res.status(200).json({
      message: 'Login realizado com sucesso!',
      data: {
        trainer: presentTrainer(trainer, {
          id: trainer.id,
          role: trainer.role,
        }),
        ...tokens,
      },
    });
  };
}
