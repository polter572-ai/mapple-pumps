import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import {
  readDB,
  writeDB,
  getTable,
  insertRecord,
  updateRecord,
  deleteRecord,
  DBData
} from './src/db-service';

// Standard JWT Secret
const JWT_SECRET = 'POLTER_PUMPS_SECRET';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  /* =========================
     AUTH MIDDLEWARE
  ========================= */
  function auth(req: any, res: Response, next: NextFunction) {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No Token Provided'
      });
    }

    try {
      const tokenString = token.replace('Bearer ', '');
      const decoded = jwt.verify(tokenString, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or Expired Token'
      });
    }
  }

  /* =========================
     ROLE VERIFICATION MIDDLEWARE
  ========================= */
  function allowRoles(...roles: string[]) {
    return (req: any, res: Response, next: NextFunction) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: Insufficient Permissions'
        });
      }
      next();
    };
  }

  /* =========================
     AUTH & USER ENDPOINTS
  ========================= */
  app.post('/api/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    const users = getTable('users');
    
    const user = users.find((u: any) => u.email === email);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: 'Wrong Password'
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  });

  /* =========================
     COMPANY SETTINGS ENDPOINTS
  ========================= */
  app.get('/api/settings', auth, (req: Request, res: Response) => {
    const db = readDB();
    res.json(db.settings);
  });

  app.post('/api/settings', auth, (req: Request, res: Response) => {
    const db = readDB();
    db.settings = {
      companyName: req.body.companyName || 'Mapple Pumps Pvt Ltd',
      gstNo: req.body.gstNo || '07AABCP8491M1Z2',
      address: req.body.address || 'Nai Sarak, Delhi, 110006, India',
      contactEmail: req.body.contactEmail || 'polter572@gmail.com'
    };
    writeDB(db);
    res.json({ success: true, settings: db.settings });
  });

  /* =========================
     GENERAL BULK IMPORT ENDPOINT
     ========================= */
  app.post('/api/bulk-import', auth, (req: Request, res: Response) => {
    const { tableName, records } = req.body;
    if (!tableName || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Table name and an array of records are required.' });
    }

    const permittedTables = ['leads', 'dealers', 'products', 'raw_materials', 'expenses', 'tasks'];
    if (!permittedTables.includes(tableName)) {
      return res.status(400).json({ success: false, message: `Bulk import is not supported for table "${tableName}".` });
    }

    const db = readDB() as any;
    if (!db[tableName]) {
      db[tableName] = [];
    }

    const currentTable = db[tableName] as any[];
    let maxId = currentTable.length ? Math.max(...currentTable.map((r: any) => typeof r.id === 'number' ? r.id : 0)) : 0;

    const imported: any[] = [];
    for (const raw of records) {
      maxId += 1;
      let sanitizedRecord: any = { id: maxId };

      if (tableName === 'leads') {
        sanitizedRecord.name = String(raw.name || 'Unnamed Lead');
        sanitizedRecord.phone = String(raw.phone || '');
        sanitizedRecord.email = String(raw.email || '');
        sanitizedRecord.city = String(raw.city || '');
        sanitizedRecord.pumpInterest = String(raw.pumpInterest || raw.interest || '');
        sanitizedRecord.source = String(raw.source || 'Sheet Import');
        sanitizedRecord.notes = String(raw.notes || '');
        sanitizedRecord.status = ['New', 'Contacted', 'Quoted', 'Converted', 'Lost'].includes(raw.status) ? raw.status : 'New';
        sanitizedRecord.date = String(raw.date || new Date().toISOString().split('T')[0]);
      } else if (tableName === 'dealers') {
        sanitizedRecord.name = String(raw.name || 'Unnamed Dealer');
        sanitizedRecord.contactPerson = String(raw.contactPerson || raw.contact || '');
        sanitizedRecord.phone = String(raw.phone || '');
        sanitizedRecord.email = String(raw.email || '');
        sanitizedRecord.city = String(raw.city || '');
        sanitizedRecord.state = String(raw.state || '');
        sanitizedRecord.gstNo = String(raw.gstNo || raw.gstin || '');
        sanitizedRecord.rating = Number(raw.rating) || 5;
        sanitizedRecord.outstandingDebt = Number(raw.outstandingDebt || raw.debt || 0);
      } else if (tableName === 'products') {
        sanitizedRecord.name = String(raw.name || 'Unnamed Pump');
        sanitizedRecord.hp = String(raw.hp || '');
        sanitizedRecord.sku = String(raw.sku || `SKU-${Math.random().toString(36).substring(2, 7).toUpperCase()}`);
        sanitizedRecord.price = Number(raw.price) || 0;
        sanitizedRecord.stock = Number(raw.stock) || 0;
        sanitizedRecord.phase = ['Single', 'Three'].includes(raw.phase) ? raw.phase : 'Single';
        sanitizedRecord.category = String(raw.category || 'Submersible');
      } else if (tableName === 'raw_materials') {
        sanitizedRecord.name = String(raw.name || 'Unnamed Raw Material');
        sanitizedRecord.stock = Number(raw.stock) || 0;
        sanitizedRecord.unit = String(raw.unit || 'Pcs');
        sanitizedRecord.minStock = Number(raw.minStock) || 10;
      } else if (tableName === 'expenses') {
        sanitizedRecord.title = String(raw.title || 'Unnamed Expense');
        sanitizedRecord.amount = Number(raw.amount) || 0;
        sanitizedRecord.category = String(raw.category || 'General');
        sanitizedRecord.payment_mode = ['Cash', 'Bank Transfer', 'UPI', 'Cheque'].includes(raw.payment_mode) ? raw.payment_mode : 'UPI';
        sanitizedRecord.date = String(raw.date || new Date().toISOString().split('T')[0]);
        sanitizedRecord.remarks = String(raw.remarks || '');
      } else if (tableName === 'tasks') {
        sanitizedRecord.title = String(raw.title || 'Task');
        sanitizedRecord.dueDate = String(raw.dueDate || raw.due || new Date().toISOString().split('T')[0]);
        sanitizedRecord.prio = ['High', 'Medium', 'Low'].includes(raw.prio) ? raw.prio : 'Medium';
        sanitizedRecord.assignedTo = String(raw.assignedTo || raw.assignee || '');
        sanitizedRecord.notes = String(raw.notes || '');
        sanitizedRecord.status = ['Pending', 'Completed'].includes(raw.status) ? raw.status : 'Pending';
      }

      currentTable.push(sanitizedRecord);
      imported.push(sanitizedRecord);
    }

    db[tableName] = currentTable;
    writeDB(db);

    res.json({
      success: true,
      count: imported.length,
      message: `Successfully imported ${imported.length} rows into "${tableName}" table.`
    });
  });

  /* =========================
     PRODUCTION & MANUFACTURING ENDPOINTS
  ========================= */
  // Get all production batches
  app.get('/api/production-batches', auth, (req: Request, res: Response) => {
    const db = readDB();
    res.json(db.production_batches || []);
  });

  // Create a new production batch
  app.post('/api/production-batches', auth, (req: Request, res: Response) => {
    const { product_id, qty_target, operator_name, notes } = req.body;
    if (!product_id || !qty_target) {
      return res.status(400).json({ success: false, message: 'Product ID and Target Quantity are required' });
    }

    const db = readDB();
    const product = db.products.find((p: any) => p.id === Number(product_id));
    const productName = product ? product.name : 'Unknown Pump';

    const batchNo = `PB-${Date.now().toString().slice(-6)}`;
    const newBatch = {
      id: db.production_batches && db.production_batches.length ? Math.max(...db.production_batches.map((b: any) => b.id)) + 1 : 1,
      batch_no: batchNo,
      product_id: Number(product_id),
      product_name: productName,
      qty_target: Number(qty_target),
      qty_completed: 0,
      status: 'Assembly',
      start_date: new Date().toISOString().split('T')[0],
      operator_name: operator_name || 'Assembly Hand',
      notes: notes || ''
    };

    if (!db.production_batches) db.production_batches = [];
    db.production_batches.push(newBatch);
    writeDB(db);

    res.json({ success: true, batch: newBatch });
  });

  // Update a production batch status / qty_completed
  app.put('/api/production-batches/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { status, qty_completed, operator_name, notes } = req.body;

    const db = readDB();
    if (!db.production_batches) db.production_batches = [];
    const batchIdx = db.production_batches.findIndex((b: any) => b.id === id);
    if (batchIdx === -1) {
      return res.status(404).json({ success: false, message: 'Production batch run not found' });
    }

    const batch = db.production_batches[batchIdx];
    const oldStatus = batch.status;

    if (status) {
      batch.status = status;
      if (status === 'Completed' && oldStatus !== 'Completed') {
        batch.completed_date = new Date().toISOString().split('T')[0];
        
        // AUTO STOCK INCREMENT FOR COMPLETED PUMPS!
        // Increment actual product stock counts
        const productIdx = db.products.findIndex((p: any) => p.id === batch.product_id);
        const completionQty = qty_completed !== undefined ? Number(qty_completed) : batch.qty_target;
        
        if (productIdx !== -1) {
          db.products[productIdx].stock = (db.products[productIdx].stock || 0) + completionQty;
          
          // Log a stock movement entry as well
          const movementId = db.stock_movements && db.stock_movements.length ? Math.max(...db.stock_movements.map((m: any) => m.id || 0)) + 1 : 1;
          const newMovement = {
            id: movementId,
            product_id: batch.product_id,
            qty: completionQty,
            movement_type: 'IN',
            remarks: `Auto-increment from factory production completion run No. ${batch.batch_no}`,
            date: new Date().toISOString().split('T')[0]
          };
          if (!db.stock_movements) db.stock_movements = [];
          db.stock_movements.push(newMovement);
        }
      }
    }

    if (qty_completed !== undefined) {
      batch.qty_completed = Number(qty_completed);
    }
    if (operator_name) {
      batch.operator_name = operator_name;
    }
    if (notes !== undefined) {
      batch.notes = notes;
    }

    writeDB(db);
    res.json({ success: true, batch });
  });

  // Delete production batch
  app.delete('/api/production-batches/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const db = readDB();
    if (!db.production_batches) db.production_batches = [];
    const idx = db.production_batches.findIndex((b: any) => b.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Production batch not found' });
    }
    db.production_batches.splice(idx, 1);
    writeDB(db);
    res.json({ success: true });
  });

  // Get raw materials
  app.get('/api/raw-materials', auth, (req: Request, res: Response) => {
    const db = readDB();
    res.json(db.raw_materials || []);
  });

  // Create a new raw material item
  app.post('/api/raw-materials', auth, (req: Request, res: Response) => {
    const { name, stock, unit, minStock } = req.body;
    if (!name || stock === undefined || !unit) {
      return res.status(400).json({ success: false, message: 'Name, Initial Stock and Unit are required' });
    }

    const db = readDB();
    if (!db.raw_materials) db.raw_materials = [];

    const newMaterial = {
      id: db.raw_materials.length ? Math.max(...db.raw_materials.map((r: any) => r.id)) + 1 : 1,
      name,
      stock: Number(stock),
      unit,
      minStock: minStock !== undefined ? Number(minStock) : 10
    };

    db.raw_materials.push(newMaterial);
    writeDB(db);

    res.json({ success: true, material: newMaterial });
  });

  // Get raw material logs
  app.get('/api/raw-material-logs', auth, (req: Request, res: Response) => {
    const db = readDB();
    res.json(db.raw_material_logs || []);
  });

  // Create a raw material log (In out movement)
  app.post('/api/raw-material-logs', auth, (req: Request, res: Response) => {
    const { material_id, qty, in_out, remarks } = req.body;
    if (!material_id || !qty || !in_out) {
      return res.status(400).json({ success: false, message: 'Material ID, Quantity and Movement Type (IN/OUT) are required' });
    }

    const db = readDB();
    if (!db.raw_materials) db.raw_materials = [];
    if (!db.raw_material_logs) db.raw_material_logs = [];

    const matIdx = db.raw_materials.findIndex((r: any) => r.id === Number(material_id));
    if (matIdx === -1) {
      return res.status(404).json({ success: false, message: 'Raw material item not found in repository' });
    }

    const material = db.raw_materials[matIdx];
    const logQty = Number(qty);

    if (in_out === 'OUT' && material.stock < logQty) {
      return res.status(400).json({ success: false, message: `Insufficient raw stock. Only ${material.stock} ${material.unit} left, but you are attempting to issue ${logQty} ${material.unit}.` });
    }

    // Update stock levels
    if (in_out === 'IN') {
      material.stock += logQty;
    } else {
      material.stock -= logQty;
    }

    const newLog = {
      id: db.raw_material_logs.length ? Math.max(...db.raw_material_logs.map((l: any) => l.id)) + 1 : 1,
      material_id: Number(material_id),
      qty: logQty,
      in_out,
      date: new Date().toISOString().split('T')[0],
      remarks: remarks || ''
    };

    db.raw_material_logs.push(newLog);
    writeDB(db);

    res.json({ success: true, log: newLog, materialStock: material.stock });
  });

  /* =========================
     USER MANAGEMENT CRUD ENDPOINTS
  ========================= */
  app.get('/api/users', auth, allowRoles('admin'), (req: Request, res: Response) => {
    const users = getTable('users');
    const sanitized = users.map((u: any) => ({
      id: u.id,
      email: u.email,
      role: u.role
    }));
    res.json(sanitized);
  });

  app.post('/api/users', auth, allowRoles('admin'), (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
    }

    const db = readDB();
    if (db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const newUser = {
      id: db.users.length ? Math.max(...db.users.map((u: any) => u.id)) + 1 : 1,
      email: email.toLowerCase(),
      password: bcrypt.hashSync(password, 10),
      role: role
    };

    db.users.push(newUser);
    writeDB(db);

    res.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      }
    });
  });

  app.put('/api/users/:id', auth, allowRoles('admin'), (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { email, password, role } = req.body;

    const db = readDB();
    const userIdx = db.users.findIndex((u: any) => u.id === id);
    if (userIdx === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const targetUser = db.users[userIdx];
    
    if (email) {
      const duplicate = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.id !== id);
      if (duplicate) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }
      targetUser.email = email.toLowerCase();
    }

    if (role) {
      targetUser.role = role;
    }

    if (password && password.trim() !== '') {
      targetUser.password = bcrypt.hashSync(password, 10);
    }

    writeDB(db);

    res.json({
      success: true,
      user: {
        id: targetUser.id,
        email: targetUser.email,
        role: targetUser.role
      }
    });
  });

  app.delete('/api/users/:id', auth, allowRoles('admin'), (req: any, res: Response) => {
    const id = Number(req.params.id);
    
    if (req.user && req.user.id === id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own active administrator account' });
    }

    const db = readDB();
    const userIdx = db.users.findIndex((u: any) => u.id === id);
    if (userIdx === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    db.users.splice(userIdx, 1);
    writeDB(db);

    res.json({ success: true });
  });

  /* =========================
     DASHBOARD SUMMARY
  ========================= */
  app.get('/api/dashboard', auth, (req: Request, res: Response) => {
    const db = readDB();
    const leadCount = db.leads.length;
    const dealerCount = db.dealers.length;
    const orderCount = db.orders.length;
    const totalPayments = db.payments
      .filter((p: any) => p.status === 'Received')
      .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

    res.json({
      leads: leadCount,
      dealers: dealerCount,
      orders: orderCount,
      payments: totalPayments
    });
  });

  /* =========================
     LEADS CRUD
  ========================= */
  app.get('/api/leads', auth, (req: Request, res: Response) => {
    res.json(getTable('leads'));
  });

  app.post('/api/leads', auth, (req: Request, res: Response) => {
    // support mapping both "person" (MySQL) and "name" (ProCRM UI)
    const payload = {
      name: req.body.name || req.body.person || 'Unnamed Lead',
      person: req.body.person || req.body.name || 'Unnamed Lead',
      company: req.body.company || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      city: req.body.city || '',
      state: req.body.state || '',
      source: req.body.source || 'Other',
      status: req.body.status || 'New',
      value: Number(req.body.value) || 0,
      notes: req.body.notes || '',
      date: req.body.date || new Date().toISOString().split('T')[0],
      followUp: req.body.followUp || req.body.followup || '',
      assignee: req.body.assignee || 'Admin'
    };
    const created = insertRecord('leads', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/leads/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('leads', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/leads/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('leads', id);
    res.json({ success: deleted });
  });

  /* =========================
     DEALERS CRUD
  ========================= */
  app.get('/api/dealers', auth, (req: Request, res: Response) => {
    res.json(getTable('dealers'));
  });

  app.post('/api/dealers', auth, (req: Request, res: Response) => {
    const payload = {
      name: req.body.name || 'Unnamed Dealer',
      contact: req.body.contact || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      city: req.body.city || '',
      state: req.body.state || '',
      zone: req.body.zone || 'North',
      gstin: req.body.gstin || '',
      status: req.body.status || 'Active',
      creditLimit: Number(req.body.creditLimit) || 0,
      balance: Number(req.body.balance) || 0,
      joinDate: req.body.joinDate || new Date().toISOString().split('T')[0]
    };
    const created = insertRecord('dealers', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/dealers/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('dealers', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Dealer not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/dealers/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('dealers', id);
    res.json({ success: deleted });
  });

  /* =========================
     PRODUCTS CRUD
  ========================= */
  app.get('/api/products', auth, (req: Request, res: Response) => {
    res.json(getTable('products'));
  });

  app.post('/api/products', auth, (req: Request, res: Response) => {
    const payload = {
      name: req.body.name || 'Unnamed Product',
      sku: req.body.sku || '',
      category: req.body.category || 'Pump',
      price: Number(req.body.price) || 0,
      cost: Number(req.body.cost) || 0,
      stock: Number(req.body.stock) || 0,
      minStock: Number(req.body.minStock) || 0,
      unit: req.body.unit || 'Pcs',
      hsnCode: req.body.hsnCode || '',
      description: req.body.description || '',
      hp: req.body.hp || '',
      stage: req.body.stage || ''
    };
    const created = insertRecord('products', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/products/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('products', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/products/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('products', id);
    res.json({ success: deleted });
  });

  /* =========================
     QUOTATIONS CRUD
  ========================= */
  app.get('/api/quotations', auth, (req: Request, res: Response) => {
    res.json(getTable('quotations'));
  });

  app.post('/api/quotations', auth, (req: Request, res: Response) => {
    const payload = {
      quote_no: req.body.quote_no || req.body.qno || `QT-${1000 + getTable('quotations').length + 1}`,
      qno: req.body.qno || req.body.quote_no || `QT-${1000 + getTable('quotations').length + 1}`,
      customer: req.body.customer || '',
      dealer: req.body.dealer || '',
      dealer_id: Number(req.body.dealer_id) || 1,
      product: req.body.product || '',
      qty: Number(req.body.qty) || 1,
      rate: Number(req.body.rate) || 0,
      discount: Number(req.body.discount) || 0,
      tax: Number(req.body.tax) || 18,
      amount: Number(req.body.amount) || Number(req.body.total) || 0,
      total: Number(req.body.total) || Number(req.body.amount) || 0,
      status: req.body.status || 'Pending',
      date: req.body.date || new Date().toISOString().split('T')[0],
      validTill: req.body.validTill || '',
      terms: req.body.terms || '',
      notes: req.body.notes || ''
    };
    const created = insertRecord('quotations', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/quotations/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('quotations', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Quotation not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/quotations/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('quotations', id);
    res.json({ success: deleted });
  });

  /* =========================
     ORDERS CRUD
  ========================= */
  app.get('/api/orders', auth, (req: Request, res: Response) => {
    res.json(getTable('orders'));
  });

  app.post('/api/orders', auth, (req: Request, res: Response) => {
    const payload = {
      ono: req.body.ono || `ORD-${1000 + getTable('orders').length + 1}`,
      dealer: req.body.dealer || '',
      dealer_id: Number(req.body.dealer_id) || Number(req.body.dealer_id) || 1,
      customer: req.body.customer || '',
      product: req.body.product || '',
      qty: Number(req.body.qty) || 0,
      amount: Number(req.body.amount) || 0,
      status: req.body.status || 'Pending',
      orderDate: req.body.orderDate || new Date().toISOString().split('T')[0],
      deliveryDate: req.body.deliveryDate || '',
      priority: req.body.priority || 'Medium',
      notes: req.body.notes || ''
    };
    const created = insertRecord('orders', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/orders/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('orders', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/orders/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('orders', id);
    res.json({ success: deleted });
  });

  /* =========================
     PAYMENTS CRUD
  ========================= */
  app.get('/api/payments', auth, (req: Request, res: Response) => {
    res.json(getTable('payments'));
  });

  app.post('/api/payments', auth, (req: Request, res: Response) => {
    const payload = {
      pno: req.body.pno || req.body.payment_no || `PAY-${1000 + getTable('payments').length + 1}`,
      payment_no: req.body.payment_no || req.body.pno || `PAY-${1000 + getTable('payments').length + 1}`,
      dealer: req.body.dealer || '',
      dealer_id: Number(req.body.dealer_id) || 1,
      orderId: req.body.orderId || '',
      amount: Number(req.body.amount) || 0,
      mode: req.body.mode || 'NEFT',
      ref: req.body.ref || '',
      status: req.body.status || 'Pending',
      date: req.body.date || new Date().toISOString().split('T')[0],
      due_date: req.body.due_date || req.body.due_date || '',
      notes: req.body.notes || ''
    };
    const created = insertRecord('payments', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/payments/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('payments', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/payments/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('payments', id);
    res.json({ success: deleted });
  });

  /* =========================
     DISPATCH CRUD
  ========================= */
  app.get('/api/dispatch', auth, (req: Request, res: Response) => {
    res.json(getTable('dispatch'));
  });

  app.post('/api/dispatch', auth, (req: Request, res: Response) => {
    const payload = {
      dno: req.body.dno || `DSP-${1000 + getTable('dispatch').length + 1}`,
      orderId: req.body.orderId || '',
      order_id: req.body.order_id || 1,
      dealer: req.body.dealer || '',
      product: req.body.product || '',
      qty: Number(req.body.qty) || 0,
      vehicle: req.body.vehicle || '',
      driver: req.body.driver || '',
      phone: req.body.phone || '',
      dispatchDate: req.body.dispatchDate || new Date().toISOString().split('T')[0],
      dispatch_date: req.body.dispatch_date || new Date().toISOString().split('T')[0],
      etaDate: req.body.etaDate || '',
      status: req.body.status || 'In Transit',
      notes: req.body.notes || '',
      transport_name: req.body.transport_name || '',
      lr_no: req.body.lr_no || ''
    };
    const created = insertRecord('dispatch', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/dispatch/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('dispatch', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Dispatch record not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/dispatch/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('dispatch', id);
    res.json({ success: deleted });
  });

  /* =========================
     EXPENSES CRUD
  ========================= */
  app.get('/api/expenses', auth, (req: Request, res: Response) => {
    res.json(getTable('expenses'));
  });

  app.post('/api/expenses', auth, (req: Request, res: Response) => {
    const payload = {
      category: req.body.category || 'Other',
      description: req.body.description || req.body.remarks || '',
      title: req.body.title || req.body.category || 'Expense',
      amount: Number(req.body.amount) || 0,
      date: req.body.date || new Date().toISOString().split('T')[0],
      expense_date: req.body.expense_date || new Date().toISOString().split('T')[0],
      payMode: req.body.payMode || 'Cash',
      ref: req.body.ref || '',
      status: req.body.status || 'Paid',
      remarks: req.body.remarks || ''
    };
    const created = insertRecord('expenses', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/expenses/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('expenses', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/expenses/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('expenses', id);
    res.json({ success: deleted });
  });

  /* =========================
     TASKS CRUD
  ========================= */
  app.get('/api/tasks', auth, (req: Request, res: Response) => {
    res.json(getTable('tasks'));
  });

  app.post('/api/tasks', auth, (req: Request, res: Response) => {
    const payload = {
      title: req.body.title || 'New Task',
      desc: req.body.desc || '',
      dueDate: req.body.dueDate || req.body.due_date || '',
      due_date: req.body.due_date || req.body.dueDate || '',
      assignee: req.body.assignee || req.body.assigned_to || 'Admin',
      assigned_to: req.body.assigned_to || req.body.assignee || 'Admin',
      priority: req.body.priority || 'Medium',
      status: req.body.status || 'Open',
      relatedTo: req.body.relatedTo || '',
      relatedId: Number(req.body.relatedId) || 0
    };
    const created = insertRecord('tasks', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/tasks/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('tasks', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/tasks/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('tasks', id);
    res.json({ success: deleted });
  });

  /* =========================
     NOTES CRUD
  ========================= */
  app.get('/api/notes', auth, (req: Request, res: Response) => {
    res.json(getTable('notes'));
  });

  app.post('/api/notes', auth, (req: Request, res: Response) => {
    const payload = {
      title: req.body.title || 'Untitled Note',
      content: req.body.content || req.body.description || '',
      description: req.body.description || req.body.content || '',
      date: req.body.date || new Date().toISOString().split('T')[0],
      tag: req.body.tag || 'General'
    };
    const created = insertRecord('notes', payload);
    res.json({ success: true, record: created });
  });

  app.put('/api/notes/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = updateRecord('notes', id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, record: updated });
  });

  app.delete('/api/notes/:id', auth, (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const deleted = deleteRecord('notes', id);
    res.json({ success: deleted });
  });

  /* =========================
     PRODUCTION FLOW & ROLES
  ========================= */
  app.get('/api/production', auth, (req: Request, res: Response) => {
    res.json(getTable('production'));
  });

  app.post(
    '/api/production',
    auth,
    allowRoles('admin', 'production'),
    (req: Request, res: Response) => {
      const payload = {
        order_id: Number(req.body.order_id) || 1,
        product_id: Number(req.body.product_id) || 1,
        qty: Number(req.body.qty) || 0,
        start_date: req.body.start_date || '',
        end_date: req.body.end_date || '',
        status: req.body.status || 'Planned'
      };
      const created = insertRecord('production', payload);
      res.json({ success: true, record: created });
    }
  );

  /* =========================
     STOCK IN / OUT MANAGEMENT
  ========================= */
  app.get('/api/stock-movement', auth, (req: Request, res: Response) => {
    res.json(getTable('stock_movements'));
  });

  app.post('/api/stock-in', auth, (req: Request, res: Response) => {
    const { product_id, qty, remarks } = req.body;
    const productId = Number(product_id);
    const quantity = Number(qty);

    if (!productId || isNaN(quantity)) {
      return res.status(400).json({ success: false, message: 'Invalid Product or Quantity' });
    }

    insertRecord('stock_movements', {
      product_id: productId,
      qty: quantity,
      movement_type: 'IN',
      remarks: remarks || 'Stock Entry',
      date: new Date().toISOString().split('T')[0]
    });

    // Update Product Stock
    const products = getTable('products');
    const prod = products.find((p: any) => p.id === productId);
    if (prod) {
      updateRecord('products', productId, { stock: (prod.stock || 0) + quantity });
    }

    res.json({ success: true });
  });

  app.post('/api/stock-out', auth, (req: Request, res: Response) => {
    const { product_id, qty, remarks } = req.body;
    const productId = Number(product_id);
    const quantity = Number(qty);

    if (!productId || isNaN(quantity)) {
      return res.status(400).json({ success: false, message: 'Invalid Product or Quantity' });
    }

    insertRecord('stock_movements', {
      product_id: productId,
      qty: quantity,
      movement_type: 'OUT',
      remarks: remarks || 'Stock Exit',
      date: new Date().toISOString().split('T')[0]
    });

    // Update Product Stock
    const products = getTable('products');
    const prod = products.find((p: any) => p.id === productId);
    if (prod) {
      updateRecord('products', productId, { stock: Math.max(0, (prod.stock || 0) - quantity) });
    }

    res.json({ success: true });
  });

  /* =========================
     ADVANCED INTEGRATED REPORTS
  ========================= */
  app.get('/api/reports/summary', auth, (req: Request, res: Response) => {
    const db = readDB();
    const leads = db.leads.length;
    const dealers = db.dealers.length;
    const orders = db.orders.length;
    const payments = db.payments
      .filter((p: any) => p.status === 'Received')
      .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
    const expenses = db.expenses
      .filter((e: any) => e.status === 'Paid')
      .reduce((sum: number, e: any) => sum + (e.amount || 0), 0);

    res.json({
      leads,
      dealers,
      orders,
      payments,
      expenses
    });
  });

  app.get('/api/reports/low-stock', auth, (req: Request, res: Response) => {
    const products = getTable('products');
    const lowStock = products.filter((p: any) => (p.stock || 0) <= (p.minStock || 0));
    res.json(lowStock);
  });

  app.get('/api/reports/pending-payments', auth, (req: Request, res: Response) => {
    const payments = getTable('payments');
    const pending = payments.filter((p: any) => p.status === 'Pending' || p.status === 'Overdue');
    res.json(pending);
  });

  /* =========================
     HEALTH CHECK ENDPOINT
  ========================= */
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      success: true,
      app: 'PumpCRM',
      status: 'Running'
    });
  });

  /* =========================
     FRONTEND VITE / SERVE SETUP
  ========================= */
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=====================================`);
    console.log(`PumpCRM server running at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`=====================================`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
