import prisma from '../../config/database';
import { AppError } from '../../middleware/error.middleware';

export class ReportService {
  async getSalesReport(startDate?: string, endDate?: string) {
    const where: any = {};

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: 'desc' },
      include: {
        customer: { select: { name: true } },
        user: { select: { name: true } },
        items: true,
      },
    });

    const totalSalesCount = transactions.length;
    const totalAmount = transactions.reduce((acc, t) => acc + Number(t.totalAmount), 0);
    const totalDiscount = transactions.reduce((acc, t) => acc + Number(t.discount), 0);
    const totalTax = transactions.reduce((acc, t) => acc + Number(t.tax), 0);
    const totalSubtotal = transactions.reduce((acc, t) => acc + Number(t.subtotal), 0);

    return {
      transactions,
      summary: {
        totalSalesCount,
        totalSubtotal,
        totalDiscount,
        totalTax,
        totalAmount,
      },
    };
  }

  async getStockReport() {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        category: { select: { name: true } },
        supplier: { select: { name: true } },
      },
      orderBy: { stock: 'asc' },
    });

    const outOfStockCount = products.filter((p) => p.stock === 0).length;
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const normalStockCount = products.filter((p) => p.stock > p.minStock).length;

    const report = products.map((p) => {
      let status = 'SAFE';
      if (p.stock === 0) status = 'OUT_OF_STOCK';
      else if (p.stock <= p.minStock) status = 'LOW_STOCK';

      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        category: p.category.name,
        supplier: p.supplier?.name || '-',
        stock: p.stock,
        minStock: p.minStock,
        unit: p.unit,
        purchasePrice: Number(p.purchasePrice),
        sellingPrice: Number(p.sellingPrice),
        stockValue: p.stock * Number(p.purchasePrice),
        status,
      };
    });

    const totalStockValue = report.reduce((acc, item) => acc + item.stockValue, 0);

    return {
      products: report,
      summary: {
        totalProducts: products.length,
        outOfStockCount,
        lowStockCount,
        normalStockCount,
        totalStockValue,
      },
    };
  }

  async getProfitLossReport(startDate?: string, endDate?: string) {
    const where: any = {};

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }

    // Fetch transactions with items and product detail to check historical/current purchasePrice (COGS)
    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: { purchasePrice: true }
            }
          }
        }
      }
    });

    let totalRevenue = 0;
    let totalCOGS = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    transactions.forEach((trx) => {
      totalRevenue += Number(trx.subtotal);
      totalDiscount += Number(trx.discount);
      totalTax += Number(trx.tax);

      trx.items.forEach((item) => {
        // COGS = transaction item quantity * product purchase price
        // Fallback to item product price if product not available somehow
        const itemCOGS = item.quantity * Number(item.product?.purchasePrice || item.productPrice);
        totalCOGS += itemCOGS;
      });
    });

    const netSales = totalRevenue - totalDiscount;
    const grossProfit = netSales - totalCOGS;

    // Fetch total expenses (purchases) as reference
    const purchaseWhere: any = {};
    if (startDate || endDate) {
      purchaseWhere.purchaseDate = {};
      if (startDate) purchaseWhere.purchaseDate.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        purchaseWhere.purchaseDate.lte = end;
      }
    }

    const purchases = await prisma.purchase.aggregate({
      where: purchaseWhere,
      _sum: {
        totalAmount: true
      }
    });

    const totalStockPurchased = Number(purchases._sum.totalAmount || 0);

    return {
      revenue: totalRevenue,
      discount: totalDiscount,
      netSales,
      cogs: totalCOGS,
      grossProfit,
      tax: totalTax,
      stockPurchases: totalStockPurchased,
      profitMargin: netSales > 0 ? (grossProfit / netSales) * 100 : 0
    };
  }
}
