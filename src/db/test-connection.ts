import { pool } from './database';

async function testConnection(): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database,
        current_user AS usuario,
        current_schema() AS esquema
    `);

    console.log('CONEXION EXITOSA CON POSTGRESQL');
    console.log(result.rows[0]);

  } catch (error) {
    console.error('ERROR DE CONEXION:', error);
    process.exitCode = 1;

  } finally {
    await pool.end();
  }
}

void testConnection();
