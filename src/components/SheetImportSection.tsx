import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { 
  FileSpreadsheet, 
  HelpCircle, 
  ArrowRight, 
  Check, 
  Database, 
  ChevronRight, 
  RefreshCw, 
  AlertCircle, 
  Play, 
  FileCheck2, 
  UserPlus, 
  ListTodo, 
  TrendingUp, 
  Boxes, 
  HeartHandshake, 
  ArrowLeft, 
  Trash2,
  Table,
  UploadCloud,
  CheckCircle,
  HelpCircle as HelpIcon,
  Sparkles
} from 'lucide-react';

interface SheetImportSectionProps {
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

interface TargetTableMeta {
  id: string;
  label: string;
  desc: string;
  icon: any;
  fields: {
    key: string;
    label: string;
    required: boolean;
    type: 'string' | 'number' | 'date' | 'enum';
    enumOptions?: string[];
    sample: string;
    aliases: string[];
  }[];
}

const TARGET_TABLES: TargetTableMeta[] = [
  {
    id: 'leads',
    label: 'Lead Management',
    desc: 'New inquiries, prospective buyers, and sales opportunities',
    icon: UserPlus,
    fields: [
      { key: 'name', label: 'Lead Name / Prospect', required: true, type: 'string', sample: 'Suhan Agencies', aliases: ['name', 'lead', 'prospect', 'firm', 'client', 'customer'] },
      { key: 'phone', label: 'Mobile Number', required: false, type: 'string', sample: '+91 98765 43210', aliases: ['phone', 'mobile', 'contact', 'telephone', 'number'] },
      { key: 'email', label: 'Email Address', required: false, type: 'string', sample: 'sales@suhan.com', aliases: ['email', 'mail', 'emailaddress'] },
      { key: 'city', label: 'City Location', required: false, type: 'string', sample: 'Ahmedabad', aliases: ['city', 'location', 'town', 'district'] },
      { key: 'pumpInterest', label: 'Pump Interest', required: false, type: 'string', sample: 'Mapple Amaze 1HP', aliases: ['pumpInterest', 'interest', 'pump', 'model', 'product'] },
      { key: 'source', label: 'Source', required: false, type: 'string', sample: 'Indiamart', aliases: ['source', 'how_found', 'channel'] },
      { key: 'notes', label: 'Interaction Notes', required: false, type: 'string', sample: 'Needs single phase, looking for discount', aliases: ['notes', 'remarks', 'comment', 'description'] },
      { key: 'status', label: 'Status', required: false, type: 'enum', enumOptions: ['New', 'Contacted', 'Quoted', 'Converted', 'Lost'], sample: 'New', aliases: ['status', 'stage', 'state'] }
    ]
  },
  {
    id: 'dealers',
    label: 'Dealers / Partners Pool',
    desc: 'Authorized pump distributors, retail owners & state dealers',
    icon: HeartHandshake,
    fields: [
      { key: 'name', label: 'Dealer Representative Name', required: true, type: 'string', sample: 'Garg Pump House', aliases: ['name', 'dealer', 'distributor', 'shop', 'firm'] },
      { key: 'contactPerson', label: 'Manager / Contact Person', required: false, type: 'string', sample: 'Dinesh Garg', aliases: ['contactPerson', 'contact', 'representative', 'manager', 'person'] },
      { key: 'phone', label: 'Mobile Number', required: false, type: 'string', sample: '9988776655', aliases: ['phone', 'mobile', 'contact_number'] },
      { key: 'email', label: 'Email Address', required: false, type: 'string', sample: 'gargpumps@gmail.com', aliases: ['email', 'mail'] },
      { key: 'city', label: 'City Location', required: false, type: 'string', sample: 'Delhi', aliases: ['city', 'location'] },
      { key: 'state', label: 'State Region', required: false, type: 'string', sample: 'NCR', aliases: ['state', 'region', 'area'] },
      { key: 'gstNo', label: 'GSTIN Number', required: false, type: 'string', sample: '07AABCP8491M1Z2', aliases: ['gstNo', 'gstin', 'gst', 'tax_id'] },
      { key: 'rating', label: 'Dealer Rating (1-5)', required: false, type: 'number', sample: '5', aliases: ['rating', 'stars', 'grade'] },
      { key: 'outstandingDebt', label: 'Outstanding Balance (Debt)', required: false, type: 'number', sample: '45000', aliases: ['outstandingDebt', 'outstanding', 'debt', 'dues', 'balance'] }
    ]
  },
  {
    id: 'products',
    label: 'Warehouse Stocks (Pumps)',
    desc: 'Finished pumps list with prices, motor horsepower and phase specifications',
    icon: FileSpreadsheet,
    fields: [
      { key: 'name', label: 'Pump Model Name', required: true, type: 'string', sample: 'Mapple Amaze Submersible', aliases: ['name', 'model', 'pump', 'product_name'] },
      { key: 'hp', label: 'Motor HP Specification', required: false, type: 'string', sample: '2 HP', aliases: ['hp', 'horsepower', 'power', 'capacity'] },
      { key: 'sku', label: 'Pump SKU/Code', required: false, type: 'string', sample: 'PL-AMZ-200', aliases: ['sku', 'code', 'serial', 'part_number'] },
      { key: 'price', label: 'Dealer Price (Rupees)', required: false, type: 'number', sample: '14500', aliases: ['price', 'cost', 'dealer_price', 'rate', 'amount'] },
      { key: 'stock', label: 'Available Store Qty', required: false, type: 'number', sample: '75', aliases: ['stock', 'qty', 'quantity', 'count', 'pieces'] },
      { key: 'phase', label: 'Power Phase', required: false, type: 'enum', enumOptions: ['Single', 'Three'], sample: 'Single', aliases: ['phase', 'wiring', 'power_type'] },
      { key: 'category', label: 'Pump Category', required: false, type: 'string', sample: 'Openwell', aliases: ['category', 'type', 'sub-type'] }
    ]
  },
  {
    id: 'raw_materials',
    label: 'Raw Stock Warehouse',
    desc: 'Copper wires, Stainless Steel shafts, Bronze impellers and bearings spec list',
    icon: Boxes,
    fields: [
      { key: 'name', label: 'Raw Material Name', required: true, type: 'string', sample: 'Copper Winding Wire 1.2mm', aliases: ['name', 'material', 'item', 'raw_item'] },
      { key: 'stock', label: 'Available Stock', required: false, type: 'number', sample: '1250', aliases: ['stock', 'qty', 'quantity', 'balance'] },
      { key: 'unit', label: 'Measurement Unit', required: true, type: 'string', sample: 'Kg', aliases: ['unit', 'measure', 'uom', 'pack'] },
      { key: 'minStock', label: 'Reorder Warning Level', required: false, type: 'number', sample: '300', aliases: ['minStock', 'min', 'alert_level', 'threshold', 'minimum'] }
    ]
  },
  {
    id: 'expenses',
    label: 'Factory Expenses Ledger',
    desc: 'Raw purchase vouchers, workshop staff pay and utilities outlays',
    icon: TrendingUp,
    fields: [
      { key: 'title', label: 'Expense Narrative/Title', required: true, type: 'string', sample: 'Paid copper freight charges', aliases: ['title', 'expense', 'description', 'particulars', 'narrative'] },
      { key: 'amount', label: 'Amount Spent (Rupees)', required: true, type: 'number', sample: '6500', aliases: ['amount', 'price', 'cost', 'rupees'] },
      { key: 'category', label: 'Expense Category Ledger', required: false, type: 'string', sample: 'Freight', aliases: ['category', 'ledger', 'type', 'head'] },
      { key: 'payment_mode', label: 'Payment Method', required: false, type: 'enum', enumOptions: ['Cash', 'Bank Transfer', 'UPI', 'Cheque'], sample: 'UPI', aliases: ['payment_mode', 'mode', 'method', 'paid_via'] },
      { key: 'date', label: 'Voucher Date (YYYY-MM-DD)', required: false, type: 'date', sample: '2026-06-01', aliases: ['date', 'voucher_date', 'day'] },
      { key: 'remarks', label: 'Internal Audit Memo', required: false, type: 'string', sample: 'Voucher #408', aliases: ['remarks', 'memo', 'notes'] }
    ]
  },
  {
    id: 'tasks',
    label: 'Factory Tasks / Assembly checklist',
    desc: 'Machine shop targets, winding directives, & checklist logs',
    icon: ListTodo,
    fields: [
      { key: 'title', label: 'Task Objective', required: true, type: 'string', sample: 'Complete 30 coiling coils for PB-1002', aliases: ['title', 'objective', 'task', 'todo', 'name'] },
      { key: 'dueDate', label: 'Deadline Date (YYYY-MM-DD)', required: false, type: 'date', sample: '2026-06-10', aliases: ['dueDate', 'due', 'deadline', 'date'] },
      { key: 'prio', label: 'Priority Standard', required: false, type: 'enum', enumOptions: ['High', 'Medium', 'Low'], sample: 'Medium', aliases: ['prio', 'priority', 'importance'] },
      { key: 'assignedTo', label: 'Assigned Operator', required: false, type: 'string', sample: 'Ramesh Kumar', aliases: ['assignedTo', 'operator', 'assignee', 'owner'] },
      { key: 'notes', label: 'Assembly Instructions', required: false, type: 'string', sample: 'Needs high tension wrapping', aliases: ['notes', 'details', 'instructions'] }
    ]
  }
];

export default function SheetImportSection({ onRefresh, onShowToast }: SheetImportSectionProps) {
  const [sheetUrl, setSheetUrl] = useState('');
  const [targetTableId, setTargetTableId] = useState('leads');
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  // Parsed spreadsheet meta state
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [fetchingRows, setFetchingRows] = useState(false);
  const [detectedColumns, setDetectedColumns] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<any[]>([]);

  // Column Mappings configuration: { [dbFieldKey]: excelColumnName }
  const [mappings, setMappings] = useState<{ [key: string]: string }>({});

  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ count: number; msg: string } | null>(null);

  // Dynamic targeting
  const currentTargetMeta = TARGET_TABLES.find(t => t.id === targetTableId) || TARGET_TABLES[0];

  // Auto-Mapping engine when columns are fetched
  useEffect(() => {
    if (detectedColumns.length > 0 && currentTargetMeta) {
      const initialMappings: { [key: string]: string } = {};
      
      currentTargetMeta.fields.forEach(field => {
        // Try to find a matched column among aliases
        const match = detectedColumns.find(col => {
          const cleanCol = col.toLowerCase().replace(/[\s\-_]/g, '');
          return field.aliases.some(alias => {
            const cleanAlias = alias.toLowerCase().replace(/[\s\-_]/g, '');
            return cleanCol === cleanAlias || cleanCol.includes(cleanAlias) || cleanAlias.includes(cleanCol);
          });
        });

        if (match) {
          initialMappings[field.key] = match;
        } else {
          // Fallback if there's direct index match
          initialMappings[field.key] = '';
        }
      });

      setMappings(initialMappings);
    }
  }, [detectedColumns, targetTableId]);

  // Extract Google Sheets ID of parsed URL
  const extractSpreadsheetId = (url: string): string | null => {
    // Standard matches: /spreadsheets/d/([a-zA-Z0-9-_]+)
    const matches = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return matches ? matches[1] : null;
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractSpreadsheetId(sheetUrl);
    if (!id) {
      onShowToast('Invalid Google Sheet URL format. Make sure it contains /spreadsheets/d/YOUR_SHEET_ID', 'err');
      return;
    }

    setSpreadsheetId(id);
    setFetchingRows(true);
    setImportResult(null);

    try {
      // Fetch table records via public sheet query (frictionless, no OAuth needed if spreadsheet is marked viewable)
      // We query the visualization JSON api
      const response = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:json`);
      if (!response.ok) {
        throw new Error('Google returned a fetch validation error. Verify your spreadsheet sharing parameters match "Anyone with the link can view"');
      }

      const text = await response.text();
      const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);/);
      if (!match) {
        throw new Error('Undeliverable structure. Ensure spreadsheet exists and sharing coordinates is set to anyone can view.');
      }

      const parsedObj = JSON.parse(match[1]);
      if (parsedObj.status === 'error') {
        throw new Error(parsedObj.errors?.[0]?.detailed_message || 'Access Denied: Set spreadsheet to viewable by link sharing.');
      }

      const tableData = parsedObj.table;
      if (!tableData || !tableData.cols || !tableData.rows) {
        throw new Error('Spreadsheet has empty columns or rows. Ensure data is organized with headers in row #1.');
      }

      // Columns extraction
      const cols = tableData.cols.map((c: any, index: number) => c.label ? c.label.trim() : `Column_${index + 1}`);
      setDetectedColumns(cols);

      // Rows extraction
      const rows = tableData.rows.map((r: any) => {
        const rowObj: any = {};
        if (r && r.c) {
          r.c.forEach((cell: any, index: number) => {
            const headName = cols[index];
            if (headName) {
              rowObj[headName] = cell && cell.v !== null && cell.v !== undefined ? cell.v : '';
            }
          });
        }
        return rowObj;
      });

      setRawRows(rows);
      setActiveStep(2);
      onShowToast('Google Sheet processed. Ready for catalog mapping!', 'ok');
    } catch (err: any) {
      onShowToast(err.message || 'Error parsing Google Sheet metadata', 'err');
    } finally {
      setFetchingRows(false);
    }
  };

  // Compile final array records mapped according to dropdowns
  const getMappedRecords = (): any[] => {
    return rawRows.map(row => {
      const mappedRecord: any = {};
      currentTargetMeta.fields.forEach(field => {
        const sourceColName = mappings[field.key];
        let originalVal = row[sourceColName];
        
        // Data casting & default parameters fallback
        if (field.type === 'number') {
          // Strip currency and symbols
          if (typeof originalVal === 'string') {
            originalVal = originalVal.replace(/[^0-9.\-]/g, '');
          }
          const parsedNum = Number(originalVal);
          mappedRecord[field.key] = isNaN(parsedNum) ? 0 : parsedNum;
        } else if (field.type === 'date') {
          // Extract matching format if date serialized by Excel
          if (typeof originalVal === 'string') {
            mappedRecord[field.key] = originalVal.trim().slice(0, 10);
          } else {
            mappedRecord[field.key] = new Date().toISOString().split('T')[0];
          }
        } else {
          mappedRecord[field.key] = originalVal !== undefined && originalVal !== null ? String(originalVal).trim() : '';
        }
      });
      return mappedRecord;
    });
  };

  const handleBackToStep1 = () => {
    setActiveStep(1);
    setDetectedColumns([]);
    setRawRows([]);
  };

  const handleTriggerImport = async () => {
    // Check if required fields are mapped
    const missingKeys = currentTargetMeta.fields
      .filter(f => f.required && !mappings[f.key])
      .map(f => f.label);

    if (missingKeys.length > 0) {
      onShowToast(`Required field(s) mapping missing: ${missingKeys.join(', ')}`, 'err');
      return;
    }

    const compiledList = getMappedRecords();
    if (compiledList.length === 0) {
      onShowToast('No data rows found to import from the spreadsheet.', 'err');
      return;
    }

    setImporting(true);
    try {
      const response = await api.bulkImport(targetTableId, compiledList);
      if (response && response.success) {
        setImportResult({
          count: response.count,
          msg: response.message || `Successfully synced ${response.count} rows to ${currentTargetMeta.label} pool.`
        });
        setActiveStep(3);
        onShowToast('Synced live warehouse ledger database!', 'ok');
        onRefresh();
      } else {
        onShowToast(response.message || 'Import execution failed', 'err');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred communicating database write operations', 'err');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Header Block with Info */}
      <div className="bg-crm-bg-card p-4 sm:p-6 border border-crm-border rounded-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5">
              <FileSpreadsheet className="w-5 h-5 text-blue-400" />
              <h2 className="text-sm font-black text-white uppercase tracking-wider font-mono">
                Google Sheets Bulk Data Importer
              </h2>
            </div>
            <p className="text-[10px] text-crm-text-muted mt-0.5 uppercase tracking-wider">
              Paste a Google Sheet URL, map your headers, and import raw listings directly into your live CRM tables. No code required.
            </p>
          </div>
        </div>
      </div>

      {/* STAGE TRACKER */}
      <div className="flex items-center justify-between bg-crm-bg-deep border border-crm-border rounded-xl p-3 px-6 text-xs max-w-4xl">
        <div className="flex items-center gap-2">
          <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
            activeStep >= 1 ? 'bg-blue-600 text-white' : 'bg-crm-bg-card text-crm-text-muted'
          }`}>1</span>
          <span className={`font-extrabold uppercase font-mono ${activeStep >= 1 ? 'text-white' : 'text-crm-text-muted'}`}>Paste sheet Link</span>
        </div>
        <ChevronRight className="w-4 h-4 text-crm-text-muted shrink-0" />

        <div className="flex items-center gap-2">
          <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
            activeStep >= 2 ? 'bg-blue-600 text-white' : 'bg-crm-bg-card text-crm-text-muted'
          }`}>2</span>
          <span className={`font-extrabold uppercase font-mono ${activeStep >= 2 ? 'text-white' : 'text-crm-text-muted'}`}>Map Columns & Preview</span>
        </div>
        <ChevronRight className="w-4 h-4 text-crm-text-muted shrink-0" />

        <div className="flex items-center gap-2">
          <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono ${
            activeStep === 3 ? 'bg-green-600 text-white' : 'bg-crm-bg-card text-crm-text-muted'
          }`}>3</span>
          <span className={`font-extrabold uppercase font-mono ${activeStep === 3 ? 'text-white' : 'text-crm-text-muted'}`}>Success Voucher</span>
        </div>
      </div>

      {/* STEP 1: INPUT GOOGLE SHEET URL */}
      {activeStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="lg:col-span-8 bg-crm-bg-card border border-crm-border rounded-xl p-6 space-y-4 shadow-lg">
            <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 font-mono flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4 text-blue-400" /> Specify Sheet Link Details
            </h3>

            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono tracking-wider">
                  Google Sheet URL / Link
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0.../edit"
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  className="w-full bg-crm-bg-deep border border-crm-border rounded-lg p-3 text-xs text-white placeholder-crm-text-muted select-all outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="bg-blue-600/10 border border-blue-500/20 rounded-lg p-3 space-y-1.5 text-[10px] text-blue-300 font-medium">
                <p className="font-extrabold uppercase tracking-wide flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" /> HOW TO ENABLE SHARING ON YOUR SHEET:
                </p>
                <ol className="list-decimal list-inside space-y-0.5 uppercase tracking-wide text-[9px] font-mono leading-relaxed">
                  <li>Open your Google Sheet web interface</li>
                  <li>Click the big blue <span className="text-white bg-blue-600 px-1 py-0.5 rounded text-[8px] font-sans font-bold">Share</span> button at the top-right</li>
                  <li>Under General Access, change "Restricted" to <strong className="text-white">"Anyone with the link can view"</strong></li>
                  <li>Copy spreadsheet URL link and paste it into the field above!</li>
                </ol>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={fetchingRows}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-crm-bg-deep text-white font-black uppercase tracking-wider py-2.5 px-6 rounded-lg text-xs font-mono transition-all flex items-center gap-2"
                >
                  {fetchingRows ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-blue-300" /> Reading Google Sheet...
                    </>
                  ) : (
                    <>
                      Load Sheet Catalog <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-4 bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 font-mono">
              📋 Features & Modules Mappers
            </h3>
            
            <p className="text-[11px] text-crm-text-muted italic leading-relaxed font-medium">
              We support migrating raw Excel lists into any of the following catalogs securely. Click load to view formatting:
            </p>

            <ul className="space-y-2 text-[10px] font-mono font-black uppercase text-crm-text-muted">
              {TARGET_TABLES.map((t) => {
                const IconComponent = t.icon;
                return (
                  <li key={t.id} className="bg-crm-bg-deep/40 border border-crm-border/60 rounded-lg p-2.5 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded bg-crm-bg-deep/90 flex items-center justify-center text-blue-400 border border-crm-border">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white block font-sans text-xs lowercase first-letter:uppercase">{t.label}</span>
                      <span className="text-[8px] tracking-tight">{t.desc.slice(0, 48)}...</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* STEP 2: MAP COLUMNS AND PREVIEW TABLE */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-crm-border-light pb-4 mb-5 gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBackToStep1}
                  className="bg-crm-bg-deep border border-crm-border-light hover:bg-crm-bg-item/40 text-crm-text-muted hover:text-white p-1.5 rounded-lg transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                    Identify Target & Map spreadsheet headers
                  </h3>
                  <span className="text-[10px] text-crm-text-muted font-mono uppercase block mt-0.5">
                    SPREADSHEET ID: {spreadsheetId.slice(0, 16)}... • {rawRows.length} Rows Detected
                  </span>
                </div>
              </div>
              
              {/* Select target catalog */}
              <div>
                <label className="block text-[9px] uppercase font-mono font-black text-crm-text-muted mb-1 text-right">Target DB Table</label>
                <select
                  value={targetTableId}
                  onChange={(e) => setTargetTableId(e.target.value)}
                  className="bg-crm-bg-deep border border-crm-border text-xs font-bold font-mono text-white rounded-lg px-3 py-1.5 py-1"
                >
                  {TARGET_TABLES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* MAPPING INTERFACE GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Column Mapping Fields (5 Columns) */}
              <div className="lg:col-span-5 bg-crm-bg-deep/30 border border-crm-border rounded-xl p-4 space-y-4">
                <h4 className="text-[10px] uppercase font-black text-blue-400 font-mono tracking-wider flex items-center gap-1">
                  <Database className="w-3.5 h-3.5" /> Map Database Columns
                </h4>

                <div className="space-y-3.5 max-h-[420px] overflow-y-auto custom-scroll pr-1.5 text-xs">
                  {currentTargetMeta.fields.map((field) => {
                    const isMapped = !!mappings[field.key];
                    return (
                      <div key={field.key} className="bg-crm-bg-card border border-crm-border/60 rounded-xl p-3 space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[11px] font-bold text-white flex items-center gap-1">
                              {field.label}
                              {field.required && (
                                <span className="text-red-400 font-bold" title="Required field">*</span>
                              )}
                            </span>
                            <span className="text-[9px] text-crm-text-muted font-mono uppercase tracking-wide block">
                              Casts to: {field.type} • Sample: "{field.sample}"
                            </span>
                          </div>
                          
                          <span className={`text-[8px] font-mono font-black uppercase px-1.5 py-0.5 rounded ${
                            isMapped ? 'bg-green-500/10 text-green-400' : 'bg-crm-bg-deep/40 text-crm-text-muted border border-crm-border'
                          }`}>
                            {isMapped ? '✓ Linked' : 'Unmapped'}
                          </span>
                        </div>

                        <select
                          value={mappings[field.key] || ''}
                          onChange={(e) => setMappings({ ...mappings, [field.key]: e.target.value })}
                          className={`w-full bg-crm-bg-deep border rounded-lg py-1.5 px-2 text-xs font-mono text-white ${
                            field.required && !mappings[field.key] ? 'border-red-500/20' : 'border-crm-border-light'
                          }`}
                        >
                          <option value="">-- Choose Sheet Column --</option>
                          {detectedColumns.map((col, idx) => (
                            <option key={idx} value={col}>{col}</option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview mapping results (7 Columns) */}
              <div className="lg:col-span-7 bg-crm-bg-deep/30 border border-crm-border rounded-xl p-4 space-y-4">
                <h4 className="text-[10px] uppercase font-black text-emerald-400 font-mono tracking-wider flex items-center gap-1">
                  <Table className="w-3.5 h-3.5" /> Live Mapped Fields Preview (First 5 Rows)
                </h4>

                <div className="overflow-x-auto border border-crm-border rounded-xl custom-scroll font-mono text-[10px] font-bold">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-crm-bg-deep text-crm-text-muted border-b border-crm-border/60 uppercase">
                        {currentTargetMeta.fields.map(f => (
                          <th key={f.key} className="p-2.5 font-bold whitespace-nowrap min-w-[120px]">{f.key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-crm-border/40">
                      {getMappedRecords().slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="hover:bg-crm-bg-card/40 text-white">
                          {currentTargetMeta.fields.map(f => (
                            <td key={f.key} className="p-2.5 max-w-[200px] truncate">{row[f.key] !== undefined ? String(row[f.key]) : ''}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-lg text-[10px] text-amber-300 font-sans leading-relaxed tracking-wider uppercase">
                  <strong>⚠️ HEADS UP BEFORE IMPORTING:</strong> This action will appends {rawRows.length} new records directly into your permanent "{currentTargetMeta.label}" CRM ledger list. Double-check required fields mapping before syncing.
                </div>

                <div className="pt-2 flex justify-end gap-2.5">
                  <button
                    onClick={handleBackToStep1}
                    className="bg-crm-bg-deep border border-crm-border hover:bg-crm-bg-item/40 text-crm-text-muted hover:text-white px-4 py-2 rounded-lg text-xs font-mono font-bold"
                  >
                    Load Different Sheet
                  </button>

                  <button
                    onClick={handleTriggerImport}
                    disabled={importing}
                    className="bg-green-600 hover:bg-green-500 disabled:bg-crm-bg-deep text-white font-black uppercase tracking-wider py-2 px-6 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all"
                  >
                    {importing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-green-300" /> Syincing Ledger Database...
                      </>
                    ) : (
                      <>
                        Confirm and Import {rawRows.length} Records 🚀
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* STEP 3: SUCCESS CONFIRMATION MODAL CARD */}
      {activeStep === 3 && importResult && (
        <div className="bg-crm-bg-card border border-green-500/20 max-w-2xl mx-auto rounded-xl p-8 shadow-2xl text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center text-green-400 mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-black text-white uppercase tracking-wider font-mono">
              Syincing Completed Successfully!
            </h3>
            <p className="text-xs text-crm-text-muted font-mono uppercase font-black">
              LIVE SYSTEM LEDGER DATABASE UPDATED
            </p>
          </div>

          <div className="bg-crm-bg-deep border border-crm-border p-4 rounded-xl text-xs font-mono text-white inline-block max-w-md w-full text-left uppercase font-black space-y-1">
            <p>Target Table: <span className="text-blue-400 font-sans normal-case">{currentTargetMeta.label}</span></p>
            <p>Vouchers Written: <span className="text-green-400">+{importResult.count} Records</span></p>
            <p>Verification Code: <span className="text-amber-400">LEDGER-OK-{Date.now().toString().slice(-5)}</span></p>
          </div>

          <p className="text-xs text-crm-text-muted max-w-sm mx-auto leading-relaxed uppercase tracking-wider text-[10px]">
            The spreadsheet dataset has been synced. You can now view, search, and edit these records in the corresponding {currentTargetMeta.label} tab!
          </p>

          <div className="pt-2">
            <button
              onClick={() => {
                setActiveStep(1);
                setSheetUrl('');
                setDetectedColumns([]);
                setRawRows([]);
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider py-2 px-6 rounded-lg text-xs font-mono transition-all"
            >
              Sync Another Google Sheet
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
