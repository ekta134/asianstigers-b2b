const nodemailer = require('nodemailer');

const sendNewOrderEmail = async (seller, order) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const recipient = process.env.NOTIFY_SELLER_EMAIL || seller.email;
  const rowsText = order.items
    .map((item, idx) => `${idx + 1}. ${item.name} x ${item.quantity} = ${item.subtotal.toFixed(2)}`)
    .join('\n');

  await transporter.sendMail({
    from: `"${seller.businessName}" <${process.env.SMTP_USER}>`,
    to: recipient,
    subject: `New Purchase Order ${order.poNumber} from ${order.buyer.name}`,
    text: [
      `New Purchase Order Received: ${order.poNumber}`,
      `Buyer: ${order.buyer.name} (${order.buyer.company || 'Individual'})`,
      `Phone: ${order.buyer.phone} | Email: ${order.buyer.email}`,
      `Address: ${order.buyer.address}`,
      '',
      'Items:',
      rowsText,
      '',
      `Grand Total: ${order.grandTotal.toFixed(2)}`,
    ].join('\n'),
  });
};

module.exports = { sendNewOrderEmail };
