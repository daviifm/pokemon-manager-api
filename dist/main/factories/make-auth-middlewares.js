"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuthentication = exports.ensureAuthenticated = void 0;
// src/main/factories/make-auth-middlewares.ts
// Instâncias prontas dos middlewares de autenticação, já com as dependências
// injetadas. As rotas importam daqui.
const ensure_authenticated_1 = require("../../infrastructure/http/middlewares/ensure-authenticated.js");
const providers_1 = require("./providers");
const repositories_1 = require("./repositories");
const { tokenRepository } = (0, repositories_1.makeRepositories)();
exports.ensureAuthenticated = (0, ensure_authenticated_1.createEnsureAuthenticated)((0, providers_1.makeTokenProvider)(), tokenRepository);
exports.optionalAuthentication = (0, ensure_authenticated_1.createOptionalAuthentication)((0, providers_1.makeTokenProvider)(), tokenRepository);
