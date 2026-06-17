import PDFDocument from 'pdfkit';
import { Response } from 'express';

export interface PDFReportData {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
  summary?: { label: string; value: string }[];
}

export const generatePDFReport = (res: Response, data: PDFReportData): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });

      // Pipe to response
      doc.pipe(res);

      // Header
      doc.fontSize(20).text(data.title, { align: 'center' });
      if (data.subtitle) {
        doc.fontSize(10).text(data.subtitle, { align: 'center' });
      }
      doc.moveDown(2);

      // Drawing table
      const startX = 50;
      let startY = doc.y;
      const tableWidth = 495; // A4 width (595) minus margins (50 * 2)
      const colWidth = tableWidth / data.headers.length;

      // Table Header
      doc.fontSize(10).font('Helvetica-Bold');
      data.headers.forEach((header, index) => {
        doc.text(header, startX + index * colWidth, startY, {
          width: colWidth,
          align: index === 0 ? 'left' : 'right',
        });
      });

      // Divider line
      doc.moveTo(startX, startY + 15).lineTo(startX + tableWidth, startY + 15).stroke();
      doc.font('Helvetica');
      startY += 25;

      // Table Rows
      data.rows.forEach((row) => {
        // Page break check
        if (startY > 700) {
          doc.addPage();
          startY = 50;
        }

        row.forEach((cell, index) => {
          doc.text(cell, startX + index * colWidth, startY, {
            width: colWidth,
            align: index === 0 ? 'left' : 'right',
          });
        });
        startY += 20;
      });

      // Summary
      if (data.summary && data.summary.length > 0) {
        startY += 10;
        doc.moveTo(startX, startY).lineTo(startX + tableWidth, startY).stroke();
        startY += 10;

        doc.font('Helvetica-Bold');
        data.summary.forEach((sum) => {
          doc.text(sum.label, startX + tableWidth - 250, startY, { width: 120, align: 'left' });
          doc.text(sum.value, startX + tableWidth - 120, startY, { width: 120, align: 'right' });
          startY += 20;
        });
      }

      doc.end();
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};
