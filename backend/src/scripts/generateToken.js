import jwt from 'jsonwebtoken';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import dotenv from 'dotenv';

// Apunta al .env de la raíz del proyecto sin importar desde dónde se corra
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../../.env') });

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET no encontrado. Verifica tu archivo .env');
  process.exit(1);
}

const token = jwt.sign(
  {
    id:    '685a1234b5c6d7e8f9000001',
    role:  'admin',
    email: 'admin@test.com',
  },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

console.log('\n✅ Token generado:\n');
console.log('Bearer', token);
console.log('\n📋 Cópialo en el header Authorization de Postman\n');