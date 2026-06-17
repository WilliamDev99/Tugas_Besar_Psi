import ExcelJS from 'exceljs';
import { Response } from 'express';

export interface ExcelReportData {
  title: string;
  sheetName?: string;
  headers: string[];
  rows: (string | number | boolean | null)[][];
  summaryRows?: { label: string; value: string | number }[];
}

export const generateExcelReport = async (res: Response, data: ExcelReportData): Promise<void> => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(data.sheetName || 'Report');

  // Title Row
  sheet.mergeCells('A1:E1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = data.title;
  titleCell.font = { name: 'Arial', size: 16, bold: true };
  titleCell.alignment = { horizontal: 'center' };
  sheet.getRow(1).height = 30;

  sheet.addRow([]); // Blank spacer

  // Header Row
  const headerRow = sheet.addRow(data.headers);
  headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF10B981' }, // Emerald green
    };
    cell.alignment = { horizontal: 'center' };
  });
  headerRow.height = 25;

  // Add Data Rows
  data.rows.forEach((row) => {
    sheet.addRow(row);
  });

  // Add Summary Rows
  if (data.summaryRows && data.summaryRows.length > 0) {
    sheet.addRow([]); // Blank spacing
    data.summaryRows.forEach((sum) => {
      const row = sheet.addRow([sum.label, '', '', '', sum.value]);
      row.font = { name: 'Arial', size: 11, bold: true };
    });
  }

  // Auto-fit Column Widths
  sheet.columns.forEach((column) => {
    let maxLength = 10;
    column.eachCell?.({ includeEmpty: true }, (cell) => {
      const columnLength = cell.value ? cell.value.toString().length : 10;
      if (columnLength > maxLength) {
        maxLength = columnLength;
      }
    });
    column.width = maxLength < 10 ? 10 : maxLength + 3;
  });

  // Write to Response stream
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  await workbook.xlsx.write(res);
};
