
import 'dotenv/config';
import { prisma } from './prisma/prisma';

async function testPrisma() {
  try {
    const users = await prisma.user.findMany();

    console.log('CONEXION EXITOSA CON PRISMA');
    console.log('Usuarios encontrados:', users.length);
    console.log(users);

  } catch (error) {
    console.error('ERROR CON PRISMA:', error);

  } finally {
    await prisma.$disconnect();
  }
}

void testPrisma();
