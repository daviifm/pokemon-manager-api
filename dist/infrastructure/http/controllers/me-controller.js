"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeController = void 0;
const trainer_1 = require("../../../domain/entities/trainer.js");
const presenters_1 = require("./presenters");
// Rotas "/me/team" (o perfil fica em GET /auth/me): tudo acontece em nome de quem está logado. O id do treinador
// SEMPRE vem do token (req.user), nunca da URL ou do corpo — assim ninguém
// consegue agir em nome de outra pessoa trocando um id na requisição.
class MeController {
    getTeam;
    capturePokemon;
    releasePokemon;
    constructor(getTeam, capturePokemon, releasePokemon) {
        this.getTeam = getTeam;
        this.capturePokemon = capturePokemon;
        this.releasePokemon = releasePokemon;
    }
    // GET /me/team
    team = async (req, res) => {
        const { pokemons } = await this.getTeam.execute(req.user.id);
        res.status(200).json({
            data: pokemons.map(presenters_1.presentPokemon),
            meta: { size: pokemons.length, maxSize: trainer_1.MAX_TEAM_SIZE },
        });
    };
    // POST /me/team/catch
    catch = async (req, res) => {
        const pokemon = await this.capturePokemon.execute(req.user.id, req.body);
        res.status(201).json({
            message: 'Pokémon capturado com sucesso!',
            data: (0, presenters_1.presentPokemon)(pokemon),
        });
    };
    // DELETE /me/team/:captureId
    release = async (req, res) => {
        await this.releasePokemon.execute({
            captureId: String(req.params.captureId),
            currentUserId: req.user.id,
            currentUserRole: req.user.role,
        });
        res.status(204).send();
    };
}
exports.MeController = MeController;
