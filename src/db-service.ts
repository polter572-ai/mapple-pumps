import fs from 'fs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'db.json');

// Interface definition for flexible DB
export interface DBData {
  users: any[];
  leads: any[];
  dealers: any[];
  products: any[];
  quotations: any[];
  orders: any[];
  payments: any[];
  dispatch: any[];
  expenses: any[];
  tasks: any[];
  notes: any[];
  production: any[];
  stock_movements: any[];
  production_batches?: any[];
  raw_materials?: any[];
  raw_material_logs?: any[];
  settings?: {
    companyName: string;
    gstNo: string;
    address: string;
    contactEmail: string;
  };
}

export function readDB(): DBData {
  const defaultSettings = {
    companyName: 'Mapple Pumps Pvt Ltd',
    gstNo: '07AABCP8491M1Z2',
    address: 'Nai Sarak, Delhi, 110006, India',
    contactEmail: 'polter572@gmail.com'
  };

  const defaultRawMaterials = [
    { "id": 1, "name": "Copper Winding Wire (Super Enamelled)", "stock": 1250, "unit": "Kg", "minStock": 300 },
    { "id": 2, "name": "Motor Bodies (Cast Iron/Stainless Steel)", "stock": 180, "unit": "Pcs", "minStock": 45 },
    { "id": 3, "name": "SS Pump Shafts (Heavy Duty)", "stock": 210, "unit": "Pcs", "minStock": 50 },
    { "id": 4, "name": "Bronze Impellers & Diffusers", "stock": 450, "unit": "Pcs", "minStock": 100 },
    { "id": 5, "name": "Ball Bearings Set (Double Shielded)", "stock": 320, "unit": "Sets", "minStock": 80 },
    { "id": 6, "name": "3-Core Submersible Flat Copper Cable", "stock": 2500, "unit": "Meters", "minStock": 500 },
    { "id": 7, "name": "Heavy Duty Electrical Capacitors (Capacitor Boxes)", "stock": 400, "unit": "Pcs", "minStock": 100 },
    { "id": 8, "name": "Noryl Impeller Stages & Chambers", "stock": 580, "unit": "Pcs", "minStock": 150 }
  ];

  const defaultRawMaterialLogs = [
    { "id": 1, "material_id": 1, "qty": 500, "in_out": "IN", "date": "2026-05-15", "remarks": "Received from Superior Copper Corp" },
    { "id": 2, "material_id": 1, "qty": 45, "in_out": "OUT", "date": "2026-05-20", "remarks": "Issued for PB-1001 sub-assembly coiling" },
    { "id": 3, "material_id": 6, "qty": 1000, "in_out": "IN", "date": "2026-05-22", "remarks": "Bulk receipt from Finolex Warehouse" },
    { "id": 4, "material_id": 2, "qty": 30, "in_out": "OUT", "date": "2026-05-25", "remarks": "Motor housings assembled in workshop B" }
  ];

  const defaultProductionBatches = [
    { "id": 1, "batch_no": "PB-1001", "product_id": 1, "product_name": "Polter Amaze 1HP Pump", "qty_target": 30, "qty_completed": 18, "status": "Coiling", "start_date": "2026-06-01", "operator_name": "Ramesh Kumar", "notes": "Winding phase in progress" },
    { "id": 2, "batch_no": "PB-1002", "product_id": 2, "product_name": "Polter A Star Openwell 3HP", "qty_target": 15, "qty_completed": 15, "status": "Completed", "start_date": "2026-05-28", "completed_date": "2026-06-03", "operator_name": "Sohan Singh", "notes": "Quality check passed, transferred to warehouse stock" },
    { "id": 3, "batch_no": "PB-1003", "product_id": 4, "product_name": "Polter Inspire 1HP Pump", "qty_target": 50, "qty_completed": 45, "status": "Testing", "start_date": "2026-06-02", "operator_name": "Geeta Patel", "notes": "Awaiting final flow rate validation" },
    { "id": 4, "batch_no": "PB-1004", "product_id": 5, "product_name": "Polter Jupiter 1.5HP Pump", "qty_target": 25, "qty_completed": 0, "status": "Assembly", "start_date": "2026-06-04", "operator_name": "Arjun Meena", "notes": "Housings are being prepared" }
  ];

  try {
    if (!fs.existsSync(dbPath)) {
      // Fallback if db.json is missing
      return {
        users: [],
        leads: [],
        dealers: [],
        products: [],
        quotations: [],
        orders: [],
        payments: [],
        dispatch: [],
        expenses: [],
        tasks: [],
        notes: [],
        production: [],
        stock_movements: [],
        production_batches: defaultProductionBatches,
        raw_materials: defaultRawMaterials,
        raw_material_logs: defaultRawMaterialLogs,
        settings: defaultSettings
      };
    }
    const data = fs.readFileSync(dbPath, 'utf-8');
    const db = JSON.parse(data);
    if (!db.settings) {
      db.settings = defaultSettings;
    }
    if (!db.production_batches) {
      db.production_batches = defaultProductionBatches;
    }
    if (!db.raw_materials) {
      db.raw_materials = defaultRawMaterials;
    }
    if (!db.raw_material_logs) {
      db.raw_material_logs = defaultRawMaterialLogs;
    }
    return db;
  } catch (err) {
    console.error('Error reading db.json, returning empty', err);
    return {
      users: [],
      leads: [],
      dealers: [],
      products: [],
      quotations: [],
      orders: [],
      payments: [],
      dispatch: [],
      expenses: [],
      tasks: [],
      notes: [],
      production: [],
      stock_movements: [],
      production_batches: defaultProductionBatches,
      raw_materials: defaultRawMaterials,
      raw_material_logs: defaultRawMaterialLogs,
      settings: defaultSettings
    };
  }
}

export function writeDB(data: DBData): void {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to db.json', err);
  }
}

export function getTable(name: Exclude<keyof DBData, 'settings'>): any[] {
  const db = readDB();
  return (db[name] as any[]) || [];
}

export function insertRecord(tableName: Exclude<keyof DBData, 'settings'>, record: any): any {
  const db = readDB();
  if (!db[tableName]) {
    (db as any)[tableName] = [];
  }
  const table = db[tableName] as any[];
  const maxId = table.length ? Math.max(...table.map((r: any) => typeof r.id === 'number' ? r.id : 0)) : 0;
  const newRecord = { ...record, id: maxId + 1 };
  table.push(newRecord);
  writeDB(db);
  return newRecord;
}

export function updateRecord(tableName: Exclude<keyof DBData, 'settings'>, id: number, record: any): any {
  const db = readDB();
  if (!db[tableName]) return null;
  const table = db[tableName] as any[];
  const idx = table.findIndex((r: any) => r.id === id);
  if (idx === -1) return null;
  
  // Merge record
  const updated = { ...table[idx], ...record, id }; // lock ID
  table[idx] = updated;
  writeDB(db);
  return updated;
}

export function deleteRecord(tableName: Exclude<keyof DBData, 'settings'>, id: number): boolean {
  const db = readDB();
  if (!db[tableName]) return false;
  const table = db[tableName] as any[];
  const beforeLength = table.length;
  (db as any)[tableName] = table.filter((r: any) => r.id !== id);
  writeDB(db);
  return (db[tableName] as any[]).length < beforeLength;
}
