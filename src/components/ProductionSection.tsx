import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { api } from '../api';
import { 
  Wrench, 
  Settings, 
  RotateCw, 
  Plus, 
  CheckCircle2, 
  TrendingUp, 
  Layers, 
  History, 
  Search, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Trash2, 
  Boxes, 
  Play, 
  ChevronRight, 
  User, 
  Notebook,
  Flame,
  FileCheck2
} from 'lucide-react';

interface ProductionSectionProps {
  products: Product[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

interface ProductionBatch {
  id: number;
  batch_no: string;
  product_id: number;
  product_name: string;
  qty_target: number;
  qty_completed: number;
  status: 'Assembly' | 'Coiling' | 'Testing' | 'Completed';
  start_date: string;
  completed_date?: string;
  operator_name: string;
  notes: string;
}

interface RawMaterial {
  id: number;
  name: string;
  stock: number;
  unit: string;
  minStock: number;
}

interface RawMaterialLog {
  id: number;
  material_id: number;
  qty: number;
  in_out: 'IN' | 'OUT';
  date: string;
  remarks: string;
}

export default function ProductionSection({ products, onRefresh, onShowToast }: ProductionSectionProps) {
  const [activeSubTab, setActiveSubTab] = useState<'runs' | 'materials' | 'logs'>('runs');
  const [loading, setLoading] = useState(false);

  // Lists state loaded dynamically
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [materialLogs, setMaterialLogs] = useState<RawMaterialLog[]>([]);

  // Search/Filters
  const [batchSearch, setBatchSearch] = useState('');
  const [materialSearch, setMaterialSearch] = useState('');

  // Form State: Create Production Run
  const [formProductId, setFormProductId] = useState<string>('');
  const [formQtyTarget, setFormQtyTarget] = useState<string>('20');
  const [formOperator, setFormOperator] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [creatingBatch, setCreatingBatch] = useState(false);

  // State: Update/Modify Batch
  const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<ProductionBatch['status']>('Assembly');
  const [editQtyCompleted, setEditQtyCompleted] = useState<string>('0');
  const [editNotes, setEditNotes] = useState<string>('');

  // Form State: Create Raw Material Catalog Item
  const [newMatName, setNewMatName] = useState('');
  const [newMatStock, setNewMatStock] = useState('250');
  const [newMatUnit, setNewMatUnit] = useState('Kg');
  const [newMatMinStock, setNewMatMinStock] = useState('50');
  const [creatingMaterial, setCreatingMaterial] = useState(false);

  // Form State: Log Raw Material In/Out Transaction
  const [logMatId, setLogMatId] = useState('');
  const [logQty, setLogQty] = useState('50');
  const [logInOut, setLogInOut] = useState<'IN' | 'OUT'>('IN');
  const [logRemarks, setLogRemarks] = useState('');
  const [submittingLog, setSubmittingLog] = useState(false);

  useEffect(() => {
    loadAllProductionData();
  }, []);

  const loadAllProductionData = async () => {
    setLoading(true);
    try {
      const [batchesRes, materialsRes, logsRes] = await Promise.all([
        api.getProductionBatches(),
        api.getRawMaterials(),
        api.getRawMaterialLogs()
      ]);
      setBatches(batchesRes || []);
      setMaterials(materialsRes || []);
      setMaterialLogs(logsRes || []);

      // Auto set first selectors with default values
      if (products.length > 0 && !formProductId) {
        setFormProductId(products[0].id.toString());
      }
      if (materialsRes && materialsRes.length > 0 && !logMatId) {
        setLogMatId(materialsRes[0].id.toString());
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error loading live factory ledger data', 'err');
    } finally {
      setLoading(false);
    }
  };

  // ⚙️ Handlers: Production Batches
  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProductId || !formQtyTarget) {
      onShowToast('Please select a Pump Model and target quantity', 'err');
      return;
    }
    setCreatingBatch(true);
    try {
      await api.createProductionBatch({
        product_id: Number(formProductId),
        qty_target: Number(formQtyTarget),
        operator_name: formOperator,
        notes: formNotes
      });
      onShowToast('Factory Assembly Run initialized successfully! ⚙️', 'ok');
      setFormOperator('');
      setFormNotes('');
      // Reload lists and parent stock numbers
      await loadAllProductionData();
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Failed to start assembly line run', 'err');
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleUpdateBatch = async (id: number) => {
    try {
      await api.updateProductionBatch(id, {
        status: editStatus,
        qty_completed: Number(editQtyCompleted),
        notes: editNotes
      });
      onShowToast(`Production stage updated to ${editStatus}! 🛠️`, 'ok');
      setEditingBatchId(null);
      await loadAllProductionData();
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Failed updating factory batch status', 'err');
    }
  };

  const handleDeleteBatch = async (id: number) => {
    if (!window.confirm('Delete this assembly run records? This action cannot be reversed.')) {
      return;
    }
    try {
      await api.deleteProductionBatch(id);
      onShowToast('Batch log cleared from ledger', 'info');
      await loadAllProductionData();
    } catch (err: any) {
      onShowToast(err.message || 'Deletion failed', 'err');
    }
  };

  // 🔋 Handlers: Raw Materials
  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName || !newMatStock || !newMatUnit) {
      onShowToast('Please clear name, starting quantity, and unit parameters', 'err');
      return;
    }
    setCreatingMaterial(true);
    try {
      await api.createRawMaterial({
        name: newMatName,
        stock: Number(newMatStock),
        unit: newMatUnit,
        minStock: Number(newMatMinStock)
      });
      onShowToast(`Cataloged ${newMatName} successfully! 🔋`, 'ok');
      setNewMatName('');
      setNewMatStock('250');
      setNewMatMinStock('50');
      await loadAllProductionData();
    } catch (err: any) {
      onShowToast(err.message || 'Failed registering catalog raw item', 'err');
    } finally {
      setCreatingMaterial(false);
    }
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logMatId || !logQty) {
      onShowToast('Specify target material and audit quantity count', 'err');
      return;
    }
    setSubmittingLog(true);
    try {
      await api.createRawMaterialLog({
        material_id: Number(logMatId),
        qty: Number(logQty),
        in_out: logInOut,
        remarks: logRemarks
      });
      onShowToast(`Stock transaction updated successfully! 📦`, 'ok');
      setLogRemarks('');
      setLogQty('50');
      await loadAllProductionData();
    } catch (err: any) {
      onShowToast(err.message || 'Insufficient stock or invalid request', 'err');
    } finally {
      setSubmittingLog(false);
    }
  };

  const getStatusStyle = (status: ProductionBatch['status']) => {
    switch (status) {
      case 'Assembly':
        return 'bg-blue-500/15 text-blue-400 border border-blue-500/30';
      case 'Coiling':
        return 'bg-purple-500/15 text-purple-400 border border-purple-500/30';
      case 'Testing':
        return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
      case 'Completed':
        return 'bg-green-500/15 text-green-400 border border-green-500/30';
    }
  };

  // Filter listings
  const filteredBatches = batches.filter(b => 
    b.product_name.toLowerCase().includes(batchSearch.toLowerCase()) ||
    b.batch_no.toLowerCase().includes(batchSearch.toLowerCase()) ||
    b.operator_name.toLowerCase().includes(batchSearch.toLowerCase())
  );

  const activeBatches = filteredBatches.filter(b => b.status !== 'Completed');
  const completedBatches = filteredBatches.filter(b => b.status === 'Completed');

  const filteredMaterials = materials.filter(m =>
    m.name.toLowerCase().includes(materialSearch.toLowerCase())
  );

  // Statistics
  const lowStockCount = materials.filter(m => m.stock < m.minStock).length;
  const activeAssemblyCount = batches.filter(b => b.status !== 'Completed').length;
  const grandCompletedPumpsCount = batches
    .filter(b => b.status === 'Completed')
    .reduce((acc, curr) => acc + curr.qty_completed, 0);

  return (
    <div className="space-y-6">
      {/* Dynamic Header Block with Statistics */}
      <div className="bg-crm-bg-card p-4 sm:p-6 border border-crm-border rounded-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-sm font-black text-white uppercase tracking-wider font-mono">
                Manufacturing & Assembly Line Control
              </h2>
            </div>
            <p className="text-[10px] text-crm-text-muted mt-0.5 uppercase tracking-wider">
              Supervise active pump coiling stages, audit raw inventory wires, and log physical finished stock completions automatically.
            </p>
          </div>

          <button
            onClick={loadAllProductionData}
            title="Refresh Ledger"
            disabled={loading}
            className="self-start md:self-auto bg-crm-bg-deep border border-crm-border-light hover:bg-crm-bg-item/40 text-crm-text-muted hover:text-white px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-500' : ''}`} /> Sync Factory State
          </button>
        </div>

        {/* Dashboard Grid mini-stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-crm-bg-deep border border-crm-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-crm-text-muted uppercase font-black block tracking-wider font-mono">Active Assemblies</span>
              <span className="text-2xl font-black text-white mt-1 block font-mono">{activeAssemblyCount} <span className="text-xs font-semibold text-blue-400 font-sans">Batches Line</span></span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-crm-bg-deep border border-crm-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-crm-text-muted uppercase font-black block tracking-wider font-mono">Completed Pumps Logged</span>
              <span className="text-2xl font-black text-white mt-1 block font-mono">{grandCompletedPumpsCount} <span className="text-xs font-semibold text-green-400 font-sans">Pcs Finished</span></span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-crm-bg-deep border border-crm-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-crm-text-muted uppercase font-black block tracking-wider font-mono">Low Raw Stock Items</span>
              <span className={`text-2xl font-black mt-1 block font-mono ${lowStockCount > 0 ? 'text-red-400 animate-pulse' : 'text-crm-text-primary'}`}>
                {lowStockCount} <span className="text-xs font-semibold font-sans">Items Alert</span>
              </span>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lowStockCount > 0 ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-crm-bg-item/40 border border-crm-border-light text-crm-text-muted'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Switches */}
      <div className="flex border-b border-crm-border gap-2">
        <button
          onClick={() => setActiveSubTab('runs')}
          className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${
            activeSubTab === 'runs'
              ? 'border-blue-500 text-white bg-crm-bg-card'
              : 'border-transparent text-crm-text-muted hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" /> Assembly Line Runs ({activeBatches.length})
        </button>

        <button
          onClick={() => setActiveSubTab('materials')}
          className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${
            activeSubTab === 'materials'
              ? 'border-blue-500 text-white bg-crm-bg-card'
              : 'border-transparent text-crm-text-muted hover:text-white'
          }`}
        >
          <Boxes className="w-4 h-4" /> Raw Stock Warehouse ({materials.length})
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${
            activeSubTab === 'logs'
              ? 'border-blue-500 text-white bg-crm-bg-card'
              : 'border-transparent text-crm-text-muted hover:text-white'
          }`}
        >
          <History className="w-4 h-4" /> Production Completion logs
        </button>
      </div>

      {/* Tab Canvas Content */}
      <div className="min-h-[500px]">
        {/* =======================
            TAB 1: ASSEMBLY LINE
            ======================= */}
        {activeSubTab === 'runs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Assembly Runs List (7 Blocks) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4 flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-crm-text-muted" />
                  <input
                    type="text"
                    placeholder="Search active assembly no, pump model or operator..."
                    value={batchSearch}
                    onChange={(e) => setBatchSearch(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-crm-text-muted select-none outline-none focus:border-blue-500"
                  />
                </div>
                <span className="text-[10px] font-mono font-bold text-crm-text-muted uppercase">
                  Showing {activeBatches.length} Active Runs
                </span>
              </div>

              {activeBatches.length === 0 ? (
                <div className="bg-crm-bg-card border border-crm-border rounded-xl p-8 text-center text-crm-text-muted text-xs font-mono">
                  No active assembly line runs found matching search filters. Start a new run to track pump assembly.
                </div>
              ) : (
                <div className="space-y-4">
                  {activeBatches.map((b) => {
                    const progressPercent = Math.min(100, Math.round((b.qty_completed / b.qty_target) * 100));
                    const isEditing = editingBatchId === b.id;

                    return (
                      <div key={b.id} className="bg-crm-bg-card border border-crm-border rounded-xl p-5 hover:border-crm-border-light transition-all shadow-md relative overflow-hidden">
                        
                        {/* Decorative background visual according to status */}
                        <div className={`absolute top-0 right-0 w-2 h-full ${
                          b.status === 'Assembly' ? 'bg-blue-500' :
                          b.status === 'Coiling' ? 'bg-purple-500' : 'bg-amber-500'
                        }`} />

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-black font-mono text-white bg-crm-bg-deep px-2 py-0.5 rounded border border-crm-border">
                                {b.batch_no}
                              </span>
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${getStatusStyle(b.status)} font-mono`}>
                                {b.status} Line
                              </span>
                            </div>

                            <h3 className="text-sm font-bold text-white mt-2 flex items-center gap-1">
                              {b.product_name}
                            </h3>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 mt-3 text-[10px] font-mono text-crm-text-muted font-black uppercase">
                              <div className="flex items-center gap-1">
                                <User className="w-3 h-3 text-blue-400" /> Operator: <span className="text-white normal-case ml-0.5">{b.operator_name}</span>
                              </div>
                              <div>
                                Target: <span className="text-white ml-0.5">{b.qty_target} Pumps</span>
                              </div>
                              <div>
                                Compiled: <span className="text-white ml-0.5">{b.qty_completed} Pcs</span>
                              </div>
                            </div>
                            {b.notes && (
                              <p className="text-[10px] text-crm-text-muted italic bg-crm-bg-deep/40 border-l-2 border-crm-border-light pl-2 py-1 mt-3">
                                Notes: "{b.notes}"
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto pr-2">
                            <button
                              onClick={() => {
                                if (isEditing) {
                                  setEditingBatchId(null);
                                } else {
                                  setEditingBatchId(b.id);
                                  setEditStatus(b.status);
                                  setEditQtyCompleted(b.qty_completed.toString());
                                  setEditNotes(b.notes);
                                }
                              }}
                              className="bg-crm-bg-deep border border-crm-border-light hover:bg-crm-bg-item/40 text-xs px-3 py-1.5 rounded-lg text-white font-extrabold flex items-center gap-1.5 transition"
                            >
                              <Wrench className="w-3.5 h-3.5 text-blue-400" /> Adjust
                            </button>
                            <button
                              onClick={() => handleDeleteBatch(b.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-lg transition"
                              title="Delete Run"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Progress Bar meter */}
                        <div className="mt-4">
                          <div className="flex justify-between items-center text-[10px] font-mono text-crm-text-muted font-bold uppercase mb-1">
                            <span>Assembly Progress</span>
                            <span>{b.qty_completed} / {b.qty_target} Pcs ({progressPercent}%)</span>
                          </div>
                          <div className="w-full bg-crm-bg-deep rounded-full h-2 overflow-hidden border border-crm-border/40">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                b.status === 'Assembly' ? 'bg-blue-500' :
                                b.status === 'Coiling' ? 'bg-purple-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {/* Adjust Control panel drawer inside card */}
                        {isEditing && (
                          <div className="mt-4 bg-crm-bg-deep/60 border border-crm-border rounded-xl p-4 space-y-4 animate-fade-in font-semibold">
                            <h4 className="text-[10px] uppercase font-black text-blue-400 font-mono tracking-wider">
                              ⚙️ Update Assembly Stage & Quantities
                            </h4>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                              <div>
                                <label className="block text-[9px] font-black uppercase text-crm-text-muted mb-1.5 font-mono">Current Assembly Stage</label>
                                <select
                                  value={editStatus}
                                  onChange={(e: any) => setEditStatus(e.target.value)}
                                  className="w-full bg-crm-bg-deep border border-crm-border rounded-lg py-1.5 px-2 text-xs text-white"
                                >
                                  <option value="Assembly">Assembly Stage</option>
                                  <option value="Coiling">Copper Winding / Coiling</option>
                                  <option value="Testing">Quality Bench / Testing</option>
                                  <option value="Completed">Completed Run (Transfers stock! 🚀)</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[9px] font-black uppercase text-crm-text-muted mb-1.5 font-mono">Pumps Completed So far</label>
                                <input
                                  type="number"
                                  value={editQtyCompleted}
                                  onChange={(e) => setEditQtyCompleted(e.target.value)}
                                  className="w-full bg-crm-bg-deep border border-crm-border rounded-lg py-1.5 px-2 text-xs text-white font-mono"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-black uppercase text-crm-text-muted mb-1.5 font-mono">Remarks / Instructions</label>
                                <input
                                  type="text"
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  placeholder="Update instructions..."
                                  className="w-full bg-crm-bg-deep border border-crm-border rounded-lg py-1.5 px-2 text-xs text-white"
                                />
                              </div>
                            </div>

                            {editStatus === 'Completed' && (
                              <div className="bg-green-500/10 border border-green-500/20 p-2.5 rounded-lg flex items-start gap-1.5 text-[10px] text-green-300 font-sans leading-relaxed uppercase">
                                <FileCheck2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                                <span>
                                  <strong>AUTOMATIC WAREHOUSE ADDITION: </strong> On saving, {editQtyCompleted || b.qty_target} finished pumps will be automatically added to the warehouse stock catalog with an audit record log!
                                </span>
                              </div>
                            )}

                            <div className="flex justify-end gap-2 text-xs">
                              <button
                                onClick={() => setEditingBatchId(null)}
                                className="bg-crm-bg-deep border border-crm-border border-light hover:bg-crm-bg-item/40 text-crm-text-muted font-bold px-3 py-1 rounded-lg"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleUpdateBatch(b.id)}
                                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-4 py-1 rounded-lg"
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Launch Assembly Run Form (5 Blocks) */}
            <div className="lg:col-span-4 bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4">
              <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-2 flex items-center gap-1.5 font-mono">
                <Play className="w-4 h-4 text-emerald-400" /> Start Assembly Line Run
              </h3>
              
              <form onSubmit={handleCreateBatch} className="space-y-4 text-xs font-semibold">
                <div>
                  <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Select Target Pump Model</label>
                  <select
                    value={formProductId}
                    onChange={(e) => setFormProductId(e.target.value)}
                    required
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white"
                  >
                    <option value="">-- Choose Finished Pump --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.hp || ''} {p.sku})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Target Batch Quantity (Pcs)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formQtyTarget}
                    onChange={(e) => setFormQtyTarget(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Primary Assembly Operator</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Ramesh Kumar, Winding Sec."
                    value={formOperator}
                    onChange={(e) => setFormOperator(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Initial Workshop instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Mylar paper coiling directives or test procedures..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingBatch}
                  className="w-full bg-green-600 hover:bg-green-500 disabled:bg-crm-bg-deep text-white font-black uppercase tracking-wider py-2.5 rounded-lg text-xs font-mono transition-all flex items-center justify-center gap-1.5"
                >
                  {creatingBatch ? 'Initializing Batch...' : 'Start Production Line Run 🚀'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* =======================
            TAB 2: RAW MATERIALS STOCKS
            ======================= */}
        {activeSubTab === 'materials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Raw materials current stocks ledger list (8 columns) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-crm-text-muted" />
                  <input
                    type="text"
                    placeholder="Search copper wires, bearings, shafts, impellers..."
                    value={materialSearch}
                    onChange={(e) => setMaterialSearch(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500"
                  />
                </div>
                
                <div className="flex gap-2">
                  <span className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 font-mono font-black uppercase px-2.5 py-1 rounded-full">
                    {lowStockCount} Critical stock warning
                  </span>
                  <span className="text-[10px] bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono font-black uppercase px-2.5 py-1 rounded-full">
                    {materials.length} Raw Item registered
                  </span>
                </div>
              </div>

              {/* Warehouse stock grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMaterials.map((m) => {
                  const isLow = m.stock < m.minStock;

                  return (
                    <div 
                      key={m.id} 
                      className={`bg-crm-bg-card border rounded-xl p-4 shadow-md transition-all relative overflow-hidden ${
                        isLow ? 'border-red-500/40 hover:border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.02)]' : 'border-crm-border hover:border-crm-border-light'
                      }`}
                    >
                      {/* Alert banner if low */}
                      {isLow && (
                        <div className="absolute top-0 right-0 bg-red-500 text-white font-mono font-black uppercase text-[8px] px-2 py-0.5 rounded-bl">
                          REORDER ASAP
                        </div>
                      )}

                      <span className="text-[9px] font-mono text-crm-text-muted uppercase block font-black">
                        MATERIAL SKU {1000 + m.id}
                      </span>
                      <h4 className="text-white text-xs font-black mt-1 pr-12 line-clamp-1">
                        {m.name}
                      </h4>

                      <div className="flex items-baseline gap-1 mt-4">
                        <span className={`text-2xl font-black font-mono tracking-tight ${isLow ? 'text-red-400' : 'text-emerald-400'}`}>
                          {m.stock}
                        </span>
                        <span className="text-[11px] text-crm-text-muted font-bold tracking-wider font-mono">{m.unit}</span>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-crm-text-muted uppercase font-black mt-3 border-t border-crm-border/40 pt-2.5">
                        <span>Min Threshold: <span className="text-white">{m.minStock} {m.unit}</span></span>
                        <span className={`flex items-center gap-1 ${isLow ? 'text-red-400' : 'text-green-400'}`}>
                          ● {isLow ? 'Low Inventory Alert' : 'Stock Healthy'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick action: Raw material physical Stock-In/Out Ledger form (4 columns) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* In/Out Movement logger */}
              <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4 col-span-1 border-blue-500/20">
                <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 flex items-center gap-1.5 font-mono">
                  <TrendingUp className="w-4 h-4 text-blue-400" /> Raw Stock log (IN/OUT Ledger)
                </h3>

                <form onSubmit={handleCreateLog} className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Target Raw Item</label>
                    <select
                      value={logMatId}
                      onChange={(e) => setLogMatId(e.target.value)}
                      required
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white"
                    >
                      <option value="">-- Choose Stock Item --</option>
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (Stock: {m.stock} {m.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Transaction Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLogInOut('IN')}
                        className={`py-1.5 rounded-lg font-mono font-black text-xs uppercase flex items-center justify-center gap-1 border transition-all ${
                          logInOut === 'IN'
                            ? 'bg-green-500/10 text-green-400 border-green-500/35'
                            : 'bg-crm-bg-deep text-crm-text-muted border-crm-border-light hover:text-white'
                        }`}
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" /> IN (Stock Add)
                      </button>

                      <button
                        type="button"
                        onClick={() => setLogInOut('OUT')}
                        className={`py-1.5 rounded-lg font-mono font-black text-xs uppercase flex items-center justify-center gap-1 border transition-all ${
                          logInOut === 'OUT'
                            ? 'bg-red-500/10 text-red-500 border-red-500/35'
                            : 'bg-crm-bg-deep text-crm-text-muted border-crm-border-light hover:text-white'
                        }`}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" /> OUT (Factory Use)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Transaction Quantity Count</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={logQty}
                      onChange={(e) => setLogQty(e.target.value)}
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Voucher Memo / Remarks</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., Bought from Supplier or Issued to SO-374"
                      value={logRemarks}
                      onChange={(e) => setLogRemarks(e.target.value)}
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingLog}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-crm-bg-deep text-white font-black uppercase tracking-wider py-2 rounded-lg text-xs font-mono transition-all"
                  >
                    {submittingLog ? 'Posting Ledger...' : 'Post Stock Entry 📄'}
                  </button>
                </form>
              </div>

              {/* Add New Material to Catalog */}
              <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4 col-span-1">
                <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 flex items-center gap-1.5 font-mono">
                  <Plus className="w-4 h-4 text-emerald-400" /> Register New Raw Item
                </h3>

                <form onSubmit={handleCreateMaterial} className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Raw Material/Winding Name</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g. Stainless Steel Fasteners 6mm"
                      value={newMatName}
                      onChange={(e) => setNewMatName(e.target.value)}
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-black uppercase text-crm-text-muted mb-1.5 font-mono">Opening Stock</label>
                      <input
                        type="number"
                        required
                        value={newMatStock}
                        onChange={(e) => setNewMatStock(e.target.value)}
                        className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1.5 px-3 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase text-crm-text-muted mb-1.5 font-mono">Unit Measure</label>
                      <input
                        type="text"
                        required
                        placeholder="Kg, Pcs, Meters"
                        value={newMatUnit}
                        onChange={(e) => setNewMatUnit(e.target.value)}
                        className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1.5 px-3 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-crm-text-muted mb-2 font-mono">Minimum Warning Threshold</label>
                    <input
                      type="number"
                      required
                      value={newMatMinStock}
                      onChange={(e) => setNewMatMinStock(e.target.value)}
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={creatingMaterial}
                    className="w-full bg-green-650 hover:bg-green-600 disabled:bg-crm-bg-deep text-white font-black uppercase tracking-wider py-2 rounded-lg text-xs font-mono transition-all"
                  >
                    {creatingMaterial ? 'Cataloging...' : 'Register Catalog Item 🔋'}
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* =======================
            TAB 3: HISTORIC COMPLETED RUNS & MATERIAL AUDIT
            ======================= */}
        {activeSubTab === 'logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Completed logs (7 Columns) */}
            <div className="lg:col-span-7 bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4">
              <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 flex items-center gap-1.5 font-mono">
                <FileCheck2 className="w-5 h-5 text-green-400" /> Pumps Completed logs ("Konse Pump Bane, Kitne Bane")
              </h3>

              {completedBatches.length === 0 ? (
                <div className="text-center py-12 text-crm-text-muted text-xs font-mono">
                  No factory completion vouchers loaded or saved yet. Complete an active production run to generate audited stock items.
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scroll pr-1">
                  {completedBatches.map((item) => (
                    <div key={item.id} className="bg-crm-bg-deep border border-crm-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black font-mono text-white bg-crm-bg-card border border-crm-border/60 px-1.5 py-0.5 rounded">
                            {item.batch_no}
                          </span>
                          <span className="text-[9px] font-mono bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded uppercase font-black">
                            ✓ QUALITY CHECKS PASSED
                          </span>
                        </div>
                        <h4 className="text-white font-extrabold text-xs mt-2">{item.product_name}</h4>
                        <p className="text-[10px] text-crm-text-muted font-mono uppercase font-black mt-1">
                          Finished Manufacturing completed on <span className="text-white">{item.completed_date || item.start_date}</span> by operator {item.operator_name}
                        </p>
                      </div>

                      <div className="bg-green-600/10 border border-green-500/20 text-green-400 rounded-lg p-3 text-center sm:self-center">
                        <span className="text-2xl font-black font-mono block">+{item.qty_completed || item.qty_target}</span>
                        <span className="text-[8px] font-mono uppercase font-bold tracking-wider">Pieces Stocked</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* In-Out Transaction Audit ledger (5 Columns) */}
            <div className="lg:col-span-5 bg-crm-bg-card border border-crm-border rounded-xl p-5 shadow-lg space-y-4">
              <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 flex items-center gap-1.5 font-mono">
                <History className="w-5 h-5 text-blue-400" /> Raw Materials Transaction Register
              </h3>

              {materialLogs.length === 0 ? (
                <div className="text-center py-12 text-crm-text-muted text-xs font-mono">
                  No RAW item transactions loaded in general ledger.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[600px] overflow-y-auto custom-scroll pr-1">
                  {[...materialLogs].reverse().map((log) => {
                    const material = materials.find((m) => m.id === log.material_id);
                    const matName = material ? material.name : `Raw Material SKU #${log.material_id}`;
                    const unitLabel = material ? material.unit : '';

                    return (
                      <div key={log.id} className="bg-crm-bg-deep border border-crm-border rounded-lg p-3 flex justify-between items-center text-xs">
                        <div className="flex-1 min-w-0 pr-3">
                          <span className="text-[10px] text-crm-text-muted font-mono block font-black uppercase mb-1">
                            LOG VOUCHER #{log.id} • {log.date}
                          </span>
                          <span className="text-white font-extrabold block truncate mb-0.5">{matName}</span>
                          <span className="text-[10px] text-crm-text-muted italic block truncate">"{log.remarks}"</span>
                        </div>

                        <div className={`p-1 px-2.5 rounded text-center shrink-0 font-mono font-black text-xs uppercase ${
                          log.in_out === 'IN' 
                            ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                            : 'bg-red-500/10 text-red-500 border border-red-500/20'
                        }`}>
                          <span className="block text-[10px] font-sans font-extrabold">
                            {log.in_out === 'IN' ? 'ARRIVED' : 'ISSUED'}
                          </span>
                          <span className="text-sm font-semibold">
                            {log.in_out === 'IN' ? '+' : '-'}{log.qty} {unitLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
