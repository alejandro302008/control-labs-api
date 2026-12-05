export interface ICreateEquipmentDTO {
  nombre: string;
  serial: string;
  ambienteId: string;
  estado?: 'disponible' | 'en_uso' | 'mantenimiento';
}