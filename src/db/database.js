import * as SQLite from 'expo-sqlite';

let dbPromise;

export const getDB = async () => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('offline_revenue.db');
  }
  return dbPromise;
};

export const runSql = async (sql, params = []) => {
  const db = await getDB();
  return db.runAsync(sql, params);
};

export const getAllSql = async (sql, params = []) => {
  const db = await getDB();
  return db.getAllAsync(sql, params);
};

export const getFirstSql = async (sql, params = []) => {
  const db = await getDB();
  return db.getFirstAsync(sql, params);
};

export const initDatabase = async () => {
  const db = await getDB();
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS beneficiaries (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      total_amount REAL NOT NULL,
      profit REAL,
      payment_mode TEXT NOT NULL CHECK (payment_mode IN ('Cash', 'Udhar', 'Online')) DEFAULT 'Cash',
      beneficiary_name TEXT,
      beneficiary_id TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
    );

    CREATE TABLE IF NOT EXISTS transaction_items (
      id TEXT PRIMARY KEY NOT NULL,
      transaction_id TEXT NOT NULL,
      description TEXT NOT NULL,
      selling_price REAL NOT NULL,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);

  const columns = await db.getAllAsync('PRAGMA table_info(transactions)');
  const hasBeneficiaryName = columns.some(col => col.name === 'beneficiary_name');
  if (!hasBeneficiaryName) {
    await db.execAsync('ALTER TABLE transactions ADD COLUMN beneficiary_name TEXT;');
  }
};
