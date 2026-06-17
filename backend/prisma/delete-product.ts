import prisma from '../src/config/database';

async function main() {
  // Find the product
  const product = await prisma.product.findFirst({
    where: { name: { contains: 'Paracetamol' } },
    include: {
      _count: {
        select: { purchaseItems: true, transactionItems: true }
      }
    }
  });

  if (!product) {
    console.log('❌ Produk "Paracetamol" tidak ditemukan.');
    return;
  }

  console.log(`Found: [ID: ${product.id}] ${product.name} (SKU: ${product.sku})`);

  const hasHistory = product._count.purchaseItems > 0 || product._count.transactionItems > 0;

  if (hasHistory) {
    // Soft delete
    await prisma.product.update({
      where: { id: product.id },
      data: { isActive: false }
    });
    console.log('⚠️ Produk memiliki riwayat transaksi, dinonaktifkan (soft delete).');
  } else {
    // Hard delete
    await prisma.product.delete({ where: { id: product.id } });
    console.log('✅ Produk berhasil dihapus permanen dari database.');
  }

  await prisma.$disconnect();
}

main();
