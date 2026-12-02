// src/@types/express/index.d.ts
// Ensina o TypeScript que, depois do ensureAuthenticated, o Request carrega
// o usuário autenticado (extraído do token JWT) em `req.user`.
declare namespace Express {
  export interface Request {
    user?: {
      id: string;
      role: 'TRAINER' | 'GYM_LEADER';
    };
  }
}
