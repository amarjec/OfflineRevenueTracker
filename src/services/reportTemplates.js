import {formatINR, monthLabel} from '../utils/date';

const wrap = (title, body) => `
  <div style="font-family: Arial, sans-serif; color: #111;">
    <h2 style="margin-bottom: 10px;">${title}</h2>
    ${body}
  </div>
`;

export const dailyHtml = (summary, details) => {
  // 1. Summary Table
  const summaryTable = `
    <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%; margin-bottom: 24px;">
      <tr style="background-color: #f4f4f5;"><th colspan="2" align="left">Daily Summary</th></tr>
      <tr><td>Total Sale</td><td><strong>${formatINR(summary.totalSale)}</strong></td></tr>
      <tr><td>Items Sold</td><td>${summary.itemCount}</td></tr>
      <tr><td>Total Profit</td><td><strong>${formatINR(summary.totalProfit)}</strong></td></tr>
      <tr><td>Total Expenses</td><td><strong style="color: #B42318;">${formatINR(summary.totalExpenses)}</strong></td></tr>
      <tr><td>Cash / Online / Udhar</td><td>${formatINR(summary.cashSale)} / ${formatINR(summary.onlineSale)} / ${formatINR(summary.udharSale)}</td></tr>
    </table>
  `;

  // 2. Detailed Sales Table
  let salesTable = '';
  if (details.sales && details.sales.length > 0) {
    const salesRows = details.sales.map(sale => {
      // Create a clean list of items with their prices
      const itemsList = sale.items.map(i => `• ${i.description} (${formatINR(i.selling_price)})`).join('<br/>');
      const profitText = sale.profit == null ? '<em>Not added</em>' : formatINR(sale.profit);
      const modeText = sale.payment_mode === 'Online' && sale.beneficiary_name 
        ? `Online<br/><small>(${sale.beneficiary_name})</small>` 
        : sale.payment_mode;
      
      return `<tr>
        <td valign="top">${modeText}</td>
        <td valign="top">${itemsList}</td>
        <td valign="top"><strong>${formatINR(sale.total_amount)}</strong></td>
        <td valign="top">${profitText}</td>
      </tr>`;
    }).join('');

    salesTable = `
      <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%; margin-bottom: 24px;">
        <tr style="background-color: #f4f4f5;"><th colspan="4" align="left">Sales Breakdown</th></tr>
        <tr><th align="left">Mode</th><th align="left">Items</th><th align="left">Total</th><th align="left">Profit</th></tr>
        ${salesRows}
      </table>
    `;
  } else {
    salesTable = `<p style="margin-bottom: 24px;"><em>No sales recorded today.</em></p>`;
  }

  // 3. Detailed Expenses Table
  let expensesTable = '';
  if (details.expenses && details.expenses.length > 0) {
    const expenseRows = details.expenses.map(exp => `
      <tr>
        <td>${exp.description}</td>
        <td><strong>${formatINR(exp.amount)}</strong></td>
      </tr>
    `).join('');

    expensesTable = `
      <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <tr style="background-color: #f4f4f5;"><th colspan="2" align="left">Expenses Breakdown</th></tr>
        <tr><th align="left">Description</th><th align="left">Amount</th></tr>
        ${expenseRows}
      </table>
    `;
  } else {
    expensesTable = `<p><em>No expenses recorded today.</em></p>`;
  }

  const body = `
    <p>Date: <strong>${summary.date}</strong></p>
    ${summaryTable}
    ${salesTable}
    ${expensesTable}
  `;

  return wrap('Daily Report', body);
};

export const monthly31Html = (year, month, rows) => {
  const trs = rows
    .map(r => `<tr><td>${r.day}</td><td>${formatINR(r.totalSale)}</td><td>${formatINR(r.totalProfit)}</td></tr>`)
    .join('');

  const body = `
    <p>Month: <strong>${monthLabel(month)} ${year}</strong></p>
    <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%;">
      <tr><th>Day</th><th>Total Sale</th><th>Total Profit</th></tr>
      ${trs}
    </table>
  `;

  return wrap('Monthly 31-Day Report', body);
};

export const yearlyAprMarHtml = (fyLabel, rows) => {
  const order = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const trs = rows
    .map((r, i) => `<tr><td>${order[i]}</td><td>${formatINR(r.totalSale)}</td><td>${formatINR(r.totalProfit)}</td></tr>`)
    .join('');

  const body = `
    <p>Financial Year: <strong>${fyLabel}</strong></p>
    <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%;">
      <tr><th>Month</th><th>Total Sale</th><th>Total Profit</th></tr>
      ${trs}
    </table>
  `;

  return wrap('Yearly Financial Report (Apr-Mar)', body);
};