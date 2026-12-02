"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const presenters_1 = require("./presenters");
class AuthController {
    registerTrainer;
    authenticateTrainer;
    constructor(registerTrainer, authenticateTrainer) {
        this.registerTrainer = registerTrainer;
        this.authenticateTrainer = authenticateTrainer;
    }
    // POST /auth/register
    register = async (req, res) => {
        const trainer = await this.registerTrainer.execute(req.body);
        res.status(201).json({
            message: 'Treinador cadastrado com sucesso! Faça login para obter seu token.',
            data: (0, presenters_1.presentTrainer)(trainer, { id: trainer.id, role: trainer.role }),
        });
    };
    // POST /auth/login
    login = async (req, res) => {
        const { trainer, tokens } = await this.authenticateTrainer.execute(req.body);
        res.status(200).json({
            message: 'Login realizado com sucesso!',
            data: {
                trainer: (0, presenters_1.presentTrainer)(trainer, {
                    id: trainer.id,
                    role: trainer.role,
                }),
                ...tokens,
            },
        });
    };
}
exports.AuthController = AuthController;
