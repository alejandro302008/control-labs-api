
import { Environment } from '../types/environment.types';
import { AppError } from '../utils/app-error';
import {
  Body,
  requirePositiveInt,
  requireString,
  requireEnum,
  pickAllowed
} from '../utils/validators';
import { ENVIRONMENT_TYPES } from '../types/environment.types';
import { pool } from '../db/database';

export class EnvironmentsService {
  static async getAll(): Promise<Environment[]> {
    const result = await pool.query<Environment>(`
      SELECT
        id,
        nombre,
        ubicacion,
        capacidad,
        tipo,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM ambientes
      ORDER BY nombre ASC
    `);

    return result.rows;
  }

  static async getById(id: string): Promise<Environment> {
    const result = await pool.query<Environment>(
      `SELECT
        id,
        nombre,
        ubicacion,
        capacidad,
        tipo,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
       FROM ambientes
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      throw AppError.notFound(`No existe un ambiente con id ${id}.`);
    }

    return result.rows[0];
  }

  static async create(body: Body): Promise<Environment> {
    const nombre = requireString(body.nombre, 'nombre');
    const ubicacion = requireString(body.ubicacion, 'ubicacion');
    const capacidad = requirePositiveInt(body.capacidad, 'capacidad');
    const tipo = requireEnum(body.tipo, 'tipo', ENVIRONMENT_TYPES);

    const result = await pool.query<Environment>(
      `INSERT INTO ambientes (nombre, ubicacion, capacidad, tipo)
       VALUES ($1, $2, $3, $4)
       RETURNING
         id,
         nombre,
         ubicacion,
         capacidad,
         tipo,
         created_at AS "createdAt",
         updated_at AS "updatedAt"`,
      [nombre, ubicacion, capacidad, tipo]
    );

    return result.rows[0];
  }

  static async update(id: string, body: Body): Promise<Environment> {
    pickAllowed(body, ['nombre', 'ubicacion', 'capacidad', 'tipo']);

    const current = await this.getById(id);

    const nombre = body.nombre !== undefined
      ? requireString(body.nombre, 'nombre')
      : current.nombre;

    const ubicacion = body.ubicacion !== undefined
      ? requireString(body.ubicacion, 'ubicacion')
      : current.ubicacion;

    const capacidad = body.capacidad !== undefined
      ? requirePositiveInt(body.capacidad, 'capacidad')
      : current.capacidad;

    const tipo = body.tipo !== undefined
      ? requireEnum(body.tipo, 'tipo', ENVIRONMENT_TYPES)
      : current.tipo;

    const result = await pool.query<Environment>(
      `UPDATE ambientes
       SET nombre = $1,
           ubicacion = $2,
           capacidad = $3,
           tipo = $4,
           updated_at = NOW()
       WHERE id = $5
       RETURNING
         id,
         nombre,
         ubicacion,
         capacidad,
         tipo,
         created_at AS "createdAt",
         updated_at AS "updatedAt"`,
      [nombre, ubicacion, capacidad, tipo, id]
    );

    return result.rows[0];
  }
}
