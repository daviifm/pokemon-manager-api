"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOptionalAuthentication = exports.createEnsureAuthenticated = void 0;
exports.extractBearerToken = extractBearerToken;
const unauthorized_error_1 = require("../../../domain/errors/unauthorized-error.js");
// Extrai o token de "Authorization: Bearer <token>". Qualquer outro formato = 401.
function extractBearerToken(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader)
        return null;
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
        throw new unauthorized_error_1.UnauthorizedError('Formato do token inválido. Use: Authorization: Bearer <token>');
    }
    return token;
}
// Valida o token e preenche req.user. A ordem importa:
// 1. o token está na BLACKLIST (logout)? -> 401 "sessão encerrada";
// 2. a assinatura/validade do JWT confere? -> senão 401.
async function authenticate(token, req, tokenProvider, tokenRepository) {
    if (await tokenRepository.isTokenInvalidated(token)) {
        throw new unauthorized_error_1.UnauthorizedError('Sessão encerrada. Faça login novamente.');
    }
    const payload = tokenProvider.verifyAccessToken(token);
    // Anexa as informações do usuário autenticado no objeto Request do Express
    req.user = { id: payload.sub, role: payload.role };
}
// Recebe o TokenProvider e o TokenRepository por parâmetro (injeção de dependência).
// A instância pronta sai de src/main/factories/make-auth-middlewares.ts.
const createEnsureAuthenticated = (tokenProvider, tokenRepository) => async (req, _res, next) => {
    try {
        const token = extractBearerToken(req);
        if (!token) {
            throw new unauthorized_error_1.UnauthorizedError('Token JWT não fornecido');
        }
        await authenticate(token, req, tokenProvider, tokenRepository);
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.createEnsureAuthenticated = createEnsureAuthenticated;
// Versão "opcional": rotas públicas que mostram MAIS dados para quem está logado
// (ex: o e-mail do treinador só aparece para ele mesmo ou para o líder).
// Sem token = segue como anônimo; token presente mas inválido = 401.
const createOptionalAuthentication = (tokenProvider, tokenRepository) => async (req, _res, next) => {
    try {
        const token = extractBearerToken(req);
        if (token) {
            await authenticate(token, req, tokenProvider, tokenRepository);
        }
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.createOptionalAuthentication = createOptionalAuthentication;
