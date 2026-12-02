// src/infrastructure/http/controllers/me-controller.ts
import { Request, Response } from 'express';
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { GetTrainerTeamUseCase } from '@application/use-cases/get-trainer-team';
import { ReleasePokemonUseCase } from '@application/use-cases/release-pokemon';
import { MAX_TEAM_SIZE } from '@domain/entities/trainer';
import { presentPokemon } from './presenters';

// Rotas "/me/team" (o perfil fica em GET /auth/me): tudo acontece em nome de quem está logado. O id do treinador
// SEMPRE vem do token (req.user), nunca da URL ou do corpo — assim ninguém
// consegue agir em nome de outra pessoa trocando um id na requisição.
export class MeController {
  constructor(
    private readonly getTeam: GetTrainerTeamUseCase,
    private readonly capturePokemon: CapturePokemonUseCase,
    private readonly releasePokemon: ReleasePokemonUseCase,
  ) {}

  // GET /me/team
  team = async (req: Request, res: Response): Promise<void> => {
    const { pokemons } = await this.getTeam.execute(req.user!.id);
    res.status(200).json({
      data: pokemons.map(presentPokemon),
      meta: { size: pokemons.length, maxSize: MAX_TEAM_SIZE },
    });
  };

  // POST /me/team/catch
  catch = async (req: Request, res: Response): Promise<void> => {
    const pokemon = await this.capturePokemon.execute(req.user!.id, req.body);
    res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: presentPokemon(pokemon),
    });
  };

  // DELETE /me/team/:captureId
  release = async (req: Request, res: Response): Promise<void> => {
    await this.releasePokemon.execute({
      captureId: String(req.params.captureId),
      currentUserId: req.user!.id,
      currentUserRole: req.user!.role,
    });
    res.status(204).send();
  };
}
