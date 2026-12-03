export interface ICreateEnvironmentDTO {
  nombre: string;
  ubicacion: string;
  capacidad: number;
}

export interface IUpdateEnvironmentDTO {
  nombre?: string;
  ubicacion?: string;
  capacidad?: number;
}