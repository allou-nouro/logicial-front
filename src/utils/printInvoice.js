export function printInvoice(invoice, settings, formatCurrency, t) {
  const itemsHtml = invoice.items.map((item, i) => `
    <tr>
      <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-size:13px">${i + 1}</td>
      <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-size:13px">${item.productName}</td>
      <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-size:13px;text-align:center">${item.quantity}</td>
      <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-size:13px;text-align:right;direction:ltr">${formatCurrency(item.price)}</td>
      <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-size:13px;text-align:right;direction:ltr;font-weight:600">${formatCurrency(item.price * item.quantity)}</td>
    </tr>
  `).join('');

  const discountLine = invoice.discount > 0 ? `
    <tr>
      <td colspan="3" style="padding:6px;font-size:14px;color:#6b7280">${t('pos.discount')}</td>
      <td colspan="2" style="padding:6px;font-size:14px;text-align:right;direction:ltr;color:#ef4444">-${formatCurrency(invoice.discount)}</td>
    </tr>
  ` : '';

  const html = `
<!DOCTYPE html>
<html dir="rtl">
<head>
<meta charset="utf-8">
<title>فاتورة ${invoice.invoiceNumber}</title>
<style>
  @page { margin: 10mm; size: 80mm auto; }
  * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', Tahoma, sans-serif; }
  body { background: #f3f4f6; display: flex; justify-content: center; padding: 20px; }
  .receipt { width: 80mm; background: #fff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); overflow: hidden; }
  .receipt-header { background: linear-gradient(135deg, #22c55e, #16a34a); padding: 20px; text-align: center; color: #fff; }
  .receipt-header h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; letter-spacing: 1px; }
  .receipt-header p { font-size: 13px; opacity: 0.9; margin: 2px 0; }
  .receipt-body { padding: 16px; }
  .receipt-info { display: flex; justify-content: space-between; font-size: 12px; color: #6b7280; padding-bottom: 10px; border-bottom: 2px dashed #e5e7eb; margin-bottom: 10px; }
  .receipt-info div { display: flex; flex-direction: column; gap: 2px; }
  .receipt-info .label { color: #9ca3af; font-size: 11px; }
  .receipt-info .value { color: #374151; font-weight: 600; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  th { background: #f0fdf4; color: #15803d; font-size: 12px; font-weight: 600; padding: 8px 6px; text-align: center; border-bottom: 2px solid #86efac; }
  th:first-child { text-align: center; width: 30px; }
  th:nth-child(2) { text-align: right; }
  th:last-child { text-align: left; }
  td { text-align: center; }
  td:nth-child(2) { text-align: right; }
  td:last-child { text-align: left; }
  .totals { border-top: 2px dashed #e5e7eb; padding-top: 10px; margin-top: 4px; }
  .total-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 14px; color: #374151; }
  .total-row.final { border-top: 2px solid #374151; margin-top: 6px; padding-top: 8px; font-size: 18px; font-weight: 700; color: #16a34a; }
  .total-row .label { color: #6b7280; }
  .payment-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 13px; }
  .payment-row .label { color: #9ca3af; }
  .payment-row .value { font-weight: 600; }
  .receipt-footer { background: #f9fafb; padding: 14px; text-align: center; border-top: 1px solid #e5e7eb; }
  .receipt-footer p { font-size: 13px; color: #6b7280; line-height: 1.6; }
  .receipt-footer .thanks { font-size: 15px; font-weight: 700; color: #16a34a; margin-bottom: 4px; }
  .divider-dots { border: none; border-top: 2px dotted #d1d5db; margin: 8px 0; }
  .text-muted { color: #9ca3af; font-size: 11px; }
  @media print {
    body { background: #fff; padding: 0; }
    .receipt { box-shadow: none; border-radius: 0; }
    .receipt-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <div class="receipt">
    <div class="receipt-header">
      <h1>${settings.storeName || ''}</h1>
      <p>${settings.storePhone || ''}${settings.storeAddress ? ' | ' + settings.storeAddress : ''}</p>
    </div>
    <div class="receipt-body">
      <div class="receipt-info">
        <div>
          <span class="label">${t('invoices.invoiceNumber')}</span>
          <span class="value">${invoice.invoiceNumber}</span>
        </div>
        <div style="text-align:left">
          <span class="label">${t('invoices.date')}</span>
          <span class="value">${invoice.date}</span>
          <span class="text-muted">${invoice.time || ''}</span>
        </div>
      </div>
      <div class="receipt-info" style="border-top:none;padding-top:0">
        <div>
          <span class="label">${t('invoices.employee')}</span>
          <span class="value">${invoice.employee || ''}</span>
        </div>
        ${invoice.customer ? `<div style="text-align:left"><span class="label">${t('invoices.customer')}</span><span class="value">${invoice.customer}</span></div>` : ''}
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th style="text-align:right">${t('pos.productName') || t('products.productName')}</th>
            <th>${t('pos.qty') || t('pos.quantity') || 'الكمية'}</th>
            <th style="text-align:left">${t('pos.unitPrice')}</th>
            <th style="text-align:left">${t('pos.totalLabel')}</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
      <div class="totals">
        <div class="total-row">
          <span class="label">${t('pos.subtotal')}</span>
          <span>${formatCurrency(invoice.total + invoice.discount)}</span>
        </div>
        ${discountLine}
        <div class="total-row final">
          <span>${t('pos.totalLabel')}</span>
          <span>${formatCurrency(invoice.total)}</span>
        </div>
        <hr class="divider-dots">
        <div class="payment-row">
          <span class="label">${t('pos.paid')}</span>
          <span class="value">${formatCurrency(invoice.paid || invoice.total)}</span>
        </div>
        <div class="payment-row">
          <span class="label">${t('pos.change')}</span>
          <span class="value">${formatCurrency((invoice.paid || invoice.total) - invoice.total)}</span>
        </div>
      </div>
    </div>
    <div class="receipt-footer">
      <p class="thanks">${settings.receiptFooter || t('pos.thankYou') || 'شكراً لتسوقكم معنا'}</p>
      <p style="font-size:11px;color:#9ca3af;margin-top:4px">${invoice.invoiceNumber}</p>
    </div>
  </div>
  <script>
    window.onload = function() { window.print(); window.close(); };
  <\/script>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
}
