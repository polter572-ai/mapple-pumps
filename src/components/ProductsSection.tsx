import React, { useState } from 'react';
import { Product } from '../types';
import { api } from '../api';
import { Search, Plus, Edit, Trash2, ArrowUpRight, ArrowDownRight, Package } from 'lucide-react';

interface ProductsSectionProps {
  products: Product[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function ProductsSection({ products, onRefresh, onShowToast }: ProductsSectionProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState('Pump');
  const [formUnit, setFormUnit] = useState('Pcs');
  const [formPrice, setFormPrice] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formMinStock, setFormMinStock] = useState('');
  const [formHsnCode, setFormHsnCode] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formHp, setFormHp] = useState('');
  const [formStage, setFormStage] = useState('');

  // Stock Adjustment Overlay Modal
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT'>('IN');
  const [adjustRemarks, setAdjustRemarks] = useState('');

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenModal = (p?: Product) => {
    if (p) {
      setSelectedProduct(p);
      setFormName(p.name);
      setFormSku(p.sku);
      setFormCategory(p.category);
      setFormUnit(p.unit || 'Pcs');
      setFormPrice(p.price.toString());
      setFormCost(p.cost.toString());
      setFormStock(p.stock.toString());
      setFormMinStock(p.minStock.toString());
      setFormHsnCode(p.hsnCode || '8413');
      setFormDescription(p.description || '');
      setFormHp(p.hp || '');
      setFormStage(p.stage || '');
    } else {
      setSelectedProduct(null);
      setFormName('');
      setFormSku(`SKU-${Math.floor(Math.random() * 9000) + 1000}`);
      setFormCategory('Pump');
      setFormUnit('Pcs');
      setFormPrice('15000');
      setFormCost('10000');
      setFormStock('10');
      setFormMinStock('5');
      setFormHsnCode('8413');
      setFormDescription('');
      setFormHp('2HP');
      setFormStage('10-Stage');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) {
      onShowToast('Product Corporate Name is required', 'err');
      return;
    }

    const payload = {
      name: formName,
      sku: formSku,
      category: formCategory,
      unit: formUnit,
      price: Number(formPrice) || 0,
      cost: Number(formCost) || 0,
      stock: Number(formStock) || 0,
      minStock: Number(formMinStock) || 0,
      hsnCode: formHsnCode,
      description: formDescription,
      hp: formHp,
      stage: formStage
    };

    try {
      if (selectedProduct) {
        await api.updateProduct(selectedProduct.id, payload);
        onShowToast('Product model parameters modified! ✅', 'ok');
      } else {
        await api.createProduct(payload);
        onShowToast('Product added to ledger list successfully! 📦', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Erase this product serial configuration permanently?')) {
      try {
        await api.deleteProduct(id);
        onShowToast('Product deleted', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustProduct || !adjustQty) return;

    const payload = {
      product_id: adjustProduct.id,
      qty: Number(adjustQty) || 0,
      remarks: adjustRemarks || 'Manual Adjust'
    };

    try {
      if (adjustType === 'IN') {
        await api.stockIn(payload);
        onShowToast(`Secured IN +${adjustQty} units safely! 📥`, 'ok');
      } else {
        await api.stockOut(payload);
        onShowToast(`Secured OUT -${adjustQty} units safely! 📤`, 'ok');
      }
      setAdjustOpen(false);
      setAdjustQty('');
      setAdjustRemarks('');
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error executing adjustment', 'err');
    }
  };

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');
  const inventoryVal = products.reduce((sum, p) => sum + (p.price * p.stock), 0);

  return (
    <div className="space-y-6">
      {/* Dynamic Header Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-crm-bg-card border border-crm-border rounded-xl p-4">
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-white">{products.length}</div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Unique SKUs Logged</div>
        </div>
        <div className="p-2 md:border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-red-400">
            {products.filter(p => p.stock <= p.minStock).length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Low Stock SKUs</div>
        </div>
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-green-400">
            {products.reduce((sum, p) => sum + p.stock, 0)} Pcs
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Units In Warehouse</div>
        </div>
        <div className="p-2 text-center">
          <div className="text-xl font-bold font-mono text-blue-400">
            ₹{(inventoryVal / 100000).toFixed(1)}L
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Estimated Inventory Value</div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
          <input
            type="text"
            placeholder="Search items, SKU serials or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-crm-bg-card border border-crm-border rounded-lg py-2 pl-10 pr-4 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 w-full sm:w-auto justify-center transition"
        >
          <Plus className="w-4 h-4" /> Add Model Config
        </button>
      </div>

      {/* Grid representing active products stock */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">SKU Product details</th>
                <th className="p-4">SKU Log</th>
                <th className="p-4">Category</th>
                <th className="p-4">Specification hp</th>
                <th className="p-4">Specification stages</th>
                <th className="p-4">Selling Price (₹)</th>
                <th className="p-4">Manufacture Cost</th>
                <th className="p-4">Est Gross Margin</th>
                <th className="p-4">Current Stock Units</th>
                <th className="p-4">HSN Code</th>
                <th className="p-4 text-center">Adjust Code</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {filteredProducts.map(p => {
                const isLow = (p.stock || 0) <= (p.minStock || 0);
                const margin = p.price ? Math.round(((p.price - p.cost) / p.price) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-crm-bg-item/40 transition">
                    <td className="p-4">
                      <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-amber-500" /> {p.name}
                      </div>
                      <div className="text-[10px] text-crm-text-muted mt-0.5 line-clamp-1">{p.description}</div>
                    </td>
                    <td className="p-4 font-mono font-bold text-crm-text-muted uppercase tracking-wider">{p.sku}</td>
                    <td className="p-4">
                      <span className="text-[10px] bg-crm-bg-deep border border-crm-border px-2.5 py-0.5 rounded text-white font-bold uppercase tracking-wider">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-4 text-white font-mono font-bold">{p.hp || '—'}</td>
                    <td className="p-4 text-crm-text-muted font-mono">{p.stage || '—'}</td>
                    <td className="p-4 font-mono text-green-400 font-extrabold text-sm">{fmt(p.price)}</td>
                    <td className="p-4 font-mono text-crm-text-muted">{fmt(p.cost)}</td>
                    <td className="p-4 font-bold text-white font-mono">{margin}%</td>
                    <td className="p-4">
                      <div className={`font-mono font-extrabold text-sm ${isLow ? 'text-red-400 font-black animate-pulse' : 'text-green-400'}`}>
                        {p.stock} / {p.minStock} {p.unit || 'pcs'}
                      </div>
                      {isLow && (
                        <span className="text-[8px] font-black tracking-wider text-red-500 uppercase bg-red-500/10 px-1 py-0.5 mt-0.5 rounded block w-fit">
                          ⚠️ LOW STOCK ALERT
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-mono text-[10px] tracking-widest font-black">{p.hsnCode || '—'}</td>
                    <td className="p-4">
                      <div className="flex gap-1 justify-center">
                        <button
                          onClick={() => {
                            setAdjustProduct(p);
                            setAdjustType('IN');
                            setAdjustOpen(true);
                          }}
                          className="bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white p-1 rounded transition w-7 h-7 flex items-center justify-center font-bold"
                          title="Stock Entry (IN)"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setAdjustProduct(p);
                            setAdjustType('OUT');
                            setAdjustOpen(true);
                          }}
                          className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white p-1 rounded transition w-7 h-7 flex items-center justify-center font-bold"
                          title="Stock Exit (OUT)"
                        >
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleOpenModal(p)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={12} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    🔍 No product models match search credentials.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal Creator Popup */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedProduct ? '✏️ Configure Product model parameters' : '📦 Register New Pump/Motor SKU'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white font-bold text-lg">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="E.g., Heavy Duty Submersible V6"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Inventory SKU code</label>
                  <input
                    type="text"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Categorize Inventory Type</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Pump">Submersible/Turbine Pump</option>
                    <option value="Motor">Electric Induction Motor</option>
                    <option value="Spares">Winding & Spares Kit</option>
                    <option value="Accessories">Cables & Panels</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Billing Unit</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Pcs">Piece (Pcs)</option>
                    <option value="Set">Set (Set)</option>
                    <option value="Box">Box (Box)</option>
                    <option value="Kg">Kilograms (Kg)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Selling Rate (₹)</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="15000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Manufacturing Cost (₹)</label>
                  <input
                    type="number"
                    required
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Product Horsepower specification (hp)</label>
                  <input
                    type="text"
                    value={formHp}
                    onChange={(e) => setFormHp(e.target.value)}
                    placeholder="E.g., 5HP / 7.5HP"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Stage specifications</label>
                  <input
                    type="text"
                    value={formStage}
                    onChange={(e) => setFormStage(e.target.value)}
                    placeholder="E.g., 10-Stage / Three Phase"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Current Physical Stock</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="10"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Min Stock Threshold Warn</label>
                  <input
                    type="number"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(e.target.value)}
                    placeholder="5"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Tax Gst Billing HSN Code</label>
                  <input
                    type="text"
                    value={formHsnCode}
                    onChange={(e) => setFormHsnCode(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Extended Model specifications</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Insert electrical specifications or customized materials attributes here..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-2 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-20 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-crm-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border-light text-crm-text-muted font-bold text-xs px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-5 py-2 rounded-lg transition-all"
                >
                  Save SKU Parameters
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Manual Overlay Modal */}
      {adjustOpen && adjustProduct && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border rounded-xl w-full max-w-sm shadow-2xl">
            <div className="p-4 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                🔄 Manage Stock Entry — {adjustProduct.name}
              </h3>
              <button onClick={() => setAdjustOpen(false)} className="text-crm-text-muted hover:text-white font-bold">✕</button>
            </div>
            <form onSubmit={handleAdjustStock} className="p-4 space-y-4 text-xs">
              <div className="flex gap-4 p-1 bg-crm-bg-deep border border-crm-border rounded-lg">
                <button
                  type="button"
                  onClick={() => setAdjustType('IN')}
                  className={`flex-1 py-1.5 px-3 rounded font-extrabold text-center uppercase tracking-wider text-[10px] transition ${
                    adjustType === 'IN' ? 'bg-green-600 text-white' : 'text-crm-text-muted'
                  }`}
                >
                  📥 Stock IN (+)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('OUT')}
                  className={`flex-1 py-1.5 px-3 rounded font-extrabold text-center uppercase tracking-wider text-[10px] transition ${
                    adjustType === 'OUT' ? 'bg-red-600 text-white' : 'text-crm-text-muted'
                  }`}
                >
                  📤 Stock OUT (-)
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-crm-text-muted mb-2 tracking-wide">Adjust Quantity count *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="E.g., 20"
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-crm-text-muted mb-2 tracking-wide">Movement Remarks/Voucher</label>
                <input
                  type="text"
                  value={adjustRemarks}
                  onChange={(e) => setAdjustRemarks(e.target.value)}
                  placeholder="Voucher No, production line or purchase ID..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 border-t border-crm-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustOpen(false)}
                  className="bg-crm-bg-deep hover:bg-crm-bg-item text-crm-text-muted border border-crm-border-light font-bold text-xs px-3 py-1.5 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`font-extrabold text-xs px-4 py-1.5 rounded transition ${
                    adjustType === 'IN' ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-red-600 hover:bg-red-500 text-white'
                  }`}
                >
                  Execute Adjust
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
