
import { randomBytes, scryptSync } from 'node:crypto';
import { pool } from '../db/database';
import { AppError } from '../utils/app-error';
import {
  Body,
  pickAllowed,
  requireEnum,
  requireString
} from '../utils/validators';
import {
  ACCOUNT_STATUSES,
  PublicUser,
  User,
  USER_ROLES
} from '../types/user.types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');

  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function requirePassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < MIN_PASSWORD_LENGTH) {
    throw AppError.badRequest(
      `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
    );
  }

  return value;
}

// Convierte los nombres de PostgreSQL a los tipos del proyecto.
function mapUser(row: any): User {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    passwordHash: row.password_hash,
    rol: row.rol,
    estado: row.estado,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString()
  };
}

// Nunca enviar la contraseña en las respuestas.
function toPublic(user: User): PublicUser {
  const { passwordHash: _omit, ...rest } = user;
  return rest;
}

async function findOrFail(id: string): Promise<User> {
  const result = await pool.query(
    'SELECT * FROM usuarios WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    throw AppError.notFound(`No existe un usuario con id ${id}.`);
  }

  return mapUser(result.rows[0]);
}

export class UsersService {

  static async getAll(): Promise<PublicUser[]> {
    const result = await pool.query(
      'SELECT * FROM usuarios ORDER BY created_at DESC'
    );

    return result.rows.map((row) => toPublic(mapUser(row)));
  }

  static async getById(id: string): Promise<PublicUser> {
    const user = await findOrFail(id);

    return toPublic(user);
  }

  static async create(body: Body): Promise<PublicUser> {
    const nombre = requireString(body.nombre, 'nombre');

    const email = requireString(body.email, 'email').toLowerCase();

    if (!EMAIL_REGEX.test(email)) {
      throw AppError.badRequest(
        'El email no tiene un formato válido.'
      );
    }

    const rol = requireEnum(body.rol, 'rol', USER_ROLES);

    const password = requirePassword(body.password);

    const passwordHash = hashPassword(password);

    try {
      const result = await pool.query(
        `INSERT INTO usuarios
          (nombre, email, password_hash, rol)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [nombre, email, passwordHash, rol]
      );

      return toPublic(mapUser(result.rows[0]));

    } catch (error: any) {
      if (error.code === '23505') {
        throw AppError.conflict(
          `Ya existe un usuario con el email ${email}.`
        );
      }

      throw error;
    }
  }

  static async update(
    id: string,
    body: Body
  ): Promise<PublicUser> {

    const user = await findOrFail(id);

    pickAllowed(body, ['rol', 'estado', 'password']);

    const rol = body.rol !== undefined
      ? requireEnum(body.rol, 'rol', USER_ROLES)
      : user.rol;

    const estado = body.estado !== undefined
      ? requireEnum(body.estado, 'estado', ACCOUNT_STATUSES)
      : user.estado;

    const passwordHash = body.password !== undefined
      ? hashPassword(requirePassword(body.password))
      : user.passwordHash;

    const result = await pool.query(
      `UPDATE usuarios
       SET rol = $1,
           estado = $2,
           password_hash = $3
       WHERE id = $4
       RETURNING *`,
      [rol, estado, passwordHash, id]
    );

    return toPublic(mapUser(result.rows[0]));
  }

  static async softDelete(id: string): Promise<PublicUser> {
    const result = await pool.query(
      `UPDATE usuarios
       SET estado = 'inactivo'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      throw AppError.notFound(
        `No existe un usuario con id ${id}.`
      );
    }

    return toPublic(mapUser(result.rows[0]));
  }
}
