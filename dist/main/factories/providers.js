"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeHashProvider = makeHashProvider;
exports.makeTokenProvider = makeTokenProvider;
const bcrypt_hash_provider_1 = require("../../infrastructure/providers/bcrypt-hash-provider.js");
const jwt_token_provider_1 = require("../../infrastructure/providers/jwt-token-provider.js");
const env_1 = require("../../infrastructure/config/env.js");
let hashProvider;
let tokenProvider;
function makeHashProvider() {
    hashProvider ??= new bcrypt_hash_provider_1.BcryptHashProvider();
    return hashProvider;
}
function makeTokenProvider() {
    tokenProvider ??= new jwt_token_provider_1.JwtTokenProvider({
        secret: env_1.env.JWT_SECRET,
        expiresIn: env_1.env.JWT_EXPIRES_IN,
        refreshTokenExpiresInDays: env_1.env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
    });
    return tokenProvider;
}
