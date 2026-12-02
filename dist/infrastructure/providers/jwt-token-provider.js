"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtTokenProvider = void 0;
// src/infrastructure/providers/jwt-token-provider.ts
const node_crypto_1 = require("node:crypto");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const trainer_1 = require("../../domain/entities/trainer.js");
const unauthorized_error_1 = require("../../domain/errors/unauthorized-error.js");
// Fixar o algoritmo impede o ataque "alg: none" / troca de algoritmo (OWASP).
const ALGORITHM = 'HS256';
class JwtTokenProvider {
    config;
    constructor(config) {
        this.config = config;
    }
    get accessTokenExpiresIn() {
        return this.config.expiresIn;
    }
    // Access token (JWT): curto e autocontido, carrega o perfil para o RBAC.
    generateAccessToken({ sub, role }) {
        return jsonwebtoken_1.default.sign({ role }, this.config.secret, {
            subject: sub,
            algorithm: ALGORITHM,
            expiresIn: this.config.expiresIn,
        });
    }
    verifyAccessToken(token) {
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, this.config.secret, {
                algorithms: [ALGORITHM],
            });
        }
        catch {
            // Assinatura errada, expirado, malformado... tudo vira o mesmo 401.
            throw new unauthorized_error_1.UnauthorizedError('Token JWT inválido ou expirado');
        }
        if (typeof decoded === 'string' ||
            typeof decoded.sub !== 'string' ||
            typeof decoded.exp !== 'number' ||
            !trainer_1.TRAINER_ROLES.includes(decoded.role)) {
            throw new unauthorized_error_1.UnauthorizedError('Token JWT inválido ou expirado');
        }
        return {
            sub: decoded.sub,
            role: decoded.role,
            exp: decoded.exp,
        };
    }
    // Refresh token: valor OPACO (64 caracteres aleatórios), não um JWT. Ele só tem
    // valor enquanto existir no banco — é isso que permite revogá-lo no logout.
    generateRefreshToken() {
        const days = this.config.refreshTokenExpiresInDays;
        return {
            token: (0, node_crypto_1.randomBytes)(32).toString('hex'),
            expiresIn: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        };
    }
}
exports.JwtTokenProvider = JwtTokenProvider;
