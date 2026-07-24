import PDFDocument from 'pdfkit';

export const generateInvoice = (order) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      doc.on('data', (buffer) => buffers.push(buffer));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      generateHeader(doc);
      generateCustomerInformation(doc, order);
      generateInvoiceTable(doc, order);
      generateFooter(doc);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

function generateHeader(doc) {
  doc
    .fillColor('#444444')
    .fontSize(20)
    .text('Sundarban Honey Project', 50, 57)
    .fontSize(10)
    .text('Sundarban Honey Project', 200, 50, { align: 'right' })
    .text('123 Tiger Reserve Road', 200, 65, { align: 'right' })
    .text('West Bengal, 743370', 200, 80, { align: 'right' })
    .moveDown();
}

function generateCustomerInformation(doc, order) {
  doc
    .fillColor('#444444')
    .fontSize(20)
    .text('Invoice', 50, 160);

  const customerInformationTop = 200;

  doc
    .fontSize(10)
    .text('Order ID:', 50, customerInformationTop)
    .font('Helvetica-Bold')
    .text(order._id, 150, customerInformationTop)
    .font('Helvetica')
    .text('Invoice Date:', 50, customerInformationTop + 15)
    .text(formatDate(order.createdAt), 150, customerInformationTop + 15)
    .text('Total Amount:', 50, customerInformationTop + 30)
    .text(formatCurrency(order.totalAmount), 150, customerInformationTop + 30)
    .font('Helvetica-Bold')
    .text(order.buyer?.name || order.shippingAddress?.name || 'Customer', 300, customerInformationTop)
    .font('Helvetica')
    .text(order.shippingAddress?.street || '', 300, customerInformationTop + 15)
    .text(
      (order.shippingAddress?.city || '') +
        ', ' +
        (order.shippingAddress?.state || '') +
        ', ' +
        (order.shippingAddress?.pincode || ''),
      300,
      customerInformationTop + 30
    )
    .moveDown();
}

function generateInvoiceTable(doc, order) {
  let i;
  const invoiceTableTop = 330;

  doc.font('Helvetica-Bold');
  generateTableRow(
    doc,
    invoiceTableTop,
    'Item',
    'Description',
    'Unit Cost',
    'Quantity',
    'Line Total'
  );
  generateHr(doc, invoiceTableTop + 20);
  doc.font('Helvetica');

  let position = invoiceTableTop + 30;

  for (i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    position = invoiceTableTop + 30 + (i * 30);
    const productName = item.product?.name ? item.product.name.substring(0, 20) : 'Item';
    generateTableRow(
      doc,
      position,
      productName,
      productName,
      formatCurrency(item.price),
      item.quantity,
      formatCurrency(item.price * item.quantity)
    );

    generateHr(doc, position + 20);
  }

  const subtotalPosition = invoiceTableTop + (i + 1) * 30;
  generateTableRow(
    doc,
    subtotalPosition,
    '',
    '',
    'Subtotal',
    '',
    formatCurrency(order.itemsPrice)
  );

  const shippingPosition = subtotalPosition + 20;
  generateTableRow(
    doc,
    shippingPosition,
    '',
    '',
    'Shipping',
    '',
    formatCurrency(order.shippingPrice)
  );

  const totalPosition = shippingPosition + 20;
  doc.font('Helvetica-Bold');
  generateTableRow(
    doc,
    totalPosition,
    '',
    '',
    'Total',
    '',
    formatCurrency(order.totalAmount)
  );
  doc.font('Helvetica');
}

function generateFooter(doc) {
  doc
    .fontSize(10)
    .text(
      'Payment is due within 15 days. Thank you for your business.',
      50,
      700,
      { align: 'center', width: 500 }
    );
}

function generateTableRow(
  doc,
  y,
  item,
  description,
  unitCost,
  quantity,
  lineTotal
) {
  doc
    .fontSize(10)
    .text(item, 50, y)
    .text(description, 150, y)
    .text(unitCost, 280, y, { width: 90, align: 'right' })
    .text(quantity, 370, y, { width: 90, align: 'right' })
    .text(lineTotal, 0, y, { align: 'right' });
}

function generateHr(doc, y) {
  doc
    .strokeColor('#aaaaaa')
    .lineWidth(1)
    .moveTo(50, y)
    .lineTo(550, y)
    .stroke();
}

function formatCurrency(amount) {
  return 'Rs. ' + (amount || 0).toFixed(2);
}

function formatDate(date) {
  const d = new Date(date || Date.now());
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  return year + '/' + month + '/' + day;
}
