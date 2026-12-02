"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/main/config/swagger-generator.ts
const path_1 = __importDefault(require("path"));
const swagger_autogen_1 = __importDefault(require("swagger-autogen"));
const baseStatsExample = {
    hp: 45,
    attack: 49,
    defense: 49,
    specialAttack: 65,
    specialDefense: 65,
    speed: 45,
};
const trainerId = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const pokemon = {
    id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
    pokedexNumber: 1,
    name: 'bulbasaur',
    types: ['grass', 'poison'],
    level: 5,
    baseStats: { ...baseStatsExample, total: 318 },
    trainerId,
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    baseExperience: 64,
    height: 7,
    weight: 69,
};
// Nunca há campo de senha nas respostas (nem o hash).
const trainer = {
    id: trainerId,
    name: 'Ash Ketchum',
    city: 'Pallet Town',
    role: 'TRAINER',
    email: 'ash@pallet.com',
};
const tokens = {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    refreshToken: '9f2c4e7a1b3d5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4',
    tokenType: 'Bearer',
    expiresIn: '15m',
};
const doc = {
    info: {
        version: '3.0.0',
        title: 'PokéManager API',
        description: 'API RESTful para gerenciamento de um catálogo de Pokémons voltado ao competitivo/Nuzlocke (tipos, status base e sprites), construída com Clean Architecture, PostgreSQL (Prisma), validação com Zod, integração com a PokéAPI e autenticação JWT com controle de acesso por perfil (RBAC). Para usar as rotas protegidas: faça login em /auth/login, copie o accessToken e cole no botão Authorize.',
    },
    // Sem `host` fixo: o Swagger chama a API na mesma origem em que a página foi
    // aberta (localhost ou a URL de produção).
    servers: [{ url: '/', description: 'Mesmo servidor da documentação' }],
    consumes: ['application/json'],
    produces: ['application/json'],
    tags: [
        {
            name: 'Auth',
            description: 'Cadastro, login (JWT), perfil, renovação de sessão e logout',
        },
        {
            name: 'Me',
            description: 'Time do treinador logado (o id vem do token)',
        },
        {
            name: 'Pokedex',
            description: 'Consulta direta à PokéAPI oficial (sem salvar no banco)',
        },
        {
            name: 'Pokemons',
            description: 'Catálogo de Pokémons (dados enriquecidos pela PokéAPI)',
        },
        {
            name: 'Trainers',
            description: 'Treinadores e seus times (máximo de 6 Pokémons)',
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Cole apenas o accessToken recebido no login (sem a palavra Bearer).',
            },
        },
    },
    definitions: {
        Pokemon: pokemon,
        CreatePokemon: {
            $name: 'bulbasaur',
            type: 'grass',
            $level: 5,
            trainerId: trainerId,
        },
        ReplacePokemon: { $level: 20, trainerId: trainerId },
        PatchLevel: { $level: 36 },
        PokemonResponse: { data: pokemon },
        PokemonCreatedResponse: {
            message: 'Pokémon cadastrado com sucesso!',
            data: pokemon,
        },
        PokemonListResponse: {
            data: [pokemon],
            meta: { page: 1, limit: 10, total: 1 },
        },
        PokemonListSimpleResponse: { data: [pokemon] },
        PokemonStats: {
            totalPokemons: 3,
            typesCount: { grass: 1, poison: 1, fire: 1 },
        },
        PokedexEntryResponse: {
            data: {
                pokedexNumber: 1,
                name: 'bulbasaur',
                types: ['grass', 'poison'],
                baseStats: { ...baseStatsExample, total: 318 },
                spriteUrl: pokemon.spriteUrl,
                baseExperience: 64,
                height: 7,
                weight: 69,
            },
        },
        CapturePokemon: { $name: 'bulbasaur', level: 5 },
        PokemonCapturedResponse: {
            message: 'Pokémon capturado com sucesso!',
            data: pokemon,
        },
        TrainerTeamResponse: {
            data: { trainer, team: [pokemon] },
            meta: { size: 1, maxSize: 6 },
        },
        Trainer: trainer,
        RegisterTrainer: {
            $name: 'Ash Ketchum',
            $email: 'ash@pallet.com',
            $city: 'Pallet Town',
            $password: 'pikachu123',
        },
        Login: { $email: 'ash@pallet.com', $password: 'pikachu123' },
        LoginResponse: {
            message: 'Login realizado com sucesso!',
            data: { trainer, ...tokens },
        },
        RefreshToken: {
            $refreshToken: '9f2c4e7a1b3d5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4',
        },
        MeResponse: { data: trainer },
        LogoutResponse: { message: 'Sessão encerrada com sucesso.' },
        RefreshResponse: { message: 'Token renovado com sucesso!', data: tokens },
        ChangeRole: { $role: 'GYM_LEADER' },
        MyTeamResponse: { data: [pokemon], meta: { size: 1, maxSize: 6 } },
        UpdateTrainer: { city: 'Viridian City' },
        TrainerCreatedResponse: {
            message: 'Treinador cadastrado com sucesso!',
            data: trainer,
        },
        TrainerListResponse: { data: [trainer] },
        ErrorResponse: {
            status: 'error',
            statusCode: 404,
            message: 'Pokémon não encontrado no banco de dados',
        },
        UnauthorizedResponse: {
            status: 'error',
            statusCode: 401,
            message: 'Token JWT não fornecido',
        },
        ForbiddenResponse: {
            status: 'error',
            statusCode: 403,
            message: 'Acesso não autorizado para este recurso',
        },
        TooManyRequestsResponse: {
            status: 'error',
            statusCode: 429,
            message: 'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
        },
        ValidationErrorResponse: {
            status: 'error',
            statusCode: 400,
            message: 'Dados de entrada inválidos',
            details: [{ field: 'level', message: 'O nível deve ser no máximo 100' }],
        },
    },
};
const outputFile = path_1.default.resolve(__dirname, 'swagger-output.json');
// O gerador parte do app.ts, que monta '/api/v1' -> routes -> pokemon-routes.
const endpointsFiles = [path_1.default.resolve(__dirname, '../app.ts')];
(0, swagger_autogen_1.default)({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
