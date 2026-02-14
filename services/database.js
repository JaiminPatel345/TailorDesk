import * as SQLite from 'expo-sqlite';

let db = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('tailormanager.db', {
      useNewConnection: true
    });

    // Enable foreign keys
    await db.execAsync('PRAGMA foreign_keys = ON;');

    // Create customers table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        mobile TEXT NOT NULL UNIQUE,
        address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create entities table (templates for measurements)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS entities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        default_price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create entity_fields table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS entity_fields (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entity_id INTEGER NOT NULL,
        field_name TEXT NOT NULL,
        field_type TEXT NOT NULL DEFAULT 'text',
        field_options TEXT,
        display_order INTEGER DEFAULT 0,
        FOREIGN KEY (entity_id) REFERENCES entities(id) ON DELETE CASCADE
      );
    `);

    // Create orders table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        total_price REAL NOT NULL DEFAULT 0,
        expected_date DATE,
        status TEXT NOT NULL DEFAULT 'new',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        delivered_at DATETIME,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
      );
    `);

    // Create order_items table (entity instances in an order)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        entity_id INTEGER NOT NULL,
        entity_name TEXT NOT NULL,
        price REAL NOT NULL DEFAULT 0,
        measurements TEXT,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (entity_id) REFERENCES entities(id)
      );
    `);

    // Create customer_measurements table (memory of last measurements)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS customer_measurements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        entity_id INTEGER NOT NULL,
        measurements TEXT NOT NULL,
        last_used DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (entity_id) REFERENCES entities(id) ON DELETE CASCADE,
        UNIQUE(customer_id, entity_id)
      );
    `);

    // Create payments table (khatabook)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        order_id INTEGER,
        amount REAL NOT NULL,
        note TEXT,
        payment_type TEXT NOT NULL DEFAULT 'received',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
      );
    `);

    // Create order_payments table (link payments to orders)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS order_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        payment_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
      );
    `);

    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
};

// Customer operations
export const customerService = {
  async create(name, mobile, address = null) {
    const db = getDatabase();
    const result = await db.runAsync(
        'INSERT INTO customers (name, mobile, address) VALUES (?, ?, ?)',
        [name, mobile, address]
    );
    return result.lastInsertRowId;
  },

  async getAll() {
    const db = getDatabase();
    return await db.getAllAsync(`
      SELECT 
        c.*,
        ((SELECT COALESCE(SUM(total_price), 0) FROM orders WHERE customer_id = c.id) - 
         (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE customer_id = c.id)) as pending_amount,
        (SELECT COUNT(*) FROM orders WHERE customer_id = c.id) as total_orders
      FROM customers c
      ORDER BY c.name
    `);
  },

  async search(query) {
    const db = getDatabase();
    return await db.getAllAsync(
        'SELECT * FROM customers WHERE name LIKE ? OR mobile LIKE ? ORDER BY name',
        [`%${query}%`, `%${query}%`]
    );
  },

  async getById(id) {
    const db = getDatabase();
    return await db.getFirstAsync('SELECT * FROM customers WHERE id = ?', [id]);
  },

  async update(id, name, mobile, address) {
    const db = getDatabase();
    await db.runAsync(
        'UPDATE customers SET name = ?, mobile = ?, address = ? WHERE id = ?',
        [name, mobile, address, id]
    );
  },

  async delete(id) {
    const db = getDatabase();
    await db.runAsync('DELETE FROM customers WHERE id = ?', [id]);
  },

  async getByMobile(mobile) {
    const db = getDatabase();
    return await db.getFirstAsync('SELECT * FROM customers WHERE mobile = ?', [mobile]);
  }
};

// Entity operations
export const entityService = {
  async create(name, defaultPrice = null) {
    const db = getDatabase();
    const result = await db.runAsync(
        'INSERT INTO entities (name, default_price) VALUES (?, ?)',
        [name, defaultPrice]
    );
    return result.lastInsertRowId;
  },

  async addField(entityId, fieldName, fieldType, fieldOptions = null, displayOrder = 0) {
    const db = getDatabase();
    await db.runAsync(
        'INSERT INTO entity_fields (entity_id, field_name, field_type, field_options, display_order) VALUES (?, ?, ?, ?, ?)',
        [entityId, fieldName, fieldType, fieldOptions, displayOrder]
    );
  },

  async getAll() {
    const db = getDatabase();
    const entities = await db.getAllAsync('SELECT * FROM entities ORDER BY name');

    for (let entity of entities) {
      entity.fields = await db.getAllAsync(
          'SELECT * FROM entity_fields WHERE entity_id = ? ORDER BY display_order, id',
          [entity.id]
      );
    }

    return entities;
  },

  async getById(id) {
    const db = getDatabase();
    const entity = await db.getFirstAsync('SELECT * FROM entities WHERE id = ?', [id]);
    if (entity) {
      entity.fields = await db.getAllAsync(
          'SELECT * FROM entity_fields WHERE entity_id = ? ORDER BY display_order, id',
          [entity.id]
      );
    }
    return entity;
  },

  async update(id, name, defaultPrice) {
    const db = getDatabase();
    await db.runAsync(
        'UPDATE entities SET name = ?, default_price = ? WHERE id = ?',
        [name, defaultPrice, id]
    );
  },

  async delete(id) {
    const db = getDatabase();
    await db.runAsync('DELETE FROM entities WHERE id = ?', [id]);
  },

  async updateFields(entityId, fields) {
    const db = getDatabase();
    // Delete existing fields
    await db.runAsync('DELETE FROM entity_fields WHERE entity_id = ?', [entityId]);

    // Insert new fields
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      await db.runAsync(
          'INSERT INTO entity_fields (entity_id, field_name, field_type, field_options, display_order) VALUES (?, ?, ?, ?, ?)',
          [entityId, field.name, field.type, field.options || null, i]
      );
    }
  }
};

// Order operations
export const orderService = {
  async create(customerId, totalPrice, expectedDate = null) {
    const db = getDatabase();
    const result = await db.runAsync(
        'INSERT INTO orders (customer_id, total_price, expected_date, status) VALUES (?, ?, ?, ?)',
        [customerId, totalPrice, expectedDate, 'new']
    );
    return result.lastInsertRowId;
  },

  async createWithItems(customerId, totalPrice, expectedDate, items) {
    const db = getDatabase();
    return await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
          'INSERT INTO orders (customer_id, total_price, expected_date, status) VALUES (?, ?, ?, ?)',
          [customerId, totalPrice, expectedDate, 'new']
      );
      const orderId = result.lastInsertRowId;

      for (const item of items) {
        await db.runAsync(
            'INSERT INTO order_items (order_id, entity_id, entity_name, price, measurements) VALUES (?, ?, ?, ?, ?)',
            [orderId, item.entityId, item.entityName, item.price, JSON.stringify(item.measurements)]
        );
      }
      return orderId;
    });
  },

  async addItem(orderId, entityId, entityName, price, measurements) {
    const db = getDatabase();
    await db.runAsync(
        'INSERT INTO order_items (order_id, entity_id, entity_name, price, measurements) VALUES (?, ?, ?, ?, ?)',
        [orderId, entityId, entityName, price, JSON.stringify(measurements)]
    );
  },

  async getAll(filters = {}) {
    const db = getDatabase();
    let query = `
      SELECT 
        o.*,
        c.name as customer_name,
        c.mobile as customer_mobile,
        COALESCE(SUM(op.amount), 0) as paid_amount,
        (o.total_price - COALESCE(SUM(op.amount), 0)) as pending_amount
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      LEFT JOIN order_payments op ON o.id = op.order_id
      WHERE 1=1
    `;

    const params = [];

    if (filters.customerId) {
      query += ' AND o.customer_id = ?';
      params.push(filters.customerId);
    }

    if (filters.status) {
      query += ' AND o.status = ?';
      params.push(filters.status);
    }

    if (filters.dateFrom) {
      query += ' AND o.created_at >= ?';
      params.push(filters.dateFrom);
    }

    if (filters.dateTo) {
      query += ' AND o.created_at <= ?';
      params.push(filters.dateTo);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const orders = await db.getAllAsync(query, params);

    // Get items for each order
    for (let order of orders) {
      order.items = await db.getAllAsync(
          'SELECT * FROM order_items WHERE order_id = ?',
          [order.id]
      );
      order.items.forEach(item => {
        if (item.measurements) {
          item.measurements = JSON.parse(item.measurements);
        }
      });
    }

    return orders;
  },

  async getById(id) {
    const db = getDatabase();
    const order = await db.getFirstAsync(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.mobile as customer_mobile,
        COALESCE(SUM(op.amount), 0) as paid_amount
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      LEFT JOIN order_payments op ON o.id = op.order_id
      WHERE o.id = ?
      GROUP BY o.id
    `, [id]);

    if (order) {
      order.items = await db.getAllAsync(
          'SELECT * FROM order_items WHERE order_id = ?',
          [order.id]
      );
      order.items.forEach(item => {
        if (item.measurements) {
          item.measurements = JSON.parse(item.measurements);
        }
      });
    }

    return order;
  },

  async updateStatus(id, status) {
    const db = getDatabase();
    const updates = { status };

    if (status === 'completed') {
      updates.completed_at = new Date().toISOString();
    } else if (status === 'delivered') {
      updates.delivered_at = new Date().toISOString();
    }

    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(updates), id];

    await db.runAsync(
        `UPDATE orders SET ${setClause} WHERE id = ?`,
        values
    );
  },

  async delete(id) {
    const db = getDatabase();
    await db.runAsync('DELETE FROM orders WHERE id = ?', [id]);
  },

  async updatePrice(id, price) {
    const db = getDatabase();
    await db.runAsync('UPDATE orders SET total_price = ? WHERE id = ?', [price, id]);
  }
};

// Customer measurements memory
export const measurementService = {
  async save(customerId, entityId, measurements) {
    const db = getDatabase();
    await db.runAsync(
        `INSERT OR REPLACE INTO customer_measurements (customer_id, entity_id, measurements, last_used)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
        [customerId, entityId, JSON.stringify(measurements)]
    );
  },

  async get(customerId, entityId) {
    const db = getDatabase();
    const result = await db.getFirstAsync(
        'SELECT measurements FROM customer_measurements WHERE customer_id = ? AND entity_id = ?',
        [customerId, entityId]
    );
    return result ? JSON.parse(result.measurements) : null;
  }
};

// Payment operations
export const paymentService = {
  async addPayment(customerId, amount, note = null, orderId = null, date = null) {
    const db = getDatabase();

    return await db.withTransactionAsync(async () => {
      // Insert payment
      let result;
      if (date) {
        result = await db.runAsync(
            'INSERT INTO payments (customer_id, order_id, amount, note, payment_type, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [customerId, orderId, amount, note, 'received', date]
        );
      } else {
        result = await db.runAsync(
            'INSERT INTO payments (customer_id, order_id, amount, note, payment_type) VALUES (?, ?, ?, ?, ?)',
            [customerId, orderId, amount, note, 'received']
        );
      }

      const paymentId = result.lastInsertRowId;

      // If payment is from order page, link it directly
      if (orderId) {
        await db.runAsync(
            'INSERT INTO order_payments (order_id, payment_id, amount) VALUES (?, ?, ?)',
            [orderId, paymentId, amount]
        );
      } else {
        // Distribute payment across pending orders (FIFO)
        await this.distributePayment(customerId, paymentId, amount);
      }

      return paymentId;
    });
  },

  async distributePayment(customerId, paymentId, amount) {
    const db = getDatabase();

    // Get pending orders for customer (oldest first)
    const orders = await db.getAllAsync(`
      SELECT 
        o.id,
        o.total_price,
        COALESCE(SUM(op.amount), 0) as paid_amount,
        (o.total_price - COALESCE(SUM(op.amount), 0)) as pending_amount
      FROM orders o
      LEFT JOIN order_payments op ON o.id = op.order_id
      WHERE o.customer_id = ?
      GROUP BY o.id
      HAVING pending_amount > 0
      ORDER BY o.created_at ASC
    `, [customerId]);

    let remainingAmount = amount;

    for (const order of orders) {
      if (remainingAmount <= 0) break;

      const amountToApply = Math.min(remainingAmount, order.pending_amount);

      // Link payment to order
      await db.runAsync(
          'INSERT INTO order_payments (order_id, payment_id, amount) VALUES (?, ?, ?)',
          [order.id, paymentId, amountToApply]
      );

      remainingAmount -= amountToApply;
    }
  },

  async getCustomerHistory(customerId) {
    const db = getDatabase();
    return await db.getAllAsync(`
      SELECT 
        p.*,
        o.id as order_id,
        GROUP_CONCAT(oi.entity_name, ', ') as order_items
      FROM payments p
      LEFT JOIN orders o ON p.order_id = o.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE p.customer_id = ?
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `, [customerId]);
  },

  async getCustomerBalance(customerId) {
    const db = getDatabase();
    const result = await db.getFirstAsync(`
      SELECT 
        COALESCE(SUM(o.total_price), 0) as total_due,
        COALESCE(SUM(p.amount), 0) as total_paid
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id
      LEFT JOIN payments p ON c.id = p.customer_id
      WHERE c.id = ?
    `, [customerId]);

    return {
      totalDue: result.total_due || 0,
      totalPaid: result.total_paid || 0,
      pending: (result.total_due || 0) - (result.total_paid || 0)
    };
  },

  async clearBalance(customerId) {
    const db = getDatabase();
    const balance = await this.getCustomerBalance(customerId);

    if (balance.pending > 0) {
      await this.addPayment(customerId, balance.pending, 'Balance cleared');
    }
  },

  async getAnalytics(startDate, endDate) {
    const db = getDatabase();
    const result = await db.getFirstAsync(`
        SELECT COALESCE(SUM(amount), 0) as total_income
        FROM payments
        WHERE created_at BETWEEN ? AND ?
    `, [startDate, endDate]);

    return result.total_income || 0;
  },

  async getAnalyticsData(startDate, endDate) {
    const db = getDatabase();
    return await db.getAllAsync(`
        SELECT strftime('%Y-%m-%d', created_at) as date, SUM(amount) as amount
        FROM payments
        WHERE created_at BETWEEN ? AND ?
        GROUP BY date
        ORDER BY date ASC
    `, [startDate, endDate]);
  }
};