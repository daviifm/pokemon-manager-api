"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.helmetOptions = void 0;
exports.helmetOptions = {
    // Oculta a tecnologia do servidor para evitar reconhecimento de exploits do Express
    hidePoweredBy: true,
    // Força HTTPS por 1 ano (incluindo subdomínios e lista de preload do navegador)
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
    },
    // Impede que a API seja incorporada em <iframe> de sites externos (anti-Clickjacking)
    frameguard: {
        action: 'deny',
    },
    // Força o navegador a respeitar o Content-Type (bloqueia sniffing de MIME types)
    noSniff: true,
    // Content Security Policy flexibilizado exclusivamente para permitir o Swagger UI inline
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"], // Permite scripts de visualização do Swagger
            styleSrc: ["'self'", "'unsafe-inline'"], // Permite estilos CSS do Swagger
            imgSrc: ["'self'", 'data:', 'https:'],
            // Em http://localhost, "upgrade-insecure-requests" faria o navegador pedir os
            // arquivos do Swagger via https e quebraria a página. Em produção (https) não faz falta.
            upgradeInsecureRequests: null,
        },
    },
};
