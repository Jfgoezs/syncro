const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando semilla de datos...');

  // Crear tareas por defecto
  const defaultTasks = [
    'Hacer ejercicio',
    'Comer bien',
    'Hacer avena',
    'Skincare am',
    'Skincare pm',
    'Estirar'
  ];

  for (const taskName of defaultTasks) {
    await prisma.task.upsert({
      where: { name: taskName },
      update: {},
      create: {
        name: taskName,
        isActive: true
      }
    });
  }

  console.log('✅ Tareas creadas:', defaultTasks.length);

  // Crear rutinas de ejemplo
  const routine1 = await prisma.workoutRoutine.upsert({
    where: { name: 'Rutina de Fuerza' },
    update: {},
    create: {
      name: 'Rutina de Fuerza',
      description: 'Rutina enfocada en fuerza y resistencia',
      exercises: {
        create: [
          { name: 'Press de banca' },
          { name: 'Sentadillas' },
          { name: 'Peso muerto' }
        ]
      }
    }
  });

  const routine2 = await prisma.workoutRoutine.upsert({
    where: { name: 'Rutina de Volumen' },
    update: {},
    create: {
      name: 'Rutina de Volumen',
      description: 'Rutina para hipertrofia muscular',
      exercises: {
        create: [
          { name: 'Curl de bíceps' },
          { name: 'Press militar' },
          { name: 'Dominadas' }
        ]
      }
    }
  });

  console.log('✅ Rutinas de ejemplo creadas');
  console.log('🎉 Semilla completada!');
}

main()
  .catch((e) => {
    console.error('❌ Error en semilla:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });