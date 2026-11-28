import { randomUUID } from 'node:crypto';
import { Environment } from '../types/environment.types';
import { AppError } from '../utils/app-error';
import { Body, requireNumber, requireString, pickAllowed } from '../utils/validators';

const environments = new Map<string, Environment>();

function findOrFail(id: string): Environment {
  const env = environments.get(id);
  if (!env) throw AppError.notFound(`No existe un ambiente con id ${id}.`);
  return env;
}

export class EnvironmentsService {
  static getAll(): Environment[] {
    return [...environments.values()];
  }

  static getById(id: string): Environment {
    return findOrFail(id);
  }

  static create(body: Body): Environment {
    const nombre = requireString(body.nombre, 'nombre');
    const ubicacion = requireString(body.ubicacion, 'ubicacion');
    // Usamos requireNumber para validar la capacidad numérica
    const capacidad = requireNumber(body.capacidad, 'capacidad');

    const now = new Date().toISOString();
    const environment: Environment = {
      id: randomUUID(),
      nombre,
      ubicacion,
      capacidad, // Asignamos la capacidad correcta recibida
      createdAt: now,
      updatedAt: now
    };

    environments.set(environment.id, environment);
    return environment;
  }

  static update(id: string, body: Body): Environment {
    const environment = findOrFail(id);
    pickAllowed(body, ['nombre', 'ubicacion', 'capacidad']);

    if (body.nombre !== undefined) environment.nombre = requireString(body.nombre, 'nombre');
    if (body.ubicacion !== undefined) environment.ubicacion = requireString(body.ubicacion, 'ubicacion');
    if (body.capacidad !== undefined) environment.capacidad = requireNumber(body.capacidad, 'capacidad');

    environment.updatedAt = new Date().toISOString();
    return environment;
  }
}