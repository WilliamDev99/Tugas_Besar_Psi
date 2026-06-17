"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...');
    // Seed Users
    const hashedPassword = await bcryptjs_1.default.hash('password123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@tokoku.com' },
        update: {},
        create: {
            name: 'Administrator',
            email: 'admin@tokoku.com',
            password: hashedPassword,
            role: client_1.Role.ADMIN,
            isActive: true,
        },
    });
    const kasir = await prisma.user.upsert({
        where: { email: 'kasir@tokoku.com' },
        update: {},
        create: {
            name: 'Kasir Demo',
            email: 'kasir@tokoku.com',
            password: hashedPassword,
            role: client_1.Role.KASIR,
            isActive: true,
        },
    });
    const manajer = await prisma.user.upsert({
        where: { email: 'manajer@tokoku.com' },
        update: {},
        create: {
            name: 'Manajer Demo',
            email: 'manajer@tokoku.com',
            password: hashedPassword,
            role: client_1.Role.MANAJER,
            isActive: true,
        },
    });
    console.log('✅ Users seeded:', { admin: admin.email, kasir: kasir.email, manajer: manajer.email });
    // Seed Categories
    const categories = await Promise.all([
        prisma.category.upsert({
            where: { name: 'Makanan' },
            update: {},
            create: { name: 'Makanan', description: 'Produk makanan dan snack' },
        }),
        prisma.category.upsert({
            where: { name: 'Minuman' },
            update: {},
            create: { name: 'Minuman', description: 'Produk minuman dan beverages' },
        }),
        prisma.category.upsert({
            where: { name: 'Elektronik' },
            update: {},
            create: { name: 'Elektronik', description: 'Produk elektronik dan gadget' },
        }),
        prisma.category.upsert({
            where: { name: 'Kebutuhan Rumah' },
            update: {},
            create: { name: 'Kebutuhan Rumah', description: 'Peralatan dan kebutuhan rumah tangga' },
        }),
        prisma.category.upsert({
            where: { name: 'Pakaian' },
            update: {},
            create: { name: 'Pakaian', description: 'Produk pakaian dan fashion' },
        }),
        prisma.category.upsert({
            where: { name: 'Kesehatan' },
            update: {},
            create: { name: 'Kesehatan', description: 'Obat-obatan dan produk kesehatan' },
        }),
    ]);
    console.log('✅ Categories seeded:', categories.length);
    // Seed Suppliers
    const suppliers = await Promise.all([
        prisma.supplier.upsert({
            where: { id: 1 },
            update: {},
            create: {
                name: 'PT Indofood Sukses Makmur',
                phone: '021-57945050',
                email: 'supply@indofood.co.id',
                address: 'Jakarta, Indonesia',
            },
        }),
        prisma.supplier.upsert({
            where: { id: 2 },
            update: {},
            create: {
                name: 'PT Unilever Indonesia',
                phone: '021-7864567',
                email: 'supply@unilever.co.id',
                address: 'Jakarta, Indonesia',
            },
        }),
        prisma.supplier.upsert({
            where: { id: 3 },
            update: {},
            create: {
                name: 'CV Maju Jaya Elektronik',
                phone: '022-87654321',
                email: 'info@majujaya.com',
                address: 'Bandung, Indonesia',
            },
        }),
    ]);
    console.log('✅ Suppliers seeded:', suppliers.length);
    // Seed Customers
    const customers = await Promise.all([
        prisma.customer.upsert({
            where: { id: 1 },
            update: {},
            create: {
                name: 'Budi Santoso',
                phone: '081234567890',
                email: 'budi@email.com',
                address: 'Jl. Merdeka No. 10, Bandung',
                totalPoints: 150,
            },
        }),
        prisma.customer.upsert({
            where: { id: 2 },
            update: {},
            create: {
                name: 'Siti Rahayu',
                phone: '082345678901',
                email: 'siti@email.com',
                address: 'Jl. Ahmad Yani No. 25, Jakarta',
                totalPoints: 320,
            },
        }),
        prisma.customer.upsert({
            where: { id: 3 },
            update: {},
            create: {
                name: 'Andi Pratama',
                phone: '083456789012',
                email: null,
                address: 'Jl. Diponegoro No. 5, Surabaya',
                totalPoints: 0,
            },
        }),
    ]);
    console.log('✅ Customers seeded:', customers.length);
    // Seed Products
    const products = await Promise.all([
        prisma.product.upsert({
            where: { sku: 'MKN-001' },
            update: {},
            create: {
                sku: 'MKN-001',
                name: 'Indomie Goreng Original',
                description: 'Mie instan goreng rasa original',
                categoryId: categories[0].id,
                supplierId: suppliers[0].id,
                purchasePrice: 2500,
                sellingPrice: 3500,
                stock: 200,
                minStock: 50,
                unit: 'pcs',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'MKN-002' },
            update: {},
            create: {
                sku: 'MKN-002',
                name: 'Chitato Rasa Sapi Panggang',
                description: 'Keripik kentang rasa sapi panggang 68g',
                categoryId: categories[0].id,
                supplierId: suppliers[0].id,
                purchasePrice: 7500,
                sellingPrice: 10000,
                stock: 100,
                minStock: 20,
                unit: 'pcs',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'MNM-001' },
            update: {},
            create: {
                sku: 'MNM-001',
                name: 'Aqua 600ml',
                description: 'Air mineral Aqua botol 600ml',
                categoryId: categories[1].id,
                supplierId: suppliers[0].id,
                purchasePrice: 2000,
                sellingPrice: 3000,
                stock: 300,
                minStock: 100,
                unit: 'botol',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'MNM-002' },
            update: {},
            create: {
                sku: 'MNM-002',
                name: 'Teh Botol Sosro 450ml',
                description: 'Teh manis dalam kemasan botol',
                categoryId: categories[1].id,
                supplierId: suppliers[0].id,
                purchasePrice: 3000,
                sellingPrice: 4500,
                stock: 150,
                minStock: 30,
                unit: 'botol',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'ELK-001' },
            update: {},
            create: {
                sku: 'ELK-001',
                name: 'Kabel USB Type-C 1m',
                description: 'Kabel data USB Type-C fast charging 1 meter',
                categoryId: categories[2].id,
                supplierId: suppliers[2].id,
                purchasePrice: 15000,
                sellingPrice: 25000,
                stock: 50,
                minStock: 10,
                unit: 'pcs',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'RMH-001' },
            update: {},
            create: {
                sku: 'RMH-001',
                name: 'Sabun Cuci Piring Sunlight 800ml',
                description: 'Sabun cuci piring Sunlight lemon refill 800ml',
                categoryId: categories[3].id,
                supplierId: suppliers[1].id,
                purchasePrice: 12000,
                sellingPrice: 16000,
                stock: 80,
                minStock: 15,
                unit: 'pcs',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'RMH-002' },
            update: {},
            create: {
                sku: 'RMH-002',
                name: 'Rinso Bubuk 900g',
                description: 'Deterjen bubuk Rinso Anti Noda 900 gram',
                categoryId: categories[3].id,
                supplierId: suppliers[1].id,
                purchasePrice: 18000,
                sellingPrice: 24000,
                stock: 60,
                minStock: 10,
                unit: 'pcs',
                isActive: true,
            },
        }),
        prisma.product.upsert({
            where: { sku: 'KSH-001' },
            update: {},
            create: {
                sku: 'KSH-001',
                name: 'Paracetamol 500mg (Strip)',
                description: 'Obat pereda nyeri dan demam paracetamol 500mg per strip',
                categoryId: categories[5].id,
                supplierId: suppliers[1].id,
                purchasePrice: 3000,
                sellingPrice: 5000,
                stock: 120,
                minStock: 20,
                unit: 'strip',
                isActive: true,
            },
        }),
    ]);
    console.log('✅ Products seeded:', products.length);
    // Seed sample transactions
    const transaction1 = await prisma.transaction.create({
        data: {
            invoiceNumber: 'TRX-20260601-0001',
            customerId: customers[0].id,
            userId: kasir.id,
            subtotal: 21000,
            discount: 0,
            tax: 0,
            totalAmount: 21000,
            paidAmount: 25000,
            changeAmount: 4000,
            paymentMethod: 'CASH',
            transactionDate: new Date('2026-06-01T10:30:00'),
            items: {
                create: [
                    {
                        productId: products[0].id,
                        productName: 'Indomie Goreng Original',
                        productPrice: 3500,
                        quantity: 3,
                        subtotal: 10500,
                    },
                    {
                        productId: products[2].id,
                        productName: 'Aqua 600ml',
                        productPrice: 3000,
                        quantity: 2,
                        subtotal: 6000,
                    },
                    {
                        productId: products[3].id,
                        productName: 'Teh Botol Sosro 450ml',
                        productPrice: 4500,
                        quantity: 1,
                        subtotal: 4500,
                    },
                ],
            },
        },
    });
    const transaction2 = await prisma.transaction.create({
        data: {
            invoiceNumber: 'TRX-20260601-0002',
            customerId: customers[1].id,
            userId: kasir.id,
            subtotal: 49000,
            discount: 0,
            tax: 0,
            totalAmount: 49000,
            paidAmount: 50000,
            changeAmount: 1000,
            paymentMethod: 'CASH',
            transactionDate: new Date('2026-06-01T14:15:00'),
            items: {
                create: [
                    {
                        productId: products[4].id,
                        productName: 'Kabel USB Type-C 1m',
                        productPrice: 25000,
                        quantity: 1,
                        subtotal: 25000,
                    },
                    {
                        productId: products[5].id,
                        productName: 'Sabun Cuci Piring Sunlight 800ml',
                        productPrice: 16000,
                        quantity: 1,
                        subtotal: 16000,
                    },
                    {
                        productId: products[2].id,
                        productName: 'Aqua 600ml',
                        productPrice: 3000,
                        quantity: 1,
                        subtotal: 3000,
                    },
                    {
                        productId: products[7].id,
                        productName: 'Paracetamol 500mg (Strip)',
                        productPrice: 5000,
                        quantity: 1,
                        subtotal: 5000,
                    },
                ],
            },
        },
    });
    console.log('✅ Transactions seeded:', 2);
    // Seed sample purchase
    const purchase1 = await prisma.purchase.create({
        data: {
            invoiceNumber: 'PO-20260601-0001',
            supplierId: suppliers[0].id,
            userId: admin.id,
            totalAmount: 750000,
            notes: 'Restock mingguan',
            purchaseDate: new Date('2026-06-01T09:00:00'),
            items: {
                create: [
                    {
                        productId: products[0].id,
                        quantity: 100,
                        unitPrice: 2500,
                        subtotal: 250000,
                    },
                    {
                        productId: products[2].id,
                        quantity: 200,
                        unitPrice: 2000,
                        subtotal: 400000,
                    },
                    {
                        productId: products[1].id,
                        quantity: 20,
                        unitPrice: 7500,
                        subtotal: 150000,
                    },
                ],
            },
        },
    });
    console.log('✅ Purchases seeded:', 1);
    console.log('🎉 Database seeding completed!');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map