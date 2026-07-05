import mongoose from 'mongoose';

/**
 * Conecta ao MongoDB usando a URI definida em MONGODB_URI.
 * Encerra o processo caso a conexão falhe, pois a API não tem
 * utilidade sem banco de dados.
 */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Erro ao conectar ao MongoDB: ${error.message}`);
    process.exit(1);
  }
}
