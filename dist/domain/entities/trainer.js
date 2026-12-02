"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Trainer = exports.TRAINER_ROLES = exports.MAX_TEAM_SIZE = void 0;
// src/domain/entities/trainer.ts
const validation_error_1 = require("../errors/validation-error.js");
// Regra de negócio do universo Pokémon: um treinador carrega no máximo 6 Pokémons.
exports.MAX_TEAM_SIZE = 6;
// Perfis de acesso (RBAC). TRAINER = treinador comum (o "USER" do material);
// GYM_LEADER = líder de ginásio, o administrador do sistema.
exports.TRAINER_ROLES = ['TRAINER', 'GYM_LEADER'];
class Trainer {
    id;
    name;
    email;
    city;
    role;
    passwordHash;
    constructor(props) {
        if (!props.id?.trim()) {
            throw new validation_error_1.ValidationError('O id do treinador é obrigatório');
        }
        const name = props.name?.trim();
        if (!name) {
            throw new validation_error_1.ValidationError('O nome do treinador é obrigatório');
        }
        const email = props.email?.trim().toLowerCase();
        if (!email || !email.includes('@')) {
            throw new validation_error_1.ValidationError('O e-mail do treinador é inválido');
        }
        const city = props.city?.trim();
        if (!city) {
            throw new validation_error_1.ValidationError('A cidade do treinador é obrigatória');
        }
        const role = props.role ?? 'TRAINER';
        if (!exports.TRAINER_ROLES.includes(role)) {
            throw new validation_error_1.ValidationError(`Perfil inválido. Use: ${exports.TRAINER_ROLES.join(', ')}`);
        }
        this.id = props.id;
        this.name = name;
        this.email = email;
        this.city = city;
        this.role = role;
        this.passwordHash = props.passwordHash ?? null;
    }
    get isGymLeader() {
        return this.role === 'GYM_LEADER';
    }
    // Entidade imutável: alterações geram uma NOVA instância (revalidada).
    with(changes) {
        return new Trainer({
            id: this.id,
            name: changes.name ?? this.name,
            email: changes.email ?? this.email,
            city: changes.city ?? this.city,
            role: changes.role ?? this.role,
            passwordHash: changes.passwordHash !== undefined
                ? changes.passwordHash
                : this.passwordHash,
        });
    }
}
exports.Trainer = Trainer;
