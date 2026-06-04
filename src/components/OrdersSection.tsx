import React, { useState } from 'react';
import { Order, Dealer, Product } from '../types';
import { api } from '../api';
import { Search, Plus, Edit, Trash2, ShoppingCart, Calendar } from 'lucide-react';

interface OrdersSectionProps {
  orders: Order[];
  dealers: Dealer[];
  products: Product[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function OrdersSection({
  orders,
  dealers,
  products,
  onRefresh,
  onShowToast
}: OrdersSectionProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Form Fields
  const [formOno, setFormOno] = useState('');
  const [formDealer, setFormDealer] = useState('');
  const [formCustomer, setFormCustomer] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formOrderDate, setFormOrderDate] = useState('');
  const [formDeliveryDate, setFormDeliveryDate] = useState('');
  const [formPriority, setFormPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [formStatus, setFormStatus] = useState<'Pending' | 'Production' | 'Dispatch' | 'Delivered'>('Pending');
  const [formNotes, setFormNotes] = useState('');

  const filteredOrders = orders.filter(o =>
    o.ono.toLowerCase().includes(search.toLowerCase()) ||
    o.dealer.toLowerCase().includes(search.toLowerCase()) ||
    o.product.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenModal = (ord?: Order) => {
    if (ord) {
      setSelectedOrder(ord);
      setFormOno(ord.ono);
      setFormDealer(ord.dealer);
      setFormCustomer(ord.customer || '');
      setFormProduct(ord.product);
      setFormQty(ord.qty.toString());
      setFormAmount(ord.amount.toString());
      setFormOrderDate(ord.orderDate);
      setFormDeliveryDate(ord.deliveryDate);
      setFormPriority(ord.priority);
      setFormStatus(ord.status);
      setFormNotes(ord.notes);
    } else {
      setSelectedOrder(null);
      setFormOno(`ORD-${1000 + orders.length + 1}`);
      setFormDealer(dealers[0]?.name || '');
      setFormCustomer('');
      setFormProduct(products[0]?.name || '');
      setFormQty('10');
      setFormAmount('150000');
      setFormOrderDate(new Date().toISOString().split('T')[0]);
      setFormDeliveryDate(new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFormPriority('Medium');
      setFormStatus('Pending');
      setFormNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDealer || !formProduct) {
      onShowToast('Dealer & Product are required fields', 'err');
      return;
    }

    const payload = {
      ono: formOno,
      dealer: formDealer,
      dealer_id: dealers.find(d => d.name === formDealer)?.id || 1,
      customer: formCustomer,
      product: formProduct,
      qty: Number(formQty) || 0,
      amount: Number(formAmount) || 0,
      status: formStatus,
      orderDate: formOrderDate,
      deliveryDate: formDeliveryDate,
      priority: formPriority,
      notes: formNotes
    };

    try {
      if (selectedOrder) {
        await api.updateOrder(selectedOrder.id, payload);
        onShowToast('Factory order modified successfully! 🛒', 'ok');
      } else {
        await api.createOrder(payload);
        onShowToast('New order logged in manufacturing queue! ✅', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Erase this active manufacturing order?')) {
      try {
        await api.deleteOrder(id);
        onShowToast('Order has been completely removed', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');

  const statusColors: Record<string, string> = {
    'Pending': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'Production': 'bg-purple-500/10 text-purple-400 border border-purple-500/25',
    'Dispatch': 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
    'Delivered': 'bg-green-500/10 text-green-400 border border-green-500/25'
  };

  const priorityColors: Record<string, string> = {
    'High': 'bg-red-500/10 text-red-400 border border-red-500/20',
    'Medium': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    'Low': 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Header Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-crm-bg-card border border-crm-border rounded-xl p-4">
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-white">{orders.length}</div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Total Ordered Slots</div>
        </div>
        <div className="p-2 md:border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-amber-400">
            {orders.filter(o => o.status === 'Production').length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">On Production Line</div>
        </div>
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-blue-400">
            {orders.filter(o => o.status === 'Dispatch').length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Ready for Dispatch</div>
        </div>
        <div className="p-2 text-center">
          <div className="text-xl font-bold font-mono text-green-400">
            {orders.filter(o => o.status === 'Delivered').length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Completed / Fulfilled</div>
        </div>
      </div>

      {/* Control panel */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
          <input
            type="text"
            placeholder="Search orders, dealers or products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-crm-bg-card border border-crm-border rounded-lg py-2 pl-10 pr-4 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 w-full sm:w-auto justify-center transition"
        >
          <Plus className="w-4 h-4" /> Log Fresh Factory Order
        </button>
      </div>

      {/* Table representing factory workflow */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Factory Order ID</th>
                <th className="p-4">Dealer Allocation</th>
                <th className="p-4">End Customer</th>
                <th className="p-4">Product Model</th>
                <th className="p-4">Ordered Qty</th>
                <th className="p-4">Amount Rate (₹)</th>
                <th className="p-4">Urgency Priority</th>
                <th className="p-4">Placement Date</th>
                <th className="p-4">Est Delivery</th>
                <th className="p-4">Workflow Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {filteredOrders.map(o => (
                <tr key={o.id} className="hover:bg-crm-bg-item/40 transition">
                  <td className="p-4 font-mono font-extrabold text-white text-sm">
                    {o.ono}
                  </td>
                  <td className="p-4 text-white font-extrabold">{o.dealer}</td>
                  <td className="p-4 text-crm-text-muted font-semibold">{o.customer || '—'}</td>
                  <td className="p-4 font-semibold text-white">{o.product}</td>
                  <td className="p-4 font-mono font-bold">{o.qty} Units</td>
                  <td className="p-4 font-mono text-green-400 font-extrabold text-sm">
                    {fmt(o.amount)}
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[8px] font-extrabold px-2 py-0.5 rounded uppercase ${priorityColors[o.priority]}`}>
                      {o.priority}
                    </span>
                  </td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">{o.orderDate}</td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {o.deliveryDate || '—'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5 rounded uppercase ${statusColors[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(o)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                        title="Edit Order"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                        title="Cancel Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    🔍 No orders registered matching active criteria codes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creator Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedOrder ? '✏️ Modify Factory Manufacturing Order' : '🛒 Register Fresh Factory Order'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Order Log unique ID</label>
                  <input
                    type="text"
                    required
                    value={formOno}
                    onChange={(e) => setFormOno(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Partner Dealer Allocation *</label>
                  <select
                    value={formDealer}
                    onChange={(e) => setFormDealer(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="">— Select Partner —</option>
                    {dealers.map(d => (
                      <option key={d.id} value={d.name}>{d.name} ({d.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">End Consumer Customer name</label>
                  <input
                    type="text"
                    value={formCustomer}
                    onChange={(e) => setFormCustomer(e.target.value)}
                    placeholder="Kamal Agencies Ltd"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Manufacturing Model *</label>
                  <select
                    value={formProduct}
                    onChange={(e) => {
                      setFormProduct(e.target.value);
                      const pr = products.find(p => p.name === e.target.value);
                      if (pr) {
                        const qtyVal = Number(formQty) || 10;
                        setFormAmount((pr.price * qtyVal).toString());
                      }
                    }}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="">— Select Pump Model —</option>
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Ordered Quantity Units</label>
                  <input
                    type="number"
                    required
                    value={formQty}
                    onChange={(e) => {
                      setFormQty(e.target.value);
                      const pr = products.find(p => p.name === formProduct);
                      if (pr) {
                        setFormAmount((pr.price * (Number(e.target.value) || 0)).toString());
                      }
                    }}
                    placeholder="10"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Overall Amount Rate (₹)</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="150000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Order Placement Date</label>
                  <input
                    type="date"
                    required
                    value={formOrderDate}
                    onChange={(e) => setFormOrderDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Est Delivery Deadline Date</label>
                  <input
                    type="date"
                    value={formDeliveryDate}
                    onChange={(e) => setFormDeliveryDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Urgency Priority Status</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="High">🔴 HIGH PRIOR — Expedited</option>
                    <option value="Medium">🟡 MEDIUM PRIOR — Standalone</option>
                    <option value="Low">🟢 LOW PRIOR — Backlog</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Workflow Status Progress</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-amber-400"
                  >
                    <option value="Pending">Queue Pending Verification</option>
                    <option value="Production">Internal Factory Assembly</option>
                    <option value="Dispatch">On Dispatch/Freight Line</option>
                    <option value="Delivered">Completed/Delivered ✅</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Internal Manufacturing specifications</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Specify motor winding parameters, pump staging models or custom guidelines code..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-20 resize-none"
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
                  Save Active Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
