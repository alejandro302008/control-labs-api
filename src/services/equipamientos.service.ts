import { randomUUID } from 'node:crypto';
import { Equipment } from '../types/equipment.types';
import { AppError } from '../utils/app-error';
import { Body, requireString } from '../utils/validators';

const equipments = new Map<string, Equipment>();

function findOrFail(id: string): Equipment {
  const item = equipments.get(id);
  if (!item) throw AppError.notFound(`No existe un equipamiento con id ${id}.`);
  return item;
}

export class EquipmentService {
  static getAll(ambienteId?: string): Equipment[] {
    let items = [...equipments.values()];
    if (ambienteId) {
      items = items.filter((item) => item.ambienteId === ambienteId);
    }
    return items;
  }

  static create(body: Body): Equipment {
    const nombre = requireString(body.nombre, 'nombre');
    const serial = requireString(body.serial, 'serial');
    const ambienteId = requireString(body.ambienteId, 'ambienteId');

    const now = new Date().toISOString();
    const equipment: Equipment = {
      id: randomUUID(),
      nombre,
      serial,
      ambienteId,
      estado: 'disponible',
      createdAt: now,
      updatedAt: now
    };

    equipments.set(equipment.id, equipment);
    return equipment;
  }

  static update(id: string, body: Body): Equipment {
    const equipment = findOrFail(id);

    if (body.nombre !== undefined) equipment.nombre = requireString(body.nombre, 'nombre');
    if (body.serial !== undefined) equipment.serial = requireString(body.serial, 'serial');
    if (body.estado !== undefined) equipment.estado = requireString(body.estado, 'estado') as any;

    equipment.updatedAt = new Date().toISOString();
    return equipment;
  }
}