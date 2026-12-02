// jest.config.ts
import type { Config } from 'jest';

const config: Config = {
  // 1. Motor de compilação TS sob demanda para os testes
  preset: 'ts-jest',
  testEnvironment: 'node',
  // O tsconfig usa module "NodeNext"; nos testes, o ts-jest compila para CommonJS
  // (o formato que o Jest executa), sem o aviso TS151002.
  transform: {
    '^.+\\.[tj]s$': [
      'ts-jest',
      { tsconfig: { module: 'commonjs', moduleResolution: 'node10', allowJs: true } },
    ],
  },
  // O cockatiel (retry/circuit breaker) só é distribuído como ESM: ele é o único
  // pacote de node_modules que o Jest precisa converter para CommonJS.
  transformIgnorePatterns: ['/node_modules/(?!cockatiel/)'],

  // 2. Onde procurar arquivos de teste
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: [
    '**/*.spec.ts', // Padrão unitário (especificação de comportamento)
    '**/*.test.ts', // Padrão integração / E2E
  ],

  // Carrega o .env.test antes de qualquer import (o env.ts valida no import)
  setupFiles: ['<rootDir>/tests/setup-env.ts'],

  // 3. Limpeza automática de espiões e mocks antes de cada teste
  clearMocks: true,

  // 4. Mapeamento dos Path Aliases idêntico ao tsconfig.json
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@application/(.*)$': '<rootDir>/src/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@main/(.*)$': '<rootDir>/src/main/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
  },

  // 5. Cobertura de Código (Code Coverage): regras de negócio (domínio + casos de uso)
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/application/use-cases/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
    // Interfaces puras (contratos) não têm código executável em JavaScript
    '!src/domain/repositories/**',
    '!src/domain/providers/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text-summary', 'text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

export default config;
