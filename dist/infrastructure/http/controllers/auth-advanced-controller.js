"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthAdvancedController = void 0;
const ensure_authenticated_1 = require("../middlewares/ensure-authenticated");
const presenters_1 = require("./presenters");
// Ciclo de vida da sessão: quem sou eu, renovar e encerrar.
class AuthAdvancedController {
    getCurrentUser;
    refreshTokenUseCase;
    logoutUseCase;
    constructor(getCurrentUser, refreshTokenUseCase, logoutUseCase) {
        this.getCurrentUser = getCurrentUser;
        this.refreshTokenUseCase = refreshTokenUseCase;
        this.logoutUseCase = logoutUseCase;
    }
    // GET /auth/me
    me = async (req, res) => {
        const trainer = await this.getCurrentUser.execute(req.user.id);
        res.status(200).json({ data: (0, presenters_1.presentTrainer)(trainer, req.user) });
    };
    // POST /auth/refresh-token
    refreshToken = async (req, res) => {
        const tokens = await this.refreshTokenUseCase.execute(req.body.refreshToken);
        res
            .status(200)
            .json({ message: 'Token renovado com sucesso!', data: tokens });
    };
    // POST /auth/logout
    logout = async (req, res) => {
        await this.logoutUseCase.execute({
            userId: req.user.id,
            accessToken: (0, ensure_authenticated_1.extractBearerToken)(req), // já validado pelo ensureAuthenticated
        });
        res.status(200).json({ message: 'Sessão encerrada com sucesso.' });
    };
}
exports.AuthAdvancedController = AuthAdvancedController;
