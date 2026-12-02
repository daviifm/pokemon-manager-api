// src/infrastructure/http/controllers/trainer-controller.ts
import { Request, Response } from 'express';
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { ChangeTrainerRoleUseCase } from '@application/use-cases/change-trainer-role';
import { DeleteTrainerUseCase } from '@application/use-cases/delete-trainer';
import { GetTrainerByIdUseCase } from '@application/use-cases/get-trainer-by-id';
import { GetTrainerTeamUseCase } from '@application/use-cases/get-trainer-team';
import { ListTrainersUseCase } from '@application/use-cases/list-trainers';
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { UpdateTrainerUseCase } from '@application/use-cases/update-trainer';
import { MAX_TEAM_SIZE } from '@domain/entities/trainer';
import { presentPokemon, presentTrainer } from './presenters';

export class TrainerController {
  constructor(
    private readonly registerTrainer: RegisterTrainerUseCase,
    private readonly listTrainers: ListTrainersUseCase,
    private readonly getById: GetTrainerByIdUseCase,
    private readonly updateTrainer: UpdateTrainerUseCase,
    private readonly deleteTrainer: DeleteTrainerUseCase,
    private readonly capturePokemon: CapturePokemonUseCase,
    private readonly getTeam: GetTrainerTeamUseCase,
    private readonly changeTrainerRole: ChangeTrainerRoleUseCase,
  ) {}

  // POST /trainers (mantido da Entrega 2): agora é o mesmo cadastro do /auth/register.
  create = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.registerTrainer.execute(req.body);
    res.status(201).json({
      message: 'Treinador cadastrado com sucesso!',
      data: presentTrainer(trainer, { id: trainer.id, role: trainer.role }),
    });
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const trainers = await this.listTrainers.execute();
    res
      .status(200)
      .json({ data: trainers.map((t) => presentTrainer(t, req.user)) });
  };

  show = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.getById.execute(String(req.params.id));
    res.status(200).json({ data: presentTrainer(trainer, req.user) });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.updateTrainer.execute(
      String(req.params.id),
      req.body,
    );
    res.status(200).json({
      message: 'Treinador atualizado com sucesso!',
      data: presentTrainer(trainer, req.user),
    });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.deleteTrainer.execute(String(req.params.id));
    res.status(204).send();
  };

  // PATCH /trainers/:id/role (só GYM_LEADER)
  changeRole = async (req: Request, res: Response): Promise<void> => {
    const trainer = await this.changeTrainerRole.execute({
      targetId: String(req.params.id),
      newRole: req.body.role,
      currentUserId: req.user!.id,
    });
    res.status(200).json({
      message: 'Perfil de acesso atualizado com sucesso!',
      data: presentTrainer(trainer, req.user),
    });
  };

  // POST /trainers/:trainerId/captures
  capture = async (req: Request, res: Response): Promise<void> => {
    const pokemon = await this.capturePokemon.execute(
      String(req.params.trainerId),
      req.body,
    );
    res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: presentPokemon(pokemon),
    });
  };

  // GET /trainers/:trainerId/team
  team = async (req: Request, res: Response): Promise<void> => {
    const { trainer, pokemons } = await this.getTeam.execute(
      String(req.params.trainerId),
    );
    res.status(200).json({
      data: {
        trainer: presentTrainer(trainer, req.user),
        team: pokemons.map(presentPokemon),
      },
      meta: { size: pokemons.length, maxSize: MAX_TEAM_SIZE },
    });
  };
}
