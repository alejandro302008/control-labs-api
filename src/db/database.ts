
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Configuración de PostgreSQL
export const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'control_labs',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
});

// Detectar errores inesperados de conexión
pool.on('error', (error) => {
    console.error('Error inesperado en PostgreSQL:', error);
});
