import { Request, Response, NextFunction } from 'express';
import { ReportService } from './report.service';
import { sendSuccess } from '../../shared/utils/response.helper';
import { generatePDFReport } from '../../shared/utils/pdf.generator';
import { generateExcelReport } from '../../shared/utils/excel.generator';

export class ReportController {
  private service = new ReportService();

  getSales = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;
      const result = await this.service.getSalesReport(startDate as string, endDate as string);
      sendSuccess(res, result, 'Sales report retrieved');
    } catch (error) {
      next(error);
    }
  };

  getStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.getStockReport();
      sendSuccess(res, result, 'Stock report retrieved');
    } catch (error) {
      next(error);
    }
  };

  getProfitLoss = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;
      const result = await this.service.getProfitLossReport(startDate as string, endDate as string);
      sendSuccess(res, result, 'Profit and Loss report retrieved');
    } catch (error) {
      next(error);
    }
  };

  exportPDF = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { type } = req.params;
      const { startDate, endDate } = req.query;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Report-${type}-${Date.now()}.pdf`);

      if (type === 'sales') {
        const report = await this.service.getSalesReport(startDate as string, endDate as string);
        const headers = ['Invoice', 'Tanggal', 'Pelanggan', 'Kasir', 'Total'];
        const rows = report.transactions.map((t) => [
          t.invoiceNumber,
          new Date(t.transactionDate).toLocaleDateString('id-ID'),
          t.customer?.name || 'Umum',
          t.user?.name || '-',
          `Rp ${Number(t.totalAmount).toLocaleString('id-ID')}`,
        ]);

        await generatePDFReport(res, {
          title: 'Laporan Penjualan',
          subtitle: `Periode: ${startDate || 'Semua'} s/d ${endDate || 'Semua'}`,
          headers,
          rows,
          summary: [
            { label: 'Jumlah Transaksi', value: report.summary.totalSalesCount.toString() },
            { label: 'Total Penjualan', value: `Rp ${report.summary.totalAmount.toLocaleString('id-ID')}` },
          ],
        });
      } else if (type === 'stock') {
        const report = await this.service.getStockReport();
        const headers = ['SKU', 'Nama Produk', 'Kategori', 'Stok', 'Unit', 'Harga Beli'];
        const rows = report.products.map((p) => [
          p.sku,
          p.name,
          p.category,
          p.stock.toString(),
          p.unit,
          `Rp ${p.purchasePrice.toLocaleString('id-ID')}`,
        ]);

        await generatePDFReport(res, {
          title: 'Laporan Stok Barang',
          subtitle: `Total Produk: ${report.summary.totalProducts}`,
          headers,
          rows,
          summary: [
            { label: 'Out of Stock', value: report.summary.outOfStockCount.toString() },
            { label: 'Low Stock Alerts', value: report.summary.lowStockCount.toString() },
            { label: 'Total Nilai Aset Stok', value: `Rp ${report.summary.totalStockValue.toLocaleString('id-ID')}` },
          ],
        });
      } else if (type === 'profit-loss') {
        const report = await this.service.getProfitLossReport(startDate as string, endDate as string);
        await generatePDFReport(res, {
          title: 'Laporan Laba Rugi',
          subtitle: `Periode: ${startDate || 'Semua'} s/d ${endDate || 'Semua'}`,
          headers: ['Akun Finansial', 'Nilai Nominal'],
          rows: [
            ['Total Pendapatan Kotor (Subtotal)', `Rp ${report.revenue.toLocaleString('id-ID')}`],
            ['Total Diskon Penjualan', `(Rp ${report.discount.toLocaleString('id-ID')})`],
            ['Total Pendapatan Bersih', `Rp ${report.netSales.toLocaleString('id-ID')}`],
            ['Harga Pokok Penjualan (HPP / COGS)', `(Rp ${report.cogs.toLocaleString('id-ID')})`],
          ],
          summary: [
            { label: 'Laba/Rugi Kotor', value: `Rp ${report.grossProfit.toLocaleString('id-ID')}` },
            { label: 'Persentase Margin Laba', value: `${report.profitMargin.toFixed(2)}%` },
          ],
        });
      } else {
        res.status(400).send('Invalid report type');
      }
    } catch (error) {
      next(error);
    }
  };

  exportExcel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { type } = req.params;
      const { startDate, endDate } = req.query;

      res.setHeader('Content-Disposition', `attachment; filename=Report-${type}-${Date.now()}.xlsx`);

      if (type === 'sales') {
        const report = await this.service.getSalesReport(startDate as string, endDate as string);
        const headers = ['Invoice', 'Tanggal', 'Pelanggan', 'Kasir', 'Total'];
        const rows = report.transactions.map((t) => [
          t.invoiceNumber,
          new Date(t.transactionDate).toLocaleDateString('id-ID'),
          t.customer?.name || 'Umum',
          t.user?.name || '-',
          Number(t.totalAmount),
        ]);

        await generateExcelReport(res, {
          title: 'Laporan Penjualan POS',
          sheetName: 'Penjualan',
          headers,
          rows,
          summaryRows: [
            { label: 'Total Transaksi', value: report.summary.totalSalesCount },
            { label: 'Total Penjualan (Rp)', value: report.summary.totalAmount },
          ],
        });
      } else if (type === 'stock') {
        const report = await this.service.getStockReport();
        const headers = ['SKU', 'Nama Produk', 'Kategori', 'Supplier', 'Stok', 'Unit', 'Harga Beli', 'Harga Jual', 'Nilai Stok'];
        const rows = report.products.map((p) => [
          p.sku,
          p.name,
          p.category,
          p.supplier,
          p.stock,
          p.unit,
          p.purchasePrice,
          p.sellingPrice,
          p.stockValue,
        ]);

        await generateExcelReport(res, {
          title: 'Laporan Stok Barang',
          sheetName: 'Stok',
          headers,
          rows,
          summaryRows: [
            { label: 'Total Aset Stok (Rp)', value: report.summary.totalStockValue },
          ],
        });
      } else if (type === 'profit-loss') {
        const report = await this.service.getProfitLossReport(startDate as string, endDate as string);
        await generateExcelReport(res, {
          title: 'Laporan Laba Rugi POS',
          sheetName: 'Laba Rugi',
          headers: ['Kategori Akun', 'Nominal (Rupiah)'],
          rows: [
            ['Total Pendapatan Penjualan', report.revenue],
            ['Total Diskon', -report.discount],
            ['Pendapatan Bersih', report.netSales],
            ['HPP / COGS', -report.cogs],
          ],
          summaryRows: [
            { label: 'Laba Kotor Bersih (Rp)', value: report.grossProfit },
          ],
        });
      } else {
        res.status(400).send('Invalid report type');
      }
    } catch (error) {
      next(error);
    }
  };
}
