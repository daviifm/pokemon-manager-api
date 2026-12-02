"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrainerController = void 0;
const trainer_1 = require("../../../domain/entities/trainer.js");
const presenters_1 = require("./presenters");
class TrainerController {
    registerTrainer;
    listTrainers;
    getById;
    updateTrainer;
    deleteTrainer;
    capturePokemon;
    getTeam;
    changeTrainerRole;
    constructor(registerTrainer, listTrainers, getById, updateTrainer, deleteTrainer, capturePokemon, getTeam, changeTrainerRole) {
        this.registerTrainer = registerTrainer;
        this.listTrainers = listTrainers;
        this.getById = getById;
        this.updateTrainer = updateTrainer;
        this.deleteTrainer = deleteTrainer;
        this.capturePokemon = capturePokemon;
        this.getTeam = getTeam;
        this.changeTrainerRole = changeTrainerRole;
    }
    // POST /trainers (mantido da Entrega 2): agora é o mesmo cadastro do /auth/register.
    create = async (req, res) => {
        const trainer = await this.registerTrainer.execute(req.body);
        res.status(201).json({
            message: 'Treinador cadastrado com sucesso!',
            data: (0, presenters_1.presentTrainer)(trainer, { id: trainer.id, role: trainer.role }),
        });
    };
    list = async (req, res) => {
        const trainers = await this.listTrainers.execute();
        res
            .status(200)
            .json({ data: trainers.map((t) => (0, presenters_1.presentTrainer)(t, req.user)) });
    };
    show = async (req, res) => {
        const trainer = await this.getById.execute(String(req.params.id));
        res.status(200).json({ data: (0, presenters_1.presentTrainer)(trainer, req.user) });
    };
    update = async (req, res) => {
        const trainer = await this.updateTrainer.execute(String(req.params.id), req.body);
        res.status(200).json({
            message: 'Treinador atualizado com sucesso!',
            data: (0, presenters_1.presentTrainer)(trainer, req.user),
        });
    };
    remove = async (req, res) => {
        await this.deleteTrainer.execute(String(req.params.id));
        res.status(204).send();
    };
    // PATCH /trainers/:id/role (só GYM_LEADER)
    changeRole = async (req, res) => {
        const trainer = await this.changeTrainerRole.execute({
            targetId: String(req.params.id),
            newRole: req.body.role,
            currentUserId: req.user.id,
        });
        res.status(200).json({
            message: 'Perfil de acesso atualizado com sucesso!',
            data: (0, presenters_1.presentTrainer)(trainer, req.user),
        });
    };
    // POST /trainers/:trainerId/captures
    capture = async (req, res) => {
        const pokemon = await this.capturePokemon.execute(String(req.params.trainerId), req.body);
        res.status(201).json({
            message: 'Pokémon capturado com sucesso!',
            data: (0, presenters_1.presentPokemon)(pokemon),
        });
    };
    // GET /trainers/:trainerId/team
    team = async (req, res) => {
        const { trainer, pokemons } = await this.getTeam.execute(String(req.params.trainerId));
        res.status(200).json({
            data: {
                trainer: (0, presenters_1.presentTrainer)(trainer, req.user),
                team: pokemons.map(presenters_1.presentPokemon),
            },
            meta: { size: pokemons.length, maxSize: trainer_1.MAX_TEAM_SIZE },
        });
    };
}
exports.TrainerController = TrainerController;
