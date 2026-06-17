import prisma from '../../config/database';

export class DashboardService {
  async getSummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 1. Sales today
    const salesToday = await prisma.transaction.aggregate({
      where: {
        transactionDate: {
          gte: today,
          lt: tomorrow,
        },
      },
      _sum: {
        totalAmount: true,
      },
      _count: {
        id: true,
      },
    });

    const todayRevenue = Number(salesToday._sum.totalAmount || 0);
    const todayTransactions = salesToday._count.id;

    // 2. Active products and low stock count
    const totalProducts = await prisma.product.count({
      where: { isActive: true },
    });

    const lowStockProducts = await prisma.product.count({
      where: {
        isActive: true,
        stock: {
          lte: prisma.product.fields.minStock,
        },
      },
    });

    // 3. Total customers
    const totalCustomers = await prisma.customer.count();

    // 4. Low stock product list
    const lowStockAlerts = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: {
          lte: prisma.product.fields.minStock,
        },
      },
      select: {
        id: true,
        sku: true,
        name: true,
        stock: true,
        minStock: true,
        unit: true,
      },
      orderBy: { stock: 'asc' },
      take: 5,
    });

    // 5. Recent 5 transactions
    const recentTransactions = await prisma.transaction.findMany({
      orderBy: { id: 'desc' },
      take: 5,
      include: {
        customer: { select: { name: true } },
        user: { select: { name: true } },
      },
    });

    return {
      todayRevenue,
      todayTransactions,
      totalProducts,
      lowStockProducts,
      totalCustomers,
      lowStockAlerts,
      recentTransactions,
    };
  }

  async getChartData() {
    // Return sales and purchase summaries for the last 7 days
    const dates = [];
    const salesData = [];
    const purchaseData = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      dates.push(d);
    }

    const chartDetails = await Promise.all(
      dates.map(async (date) => {
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const sales = await prisma.transaction.aggregate({
          where: {
            transactionDate: {
              gte: date,
              lt: nextDay,
            },
          },
          _sum: {
            totalAmount: true,
          },
        });

        const purchases = await prisma.purchase.aggregate({
          where: {
            purchaseDate: {
              gte: date,
              lt: nextDay,
            },
          },
          _sum: {
            totalAmount: true,
          },
        });

        const dayName = date.toLocaleDateString('id-ID', { weekday: 'short' });
        const dateStr = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

        return {
          label: `${dayName} (${dateStr})`,
          sales: Number(sales._sum.totalAmount || 0),
          purchases: Number(purchases._sum.totalAmount || 0),
        };
      })
    );

    // Top Selling Products in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const topSelling = await prisma.transactionItem.groupBy({
      by: ['productId', 'productName'],
      where: {
        transaction: {
          transactionDate: {
            gte: thirtyDaysAgo,
          },
        },
      },
      _sum: {
        quantity: true,
        subtotal: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: 20, // Take more to allow filtering out inactive products
    });

    // Check which of these products are still active
    const activeProducts = await prisma.product.findMany({
      where: {
        id: { in: topSelling.map(p => p.productId) },
        isActive: true
      },
      select: { id: true }
    });
    
    const activeIds = new Set(activeProducts.map(p => p.id));

    const topProducts = topSelling
      .filter(item => activeIds.has(item.productId))
      .slice(0, 5) // Only take top 5 active products
      .map((item) => ({
        productId: item.productId,
        name: item.productName,
        quantity: item._sum.quantity || 0,
        revenue: Number(item._sum.subtotal || 0),
      }));

    return {
      revenueChart: chartDetails,
      topProducts,
    };
  }
}
