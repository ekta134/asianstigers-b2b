export const buildOrderWhatsAppMessage = (order, sellerName = 'AsiansTigers') => {
  const lines = [
    `*PURCHASE ORDER — ${order.poNumber}*`,
    `Seller: *${sellerName}*`,
    `Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN')}`,
    '',
    `*Buyer Details:*`,
    `Name: ${order.buyer?.name || ''}`,
    order.buyer?.company ? `Company: ${order.buyer.company}` : null,
    `Phone: ${order.buyer?.phone || ''}`,
    `Email: ${order.buyer?.email || ''}`,
    `Address: ${order.buyer?.address || ''}`,
    '',
    `*Order Items:*`,
    ...(order.items || []).map(
      (item, i) =>
        `${i + 1}. ${item.name} — Qty: ${item.quantity} × ₹${Number(item.price).toLocaleString('en-IN')} = ₹${Number(item.subtotal).toLocaleString('en-IN')}`
    ),
    '',
    `*Grand Total: ₹${Number(order.grandTotal || 0).toLocaleString('en-IN')}*`,
    order.buyer?.notes ? `Notes: ${order.buyer.notes}` : null,
  ].filter(Boolean);

  return lines.join('\n');
};

export const openWhatsAppShare = (phone, message) => {
  const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};
