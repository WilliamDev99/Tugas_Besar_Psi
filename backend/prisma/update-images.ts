import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const updates = [
  { sku: 'MKN-002', image: '/uploads/chitato.jpg' },
  { sku: 'MNM-001', image: '/uploads/aqua.jpg' },
  { sku: 'RMH-001', image: '/uploads/sunlight.jpg' },
  { sku: 'RMH-002', image: '/uploads/rinso.jpg' },
  { sku: 'MKN-001', image: '/uploads/indomie.png' }
];

async function main() {
  console.log('Starting product image update in database...');

  for (const update of updates) {
    const product = await prisma.product.findUnique({
      where: { sku: update.sku }
    });

    if (product) {
      await prisma.product.update({
        where: { sku: update.sku },
        data: { image: update.image }
      });
      console.log(`Updated product ${product.name} (SKU: ${update.sku}) image to ${update.image}`);
    } else {
      console.warn(`Warning: Product with SKU ${update.sku} not found in database.`);
    }
  }

  console.log('Database update completed successfully.');
}

main()
  .catch(e => {
    console.error('Error updating product images:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
