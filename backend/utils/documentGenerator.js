const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, AlignmentType } = require('docx');
const ExcelJS = require('exceljs');

const formatCurrency = (val) =>
  Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const generateOrderPDF = (seller, order) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fillColor('#EA580C').fontSize(20).text(seller?.businessName || 'AsiansTigers', { continued: false });
    doc.fillColor('#111827').fontSize(10);
    if (seller?.address) doc.text(seller.address);
    if (seller?.phone || seller?.email) doc.text([seller.phone, seller.email].filter(Boolean).join(' | '));
    if (seller?.gstNumber) doc.text(`GST / Tax ID: ${seller.gstNumber}`);

    doc.moveDown();
    doc.fontSize(14).fillColor('#111827').text('PURCHASE ORDER', { align: 'right' });
    doc.fontSize(10).text(`PO Number: ${order.poNumber}`, { align: 'right' });
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' });

    doc.moveDown();
    doc.fontSize(11).fillColor('#EA580C').text('Buyer Details');
    doc.fontSize(10).fillColor('#111827');
    doc.text(`Name: ${order.buyer.name}`);
    if (order.buyer.company) doc.text(`Company: ${order.buyer.company}`);
    doc.text(`Phone: ${order.buyer.phone} | Email: ${order.buyer.email}`);
    doc.text(`Address: ${order.buyer.address}`);
    if (order.buyer.notes) doc.text(`Notes: ${order.buyer.notes}`);

    doc.moveDown();
    doc.fontSize(10).fillColor('#111827');
    order.items.forEach((item, index) => {
      doc.text(
        `${index + 1}. ${item.name}  |  Qty: ${item.quantity}  |  Rate: ${formatCurrency(item.price)}  |  Amount: ${formatCurrency(item.subtotal)}`
      );
    });

    doc.moveDown();
    doc.fontSize(12).fillColor('#EA580C').text(`Grand Total: ${formatCurrency(order.grandTotal)}`, { align: 'right' });

    doc.moveDown(2);
    doc.fontSize(9).fillColor('#4B5563').text(seller?.footerNote || 'Thank you for your business.');
    doc.moveDown(2);
    doc.text('Authorized Signature: ___________________________', { align: 'right' });

    doc.end();
  });

const generateOrderDOCX = async (seller, order) => {
  const tableRows = [
    new TableRow({
      children: ['S.No', 'Product', 'Qty', 'Rate', 'Amount'].map(
        (headerText) =>
          new TableCell({
            width: { size: headerText === 'Product' ? 40 : 15, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: headerText, bold: true })] })],
          })
      ),
    }),
    ...order.items.map(
      (item, idx) =>
        new TableRow({
          children: [
            new TableCell({ children: [new Paragraph(String(idx + 1))] }),
            new TableCell({ children: [new Paragraph(item.name)] }),
            new TableCell({ children: [new Paragraph(String(item.quantity))] }),
            new TableCell({ children: [new Paragraph(formatCurrency(item.price))] }),
            new TableCell({ children: [new Paragraph(formatCurrency(item.subtotal))] }),
          ],
        })
    ),
  ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: seller?.businessName || 'AsiansTigers', bold: true, size: 32, color: 'EA580C' })],
          }),
          new Paragraph(seller?.address || ''),
          new Paragraph([seller?.phone, seller?.email, seller?.gstNumber ? `GST: ${seller.gstNumber}` : ''].filter(Boolean).join(' | ')),
          new Paragraph({
            children: [new TextRun({ text: `PURCHASE ORDER — ${order.poNumber}`, bold: true, size: 24 })],
            spacing: { before: 200, after: 100 },
          }),
          new Paragraph(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`),
          new Paragraph(`Buyer: ${order.buyer.name}${order.buyer.company ? ` (${order.buyer.company})` : ''}`),
          new Paragraph(`Contact: ${order.buyer.phone} | ${order.buyer.email}`),
          new Paragraph(`Address: ${order.buyer.address}`),
          new Paragraph({ text: '', spacing: { after: 100 } }),
          new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 200 },
            children: [new TextRun({ text: `Grand Total: ${formatCurrency(order.grandTotal)}`, bold: true, size: 24, color: 'EA580C' })],
          }),
          new Paragraph({ text: seller?.footerNote || 'Thank you for your business.', spacing: { before: 240 } }),
          new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 240 }, text: 'Authorized Signature: ______________________' }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
};

const generateOrderXLSX = async (seller, order) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Purchase Order');

  sheet.addRow([seller?.businessName || 'AsiansTigers']).font = { bold: true, size: 16 };
  if (seller?.address) sheet.addRow([seller.address]);
  if (seller?.gstNumber) sheet.addRow([`GST: ${seller.gstNumber}`]);
  sheet.addRow([]);
  sheet.addRow(['PO Number', order.poNumber, 'Date', new Date(order.createdAt).toLocaleDateString('en-IN')]);
  sheet.addRow(['Buyer Name', order.buyer.name, 'Company', order.buyer.company || '-']);
  sheet.addRow(['Phone', order.buyer.phone, 'Email', order.buyer.email]);
  sheet.addRow(['Address', order.buyer.address]);
  sheet.addRow([]);

  const headerRow = sheet.addRow(['S.No', 'Product', 'Qty', 'Rate', 'Amount']);
  headerRow.font = { bold: true };

  order.items.forEach((item, index) => {
    sheet.addRow([index + 1, item.name, item.quantity, item.price, item.subtotal]);
  });

  sheet.addRow([]);
  const totalRow = sheet.addRow(['', '', '', 'Grand Total', order.grandTotal]);
  totalRow.font = { bold: true };

  sheet.addRow([]);
  sheet.addRow([seller?.footerNote || 'Thank you for your business.']);
  sheet.addRow(['Authorized Signature: ______________________']);

  sheet.columns = [
    { width: 12 },
    { width: 38 },
    { width: 12 },
    { width: 16 },
    { width: 18 },
  ];

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
};

module.exports = { generateOrderPDF, generateOrderDOCX, generateOrderXLSX };
