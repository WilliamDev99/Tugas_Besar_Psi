import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sourceDir = 'C:\\Users\\PC\\.gemini\\antigravity-ide\\brain\\72c96ed2-572d-4538-87fb-62f2a0d23810';
const destDir = path.join(__dirname, '..', 'uploads');

const mapping = {
  source: 'media__1781696275279.jpg',
  target: 'tehbotol.jpg',
  sku: 'MNM-002',
  imageDbPath: '/uploads/tehbotol.jpg'
};

async function main() {
  console.log('Copying Teh Botol image...');
  const sourcePath = path.join(sourceDir, mapping.source);
  const destPath = path.join(destDir, mapping.target);

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, destPath);
    console.log(`Successfully copied ${mapping.source} -> ${mapping.target}`);
  } else {
    throw new Error(`Source file not found: ${sourcePath}`);
  }

  console.log('Updating database record for Teh Botol...');
  const product = await prisma.product.findUnique({
    where: { sku: mapping.sku }
  });

  if (product) {
    await prisma.product.update({
      where: { sku: mapping.sku },
      data: { image: mapping.imageDbPath }
    });
    console.log(`Updated product ${product.name} (SKU: ${mapping.sku}) image to ${mapping.imageDbPath}`);
  } else {
    console.warn(`Warning: Product with SKU ${mapping.sku} not found in database.`);
  }

  console.log('Teh Botol update completed successfully.');
}

main()
  .catch(e => {
    console.error('Error during Teh Botol update:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
