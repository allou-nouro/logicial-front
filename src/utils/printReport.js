export function printReport(reportData, settings, formatCurrency, t, activeTab) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('ar-DZ');
  const timeStr = now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' });

  let bodyHtml = '';

  if (activeTab === 'sales') {
    bodyHtml = `
      <div class="summary-cards">
        <div class="card"><span class="label">${t('reports.totalSales')}</span><span class="value">${formatCurrency(reportData.totalSales)}</span></div>
        <div class="card"><span class="label">${t('reports.invoiceCount')}</span><span class="value">${reportData.totalInvoices}</span></div>
        <div class="card"><span class="label">${t('reports.averageInvoice')}</span><span class="value">${formatCurrency(reportData.avgOrder)}</span></div>
        <div class="card"><span class="label">${t('reports.todaySales')}</span><span class="value">${formatCurrency(reportData.todaySales)}</span></div>
      </div>
      <table>
        <thead><tr><th>${t('reports.invoiceNumber')}</th><th>${t('reports.date')}</th><th>${t('reports.employee')}</th><th style="text-align:left">${t('reports.total')}</th></tr></thead>
        <tbody>
          ${reportData.invoices.slice(-20).reverse().map(inv => `
            <tr><td>${inv.invoiceNumber}</td><td>${inv.date}</td><td>${inv.employee || ''}</td><td style="text-align:left;direction:ltr">${formatCurrency(inv.total)}</td></tr>
          `).join('')}
        </tbody>
      </table>`;
  } else if (activeTab === 'products') {
    bodyHtml = `
      <div class="summary-cards">
        <div class="card"><span class="label">${t('reports.totalProducts')}</span><span class="value">${reportData.products.length}</span></div>
        <div class="card"><span class="label">${t('reports.highestPrice')}</span><span class="value">${formatCurrency(Math.max(...reportData.products.map(p => p.sellPrice)))}</span></div>
        <div class="card"><span class="label">${t('reports.lowestPrice')}</span><span class="value">${formatCurrency(Math.min(...reportData.products.map(p => p.sellPrice)))}</span></div>
      </div>
      <table>
        <thead><tr><th>${t('reports.productName')}</th><th>${t('reports.category')}</th><th>${t('reports.barcode')}</th><th style="text-align:left">${t('reports.sellPrice')}</th><th style="text-align:left">${t('reports.buyPrice')}</th><th style="text-align:center">${t('reports.stock')}</th></tr></thead>
        <tbody>
          ${reportData.products.map(p => `
            <tr><td>${p.name}</td><td>${p.category || ''}</td><td>${p.barcode || ''}</td><td style="text-align:left;direction:ltr">${formatCurrency(p.sellPrice)}</td><td style="text-align:left;direction:ltr">${formatCurrency(p.buyPrice)}</td><td style="text-align:center">${p.stock}</td></tr>
          `).join('')}
        </tbody>
      </table>`;
  } else if (activeTab === 'inventory') {
    bodyHtml = `
      <div class="summary-cards">
        <div class="card"><span class="label">${t('reports.totalStock')}</span><span class="value">${reportData.totalStock}</span></div>
        <div class="card"><span class="label">${t('reports.lowStock')}</span><span class="value">${reportData.lowStock.length}</span></div>
        <div class="card"><span class="label">${t('reports.outOfStock')}</span><span class="value">${reportData.outOfStock.length}</span></div>
      </div>
      ${reportData.lowStock.length > 0 ? `
      <table>
        <thead><tr><th>${t('reports.productName')}</th><th>${t('reports.category')}</th><th style="text-align:center">${t('reports.stock')}</th></tr></thead>
        <tbody>
          ${reportData.lowStock.map(p => `
            <tr><td>${p.name}</td><td>${p.category || ''}</td><td style="text-align:center;color:#ef4444;font-weight:600">${p.stock}</td></tr>
          `).join('')}
        </tbody>
      </table>` : `<p style="text-align:center;color:#6b7280;padding:20px">${t('reports.allAvailable')}</p>`}`;
  } else if (activeTab === 'debts') {
    bodyHtml = `
      <div class="summary-cards">
        <div class="card"><span class="label">${t('reports.totalDebt')}</span><span class="value" style="color:#16a34a">${formatCurrency(reportData.totalDebt)}</span></div>
        <div class="card"><span class="label">${t('reports.debtInvoices')}</span><span class="value">${reportData.totalInvoices}</span></div>
        <div class="card"><span class="label">${t('reports.unpaid')}</span><span class="value" style="color:#ef4444">${reportData.unpaidCount}</span></div>
      </div>
      <table>
        <thead><tr><th>${t('reports.invoiceNumber2')}</th><th>${t('reports.customer')}</th><th>${t('reports.date2')}</th><th style="text-align:left">${t('reports.total')}</th><th style="text-align:left">${t('reports.remaining')}</th></tr></thead>
        <tbody>
          ${reportData.debtInvoices.map(inv => `
            <tr><td>${inv.invoiceNumber}</td><td>${inv.customer || ''}</td><td>${inv.date}</td><td style="text-align:left;direction:ltr">${formatCurrency(inv.total)}</td><td style="text-align:left;direction:ltr;color:#ef4444;font-weight:600">${formatCurrency(inv.remaining)}</td></tr>
          `).join('')}
        </tbody>
      </table>`;
  } else if (activeTab === 'employees') {
    bodyHtml = `
      <div class="summary-cards">
        <div class="card"><span class="label">${t('reports.employeeCount')}</span><span class="value">${reportData.employees.length}</span></div>
      </div>
      <table>
        <thead><tr><th>${t('reports.employeeName')}</th><th style="text-align:center">${t('reports.invoiceCount2')}</th><th style="text-align:left">${t('reports.totalSales2')}</th></tr></thead>
        <tbody>
          ${reportData.empReport.map(emp => `
            <tr><td>${emp.name}</td><td style="text-align:center">${emp.invoicesCount}</td><td style="text-align:left;direction:ltr">${formatCurrency(emp.totalSales)}</td></tr>
          `).join('')}
        </tbody>
      </table>`;
  }

  const html = `
<!DOCTYPE html>
<html dir="rtl">
<head>
<meta charset="utf-8">
<title>${t('reports.title')} - ${settings.storeName}</title>
<style>
  @page { margin: 15mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', Tahoma, sans-serif; }
  body { background: #f3f4f6; display: flex; justify-content: center; padding: 30px; }
  .report { width: 210mm; background: #fff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); overflow: hidden; }
  .report-header { background: linear-gradient(135deg, #22c55e, #16a34a); padding: 24px 30px; color: #fff; display: flex; justify-content: space-between; align-items: center; }
  .report-header h1 { font-size: 24px; font-weight: 700; }
  .report-header .meta { font-size: 12px; opacity: 0.85; text-align:left; }
  .report-header .meta div { margin: 2px 0; }
  .report-body { padding: 24px 30px; }
  .summary-cards { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
  .card { flex: 1; min-width: 140px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 14px 18px; text-align: center; }
  .card .label { display: block; font-size: 12px; color: #9ca3af; margin-bottom: 4px; }
  .card .value { display: block; font-size: 20px; font-weight: 700; color: #15803d; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #f0fdf4; color: #15803d; font-size: 12px; font-weight: 600; padding: 10px 8px; border-bottom: 2px solid #86efac; text-align: center; }
  td { padding: 8px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: center; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #f9fafb; }
  .report-footer { border-top: 1px solid #e5e7eb; padding: 14px 30px; text-align: center; font-size: 11px; color: #9ca3af; }
  .report-footer strong { color: #6b7280; }
  @media print {
    body { background: #fff; padding: 0; }
    .report { box-shadow: none; border-radius: 0; }
    .report-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .card { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tr:hover td { background: transparent; }
  }
</style>
</head>
<body>
  <div class="report">
    <div class="report-header">
      <div>
        <h1>${t('reports.title')}</h1>
        <p style="font-size:13px;opacity:0.9;margin-top:4px">${settings.storeName || ''}</p>
      </div>
      <div class="meta">
        <div>${dateStr}</div>
        <div>${timeStr}</div>
      </div>
    </div>
    <div class="report-body">
      <h2 style="font-size:18px;color:#374151;margin-bottom:16px;padding-bottom:8px;border-bottom:2px solid #86efac">
        ${activeTab === 'sales' ? t('reports.salesReport') :
          activeTab === 'products' ? t('reports.productsReport') :
          activeTab === 'inventory' ? t('reports.stockReport') :
          activeTab === 'debts' ? t('reports.debtReport') :
          t('reports.employeesReport')}
      </h2>
      ${bodyHtml}
    </div>
    <div class="report-footer">
      ${t('reports.title')} - <strong>${settings.storeName || ''}</strong> | ${dateStr} ${timeStr}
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
