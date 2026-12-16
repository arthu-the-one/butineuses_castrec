import type { Request, Response, NextFunction } from 'express';

// Erreur HTTP de base
export class HttpError extends Error {
    constructor(
        readonly statusCode: number,
        message: string
    ) {
        super(message);
        this.name = this.constructor.name;
    }
}

// Erreurs de l'api

// // Erreur de validation (400)
export class ValidationError extends HttpError {
    constructor(message = 'Échec de validation') {
        super(400, message);
    }
}

// // Ressource introuvable (404)
export class NotFoundError extends HttpError {
    constructor(message = 'Ressource introuvable') {
        super(404, message);
    }
}

// // Conflit avec une ressource existante (409)
export class ConflictError extends HttpError {
    constructor(message = 'Conflit avec une ressource existante') {
        super(409, message);
    }
}

// Middleware de gestion des erreurs
export function errMiddleware(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({
            error: err.message
        });
        return;
    }

    console.error('Erreur inattendue :', err);

    res.status(500).json({
        error: 'Erreur interne du serveur'
    });
}