// src/infrastructure/http/controllers/auth-advanced-controller.ts
import { Request, Response } from 'express';
import { GetCurrentUserUseCase } from '@application/use-cases/get-current-user';
import { LogoutUseCase } from '@application/use-cases/logout';
import { RefreshTokenUseCase } from '@application/use-cases/refresh-token';
import { extractBearerToken } from '../middlewares/ensure-authenticated';
import { presentTrainer } from './presenters';

// Ciclo de vida da sessão: quem sou eu, renovar e encerrar.
export class AuthAdvancedController {
  constructor(
    private readonly getCurrentUser: GetCurrentUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
  ) {}

  // GET /auth/me
  me = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.getCurrentUser.execute(req.user!.id);
    res.status(200).json({ data: presentTrainer(trainer, req.user) });
  };

  // POST /auth/refresh-token
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    const tokens = await this.refreshTokenUseCase.execute(
      req.body.refreshToken,
    );
    res
      .status(200)
      .json({ message: 'Token renovado com sucesso!', data: tokens });
  };

  // POST /auth/logout
  logout = async (req: Request, res: Response): Promise<void> => {
    await this.logoutUseCase.execute({
      userId: req.user!.id,
      accessToken: extractBearerToken(req)!, // já validado pelo ensureAuthenticated
    });
    res.status(200).json({ message: 'Sessão encerrada com sucesso.' });
  };
}
