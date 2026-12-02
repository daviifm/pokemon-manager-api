// src/infrastructure/http/controllers/pokedex-controller.ts
import { Request, Response } from 'express';
import { SearchPokedexUseCase } from '@application/use-cases/search-pokedex';
import { presentPokedexEntry } from './presenters';

export class PokedexController {
  constructor(private readonly searchPokedex: SearchPokedexUseCase) {}

  search = async (req: Request, res: Response): Promise<void> => {
    const { name } = req.query as { name: string };
    const details = await this.searchPokedex.execute(name);
    res.status(200).json({ data: presentPokedexEntry(details) });
  };
}
