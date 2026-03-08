import {getAllSql, getDB, getFirstSql, runSql} from './database';
import {toYMD} from '../utils/date';

const makeId = prefix => `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;

export const addExpense = async ({description, amount, date = toYMD()}) => {
  await runSql(
    'INSERT INTO expenses (id, date, description, amount, created_at) VALUES (?, ?, ?, ?, ?)',
    [makeId('exp'), date, description, Number(amount), Date.now()],
  );
};

export const addSale = async ({date = toYMD(), items, paymentMode = 'Cash', beneficiaryName = '', profit = null}) => {
  const txId = makeId('txn');
  const totalAmount = items.reduce((sum, item) => sum + Number(item.selling_price || 0), 0);

  const db = await getDB();
  await db.execAsync('BEGIN TRANSACTION');

  try {
    await db.runAsync(
      'INSERT INTO transactions (id, date, total_amount, profit, payment_mode, beneficiary_name, beneficiary_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        txId,
        date,
        totalAmount,
        profit === '' || profit === null ? null : Number(profit),
        paymentMode,
        paymentMode === 'Online' ? beneficiaryName.trim() : null,
        null,
        Date.now(),
      ],
    );

    for (const item of items) {
      await db.runAsync(
        'INSERT INTO transaction_items (id, transaction_id, description, selling_price) VALUES (?, ?, ?, ?)',
        [makeId('item'), txId, item.description, Number(item.selling_price)],
      );
    }

    await db.execAsync('COMMIT');
  } catch (error) {
    await db.execAsync('ROLLBACK');
    throw error;
  }
};

export const updateTransactionProfit = async (transactionId, profit) => {
  await runSql('UPDATE transactions SET profit = ? WHERE id = ?', [profit === '' ? null : Number(profit), transactionId]);
};

export const getTodayTimeline = async (date = toYMD()) => {
  const sales = await getAllSql(
    `SELECT t.id, t.date, t.total_amount, t.profit, t.payment_mode, t.beneficiary_name, t.created_at
     FROM transactions t
     WHERE t.date = ?
     ORDER BY t.created_at ASC`,
    [date],
  );

  const expenses = await getAllSql(
    `SELECT id, date, description, amount, created_at
     FROM expenses
     WHERE date = ?
     ORDER BY created_at ASC`,
    [date],
  );

  const normalizedSales = sales.map(s => ({
    type: 'sale',
    id: s.id,
    date: s.date,
    total_amount: s.total_amount,
    profit: s.profit,
    payment_mode: s.payment_mode,
    beneficiary_name: s.beneficiary_name,
    created_at: s.created_at,
  }));

  const normalizedExpenses = expenses.map(e => ({
    type: 'expense',
    id: e.id,
    date: e.date,
    description: e.description,
    amount: e.amount,
    created_at: e.created_at,
  }));

  return [...normalizedSales, ...normalizedExpenses].sort((a, b) => a.created_at - b.created_at);
};

export const getTodaySummary = async (date = toYMD()) => {
  const sales = await getFirstSql(
    `SELECT
      COALESCE(SUM(total_amount), 0) AS totalSale,
      COALESCE(SUM(CASE WHEN payment_mode = 'Cash' THEN total_amount ELSE 0 END), 0) AS cashSale,
      COALESCE(SUM(CASE WHEN payment_mode = 'Online' THEN total_amount ELSE 0 END), 0) AS onlineSale,
      COALESCE(SUM(CASE WHEN payment_mode = 'Udhar' THEN total_amount ELSE 0 END), 0) AS udharSale,
      COALESCE(SUM(profit), 0) AS totalProfit
     FROM transactions
     WHERE date = ?`,
    [date],
  );

  const expense = await getFirstSql('SELECT COALESCE(SUM(amount), 0) AS totalExpenses FROM expenses WHERE date = ?', [date]);

  return {
    totalSale: sales?.totalSale ?? 0,
    cashSale: sales?.cashSale ?? 0,
    onlineSale: sales?.onlineSale ?? 0,
    udharSale: sales?.udharSale ?? 0,
    totalProfit: sales?.totalProfit ?? 0,
    totalExpenses: expense?.totalExpenses ?? 0,
  };
};

export const getSalesTrend = async (days = 14) => {
  const rows = await getAllSql(
    `SELECT date, COALESCE(SUM(total_amount), 0) AS totalSale
     FROM transactions
     WHERE date >= date('now', ?)
     GROUP BY date
     ORDER BY date ASC`,
    [`-${days - 1} days`],
  );

  const map = {};
  rows.forEach(r => {
    map[r.date] = r.totalSale;
  });

  const result = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const ymd = toYMD(date);
    result.push({date: ymd, totalSale: map[ymd] || 0});
  }

  return result;
};

export const getReportContextByDate = async date => {
  const sales = await getFirstSql(
    `SELECT
      COALESCE(SUM(total_amount), 0) AS totalSale,
      COALESCE(SUM(profit), 0) AS totalProfit,
      COALESCE(SUM(CASE WHEN payment_mode = 'Cash' THEN total_amount ELSE 0 END), 0) AS cashSale,
      COALESCE(SUM(CASE WHEN payment_mode = 'Online' THEN total_amount ELSE 0 END), 0) AS onlineSale,
      COALESCE(SUM(CASE WHEN payment_mode = 'Udhar' THEN total_amount ELSE 0 END), 0) AS udharSale
     FROM transactions
     WHERE date = ?`,
    [date],
  );

  const expenses = await getFirstSql('SELECT COALESCE(SUM(amount), 0) AS totalExpenses FROM expenses WHERE date = ?', [date]);
  const items = await getFirstSql(
    'SELECT COALESCE(COUNT(*), 0) AS itemCount FROM transaction_items ti INNER JOIN transactions t ON t.id = ti.transaction_id WHERE t.date = ?',
    [date],
  );

  return {
    date,
    totalSale: sales?.totalSale ?? 0,
    totalProfit: sales?.totalProfit ?? 0,
    cashSale: sales?.cashSale ?? 0,
    onlineSale: sales?.onlineSale ?? 0,
    udharSale: sales?.udharSale ?? 0,
    totalExpenses: expenses?.totalExpenses ?? 0,
    itemCount: items?.itemCount ?? 0,
  };
};

export const getMonthly31Rows = async (year, monthZeroIndexed) => {
  const month = String(monthZeroIndexed + 1).padStart(2, '0');
  const rows = await getAllSql(
    `SELECT substr(date, 9, 2) AS day, COALESCE(SUM(total_amount), 0) AS totalSale, COALESCE(SUM(profit), 0) AS totalProfit
     FROM transactions
     WHERE substr(date, 1, 7) = ?
     GROUP BY day`,
    [`${year}-${month}`],
  );

  const lookup = {};
  rows.forEach(r => {
    lookup[Number(r.day)] = {totalSale: r.totalSale, totalProfit: r.totalProfit};
  });

  const table = [];
  for (let d = 1; d <= 31; d += 1) {
    const row = lookup[d] || {totalSale: 0, totalProfit: 0};
    table.push({day: d, totalSale: row.totalSale, totalProfit: row.totalProfit});
  }
  return table;
};

export const getFinancialYearAprToMar = async (date = new Date()) => {
  const d = new Date(date);
  const currentYear = d.getFullYear();
  const startYear = d.getMonth() >= 3 ? currentYear : currentYear - 1;

  const rows = await getAllSql(
    `SELECT substr(date, 1, 7) AS ym, COALESCE(SUM(total_amount), 0) AS totalSale, COALESCE(SUM(profit), 0) AS totalProfit
     FROM transactions
     WHERE date >= ? AND date <= ?
     GROUP BY ym`,
    [`${startYear}-04-01`, `${startYear + 1}-03-31`],
  );

  const lookup = {};
  rows.forEach(r => {
    lookup[r.ym] = {totalSale: r.totalSale, totalProfit: r.totalProfit};
  });

  const months = [];
  for (let i = 0; i < 12; i += 1) {
    const month = ((3 + i) % 12) + 1;
    const year = month >= 4 ? startYear : startYear + 1;
    const ym = `${year}-${String(month).padStart(2, '0')}`;
    const data = lookup[ym] || {totalSale: 0, totalProfit: 0};
    months.push({ym, totalSale: data.totalSale, totalProfit: data.totalProfit});
  }

  return months;
};

export const getDailyDetailsForReport = async (date) => {
  // 1. Get all expenses
  const expenses = await getAllSql('SELECT description, amount FROM expenses WHERE date = ? ORDER BY created_at ASC', [date]);

  // 2. Get all transactions (including the beneficiary name for online transfers)
  const transactions = await getAllSql('SELECT id, payment_mode, beneficiary_name, total_amount, profit FROM transactions WHERE date = ? ORDER BY created_at ASC', [date]);

  // 3. Get all items for today's transactions
  const items = await getAllSql('SELECT ti.transaction_id, ti.description, ti.selling_price FROM transaction_items ti INNER JOIN transactions t ON t.id = ti.transaction_id WHERE t.date = ?', [date]);

  // 4. Group items into their respective transactions
  const sales = transactions.map(tx => {
    const txItems = items.filter(i => i.transaction_id === tx.id);
    return { ...tx, items: txItems };
  });

  return { expenses, sales };
};