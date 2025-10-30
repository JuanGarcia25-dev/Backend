const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB conectado exitosamente');
    
    // Listar las bases de datos
    const admin = mongoose.connection.db.admin();
    const dbs = await admin.listDatabases();
    console.log('📊 Bases de datos disponibles:', dbs.databases.map(db => db.name));
    
    // Verificar si la base de datos arroyo_seco existe
    const dbExists = dbs.databases.some(db => db.name === 'arroyo_seco');
    if (dbExists) {
      console.log('✅ Base de datos "arroyo_seco" encontrada');
      
      // Listar colecciones
      const collections = await mongoose.connection.db.listCollections().toArray();
      console.log('📁 Colecciones existentes:', collections.map(col => col.name));
    } else {
      console.log('ℹ️  Base de datos "arroyo_seco" se creará automáticamente');
    }
    
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    process.exit(1);
  }
};

testConnection();
