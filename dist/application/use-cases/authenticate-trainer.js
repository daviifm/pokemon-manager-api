"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticateTrainerUseCase = void 0;
const unauthorized_error_1 = require("../../domain/errors/unauthorized-error.js");
const issue_token_pair_1 = require("./issue-token-pair");
// Mesma mensagem para "e-mail não existe" e "senha errada": assim um atacante
// não descobre quais e-mails estão cadastrados (enumeração de usuários - OWASP).
const INVALID_CREDENTIALS = 'E-mail ou senha inválidos';
class AuthenticateTrainerUseCase {
    trainerRepository;
    hashProvider;
    tokenProvider;
    tokenRepository;
    constructor(trainerRepository, hashProvider, tokenProvider, tokenRepository) {
        this.trainerRepository = trainerRepository;
        this.hashProvider = hashProvider;
        this.tokenProvider = tokenProvider;
        this.tokenRepository = tokenRepository;
    }
    async execute({ email, password }) {
        const trainer = await this.trainerRepository.findByEmail(email);
        // Treinador sem senha = cadastrado antes da Entrega 3: não consegue logar.
        if (!trainer || !trainer.passwordHash) {
            throw new unauthorized_error_1.UnauthorizedError(INVALID_CREDENTIALS);
        }
        const passwordMatches = await this.hashProvider.compareHash(password, trainer.passwordHash);
        if (!passwordMatches) {
            throw new unauthorized_error_1.UnauthorizedError(INVALID_CREDENTIALS);
        }
        // Emite o par e registra o refresh token no banco (uma nova sessão).
        const tokens = await (0, issue_token_pair_1.issueTokenPair)(trainer, this.tokenProvider, this.tokenRepository);
        return { trainer, tokens };
    }
}
exports.AuthenticateTrainerUseCase = AuthenticateTrainerUseCase;
