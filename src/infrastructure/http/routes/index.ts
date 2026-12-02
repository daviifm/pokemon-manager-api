// src/infrastructure/http/routes/index.ts
import { Router } from 'express';
import { authRoutes } from './auth-routes';
import { meRoutes } from './me-routes';
import { pokedexRoutes } from './pokedex-routes';
import { pokemonRoutes } from './pokemon-routes';
import { trainerRoutes } from './trainer-routes';

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/me', meRoutes);
routes.use('/pokedex', pokedexRoutes);
routes.use('/pokemons', pokemonRoutes);
routes.use('/trainers', trainerRoutes);

export { routes };
