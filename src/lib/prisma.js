import * as SQLite from 'expo-sqlite';

// Open the local SQLite database (works out of the box in Expo Go)
const db = SQLite.openDatabaseSync('cashsave_local_v3.db');

// Initialize local database schema
db.execSync(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    fullName TEXT NOT NULL,
    employmentStatus TEXT NOT NULL,
    monthlySalary REAL NOT NULL DEFAULT 0.0,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    name TEXT NOT NULL,
    icon TEXT,
    type TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    userId TEXT NOT NULL,
    categoryId INTEGER,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL,
    date TEXT NOT NULL,
    receiptImage TEXT,
    isAiGenerated INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    userId TEXT NOT NULL,
    categoryId INTEGER,
    amount REAL NOT NULL,
    period TEXT NOT NULL DEFAULT 'monthly',
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL
  );
`);

/**
 * Prisma API compatibility layer mapping queries to expo-sqlite
 */
export const prisma = {
  category: {
    count: async () => {
      const result = db.getFirstSync('SELECT COUNT(*) as count FROM categories');
      return result ? result.count : 0;
    },
    createMany: async ({ data }) => {
      const stmt = db.prepareSync(
        'INSERT INTO categories (name, icon, type, createdAt) VALUES ($name, $icon, $type, $createdAt)'
      );
      try {
        for (const item of data) {
          stmt.executeSync({
            $name: item.name,
            $icon: item.icon || null,
            $type: item.type,
            $createdAt: new Date().toISOString(),
          });
        }
      } finally {
        stmt.finalizeSync();
      }
      return { count: data.length };
    },
    findMany: async ({ orderBy } = {}) => {
      const order = orderBy?.name ? `ORDER BY name ${orderBy.name.toUpperCase()}` : '';
      return db.getAllSync(`SELECT * FROM categories ${order}`);
    }
  },

  user: {
    findUnique: async ({ where }) => {
      if (where.email) {
        const row = db.getFirstSync(
          'SELECT * FROM users WHERE email = ?',
          [where.email.trim().toLowerCase()]
        );
        return row || null;
      }
      if (where.id) {
        const row = db.getFirstSync('SELECT * FROM users WHERE id = ?', [where.id]);
        return row || null;
      }
      return null;
    },
    create: async ({ data }) => {
      const id = CryptoUUID();
      db.runSync(
        'INSERT INTO users (id, email, passwordHash, fullName, employmentStatus, monthlySalary, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          data.email.trim().toLowerCase(),
          data.passwordHash,
          data.fullName,
          data.employmentStatus || 'freelancer',
          Number(data.monthlySalary) || 0.0,
          new Date().toISOString()
        ]
      );
      return {
        id,
        email: data.email,
        fullName: data.fullName,
        employmentStatus: data.employmentStatus || 'freelancer',
        monthlySalary: Number(data.monthlySalary) || 0.0,
        createdAt: new Date().toISOString(),
      };
    }
  },

  transaction: {
    findMany: async ({ where, orderBy } = {}) => {
      const order = orderBy?.date ? `ORDER BY t.date ${orderBy.date.toUpperCase()}` : 'ORDER BY t.date DESC';
      const rows = db.getAllSync(
        `SELECT t.*, c.name as catName, c.icon as catIcon, c.type as catType 
         FROM transactions t 
         LEFT JOIN categories c ON t.categoryId = c.id 
         WHERE t.userId = ? ${order}`,
        [where.userId]
      );
      
      return rows.map(r => ({
        id: r.id,
        userId: r.userId,
        categoryId: r.categoryId,
        category_id: r.categoryId,
        title: r.title,
        description: r.title,
        merchant: r.title,
        amount: r.amount,
        type: r.type,
        date: r.date,
        receiptImage: r.receiptImage,
        isAiGenerated: !!r.isAiGenerated,
        createdAt: r.createdAt,
        category: r.categoryId ? {
          id: r.categoryId,
          name: r.catName,
          icon: r.catIcon,
          type: r.catType,
        } : null
      }));
    },
    create: async ({ data }) => {
      const result = db.runSync(
        `INSERT INTO transactions (userId, categoryId, title, amount, type, date, receiptImage, isAiGenerated, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          data.userId,
          data.categoryId || null,
          data.title,
          data.amount,
          data.type,
          data.date instanceof Date ? data.date.toISOString() : data.date,
          data.receiptImage || null,
          data.isAiGenerated ? 1 : 0,
          new Date().toISOString()
        ]
      );

      const insertedId = result.lastInsertRowId;
      const row = db.getFirstSync(
        `SELECT t.*, c.name as catName, c.icon as catIcon, c.type as catType 
         FROM transactions t 
         LEFT JOIN categories c ON t.categoryId = c.id 
         WHERE t.id = ?`,
        [insertedId]
      );

      return {
        id: row.id,
        userId: row.userId,
        categoryId: row.categoryId,
        category_id: row.categoryId,
        title: row.title,
        description: row.title,
        merchant: row.title,
        amount: row.amount,
        type: row.type,
        date: row.date,
        receiptImage: row.receiptImage,
        isAiGenerated: !!row.isAiGenerated,
        createdAt: row.createdAt,
        category: row.categoryId ? {
          id: row.categoryId,
          name: row.catName,
          icon: row.catIcon,
          type: row.catType,
        } : null
      };
    }
  },

  budget: {
    findMany: async ({ where, orderBy } = {}) => {
      const order = orderBy?.createdAt ? `ORDER BY createdAt ${orderBy.createdAt.toUpperCase()}` : '';
      return db.getAllSync(`SELECT * FROM budgets WHERE userId = ? ${order}`, [where.userId]);
    }
  }
};

// Generate UUID helper
function CryptoUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Initializes the database & seeds categories.
 */
export const initializeDatabase = async () => {
  try {
    const categoryCount = await prisma.category.count();
    if (categoryCount === 0) {
      console.log("Seeding default categories...");
      await prisma.category.createMany({
        data: [
          { name: "Food", icon: "🍔", type: "expense" },
          { name: "Transport", icon: "🚗", type: "expense" },
          { name: "Shopping", icon: "🛍️", type: "expense" },
          { name: "Entertainment", icon: "🎬", type: "expense" },
          { name: "Bills", icon: "📝", type: "expense" },
          { name: "Salary", icon: "💰", type: "income" },
          { name: "Gift", icon: "🎁", type: "income" },
          { name: "Other", icon: "💵", type: "expense" },
        ],
      });
      console.log("Default categories seeded successfully!");
    }
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
};
