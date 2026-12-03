import { Request, Response, NextFunction } from 'express';
import { ICreateUserDTO } from '../dtos/user.dto';
import { USER_ROLES, ACCOUNT_STATUSES } from '../types/user.types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isCreateUserDTO = (value: unknown): value is ICreateUserDTO => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }

    const user = value as Record<string, unknown>;

    return (
        typeof user.nombre === 'string' && user.nombre.trim() !== '' &&
        typeof user.email === 'string' && EMAIL_REGEX.test(user.email) &&
        typeof user.password === 'string' && user.password.length >= 8 &&
        typeof user.rol === 'string' && (USER_ROLES as readonly string[]).includes(user.rol) &&
        (user.estado === undefined || (typeof user.estado === 'string' && (ACCOUNT_STATUSES as readonly string[]).includes(user.estado)))
    );
};

export const validateUserPayload = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const body: unknown = req.body;
    if (!isCreateUserDTO(body)) {
        res.status(400).json({
            success: false,
            error: 'Datos del usuario inválidos o incompletos.'
        });
        return;
    }
    next();
};