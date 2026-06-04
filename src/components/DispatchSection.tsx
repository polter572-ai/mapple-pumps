import React, { useState } from 'react';
import { Dispatch, Dealer, Order } from '../types';
import { api } from '../api';
import { Plus, Edit, Trash2, Calendar, Truck } from 'lucide-react';

interface DispatchSectionProps {
  dispatch: Dispatch[];
  dealers: Dealer[];
  orders: Order[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function DispatchSection({
  dispatch,
  dealers,
  orders,
  onRefresh,
  onShowToast
}: DispatchSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState<Dispatch | null>(null);

  // Form Fields
  const [formDno, setFormDno] = useState('');
  const [formOrderId, setFormOrderId] = useState('');
  const [formDealer, setFormDealer] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formVehicle, setFormVehicle] = useState('');
  const [formDriver, setFormDriver] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDispatchDate, setFormDispatchDate] = useState('');
  const [formEtaDate, setFormEtaDate] = useState('');
  const [formStatus, setFormStatus] = useState<'In Transit' | 'Delivered' | 'Cancelled'>('In Transit');
  const [formNotes, setFormNotes] = useState('');
  const [formTransportName, setFormTransportName] = useState('');
  const [formLrNo, setFormLrNo] = useState('');

  const handleOpenModal = (disp?: Dispatch) => {
    if (disp) {
      setSelectedDispatch(disp);
      setFormDno(disp.dno);
      setFormOrderId(disp.orderId);
      setFormDealer(disp.dealer);
      setFormProduct(disp.product);
      setFormQty(disp.qty.toString());
      setFormVehicle(disp.vehicle);
      setFormDriver(disp.driver);
      setFormPhone(disp.phone);
      setFormDispatchDate(disp.dispatchDate || disp.dispatch_date || '');
      setFormEtaDate(disp.etaDate);
      setFormStatus(disp.status);
      setFormNotes(disp.notes);
      setFormTransportName(disp.transport_name || '');
      setFormLrNo(disp.lr_no || '');
    } else {
      setSelectedDispatch(null);
      setFormDno(`DSP-${1000 + dispatch.length + 1}`);
      setFormOrderId(orders[0]?.ono || '');
      setFormDealer(dealers[0]?.name || '');
      setFormProduct(orders[0]?.product || '');
      setFormQty(orders[0]?.qty.toString() || '10');
      setFormVehicle('');
      setFormDriver('');
      setFormPhone('');
      setFormDispatchDate(new Date().toISOString().split('T')[0]);
      setFormEtaDate(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFormStatus('In Transit');
      setFormNotes('');
      setFormTransportName('');
      setFormLrNo('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formOrderId || !formDealer || !formProduct) {
      onShowToast('Order ID, Dealer & Product are required', 'err');
      return;
    }

    const payload = {
      dno: formDno,
      orderId: formOrderId,
      order_id: orders.find(o => o.ono === formOrderId)?.id || 1,
      dealer: formDealer,
      product: formProduct,
      qty: Number(formQty) || 0,
      vehicle: formVehicle,
      driver: formDriver,
      phone: formPhone,
      dispatchDate: formDispatchDate,
      dispatch_date: formDispatchDate,
      etaDate: formEtaDate,
      status: formStatus,
      notes: formNotes,
      transport_name: formTransportName,
      lr_no: formLrNo
    };

    try {
      if (selectedDispatch) {
        await api.updateDispatch(selectedDispatch.id, payload);
        onShowToast('Dispatch updated successfully! 🚚', 'ok');
      } else {
        await api.createDispatch(payload);
        onShowToast('New dispatch consignment logged in transit! ✅', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this dispatch transit record?')) {
      try {
        await api.deleteDispatch(id);
        onShowToast('Dispatch removed from registry', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const statusColors: Record<string, string> = {
    'In Transit': 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
    'Delivered': 'bg-green-500/10 text-green-400 border border-green-500/20',
    'Cancelled': 'bg-red-500/10 text-red-400 border border-red-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Title Panel */}
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Truck className="w-5 h-5 text-blue-400" /> Dispatch Consignment Log
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Track transportation, vehicles, drivers and ETAs</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Ship Consignment
        </button>
      </div>

      {/* Grid List displaying Estimates */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Dispatch cons ID</th>
                <th className="p-4">Linked Order</th>
                <th className="p-4">Partner Dealer</th>
                <th className="p-4">Product Consolved</th>
                <th className="p-4">Consolved Qty</th>
                <th className="p-4">Vehicle No</th>
                <th className="p-4">Transport/Driver</th>
                <th className="p-4">Dispatch Date</th>
                <th className="p-4">Est Target ETA</th>
                <th className="p-4">Transit Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {dispatch.map(d => (
                <tr key={d.id} className="hover:bg-crm-bg-item/40 transition">
                  <td className="p-4 font-mono font-extrabold text-white text-sm">
                    {d.dno}
                  </td>
                  <td className="p-4 font-mono text-crm-text-muted font-bold">{d.orderId}</td>
                  <td className="p-4 text-white font-extrabold">{d.dealer}</td>
                  <td className="p-4 text-white font-semibold">{d.product}</td>
                  <td className="p-4 font-mono font-bold text-cyan-400">{d.qty} Units</td>
                  <td className="p-4 font-mono font-bold text-white uppercase tracking-wider">{d.vehicle}</td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{d.driver}</div>
                    <div className="text-[10px] font-mono text-crm-text-muted mt-0.5">{d.phone}</div>
                  </td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                    {d.dispatchDate || d.dispatch_date || '—'}
                  </td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {d.etaDate || '—'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5 rounded uppercase ${statusColors[d.status]}`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(d)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {dispatch.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    No dispatches listed in active transit pipeline.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal Popup */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedDispatch ? '✏️ Configure Dispatch Parameters' : '🚚 Register Consignment Dispatch'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white font-bold text-lg">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Dispatch ID</label>
                  <input
                    type="text"
                    required
                    value={formDno}
                    onChange={(e) => setFormDno(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2 font-mono">Linked Factory Order *</label>
                  <select
                    value={formOrderId}
                    onChange={(e) => {
                      setFormOrderId(e.target.value);
                      const oFound = orders.find(o => o.ono === e.target.value);
                      if (oFound) {
                        setFormDealer(oFound.dealer);
                        setFormProduct(oFound.product);
                        setFormQty(oFound.qty.toString());
                      }
                    }}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="">— Select Order —</option>
                    {orders.filter(o => o.status !== 'Delivered').map(o => (
                      <option key={o.id} value={o.ono}>{o.ono} ({o.dealer})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Allocated Dealer</label>
                  <input
                    type="text"
                    readOnly
                    value={formDealer}
                    className="w-full bg-crm-bg-deep border border-crm-border rounded-lg py-2 px-3 text-xs text-crm-text-muted outline-none cursor-default font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Model Shipped</label>
                  <input
                    type="text"
                    readOnly
                    value={formProduct}
                    className="w-full bg-crm-bg-deep border border-crm-border rounded-lg py-2 px-3 text-xs text-crm-text-muted outline-none cursor-default font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Shipped Quantity Units</label>
                  <input
                    type="number"
                    required
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Freight vehicle No</label>
                  <input
                    type="text"
                    required
                    value={formVehicle}
                    onChange={(e) => setFormVehicle(e.target.value)}
                    placeholder="E.g., RJ14 GA 8877"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Driver Name</label>
                  <input
                    type="text"
                    required
                    value={formDriver}
                    onChange={(e) => setFormDriver(e.target.value)}
                    placeholder="Sohan Lal"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Driver Contact mobile No</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="99887 66554"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Freight Service/Transport Name</label>
                  <input
                    type="text"
                    value={formTransportName}
                    onChange={(e) => setFormTransportName(e.target.value)}
                    placeholder="Express Cargo Services"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">LR Consignment Bill No</label>
                  <input
                    type="text"
                    value={formLrNo}
                    onChange={(e) => setFormLrNo(e.target.value)}
                    placeholder="LR-009988"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Actual Dispatch Date</label>
                  <input
                    type="date"
                    required
                    value={formDispatchDate}
                    onChange={(e) => setFormDispatchDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Est Destination Target ETA</label>
                  <input
                    type="date"
                    value={formEtaDate}
                    onChange={(e) => setFormEtaDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Consignment Transit Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-cyan-400"
                  >
                    <option value="In Transit">Consignment Out in Transit</option>
                    <option value="Delivered">Successfully Delivered ✅</option>
                    <option value="Cancelled">Consignment Cancelled ⛔</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Additional dispatch details</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Specify transit stops, octroi parameters or additional guidelines..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-2 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-20 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-crm-border flex justify-end gap-3 font-semibold">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border-light text-crm-text-muted text-xs px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-5 py-2 rounded-lg transition-all"
                >
                  Save Dispatch Consignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
