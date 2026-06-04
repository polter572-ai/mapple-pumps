import React, { useState } from 'react';
import { Payment, Dealer } from '../types';
import { api } from '../api';
import { Search, Plus, Edit, Trash2, CreditCard } from 'lucide-react';

interface PaymentsSectionProps {
  payments: Payment[];
  dealers: Dealer[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function PaymentsSection({
  payments,
  dealers,
  onRefresh,
  onShowToast
}: PaymentsSectionProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Form Fields
  const [formPno, setFormPno] = useState('');
  const [formDealer, setFormDealer] = useState('');
  const [formOrderId, setFormOrderId] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formMode, setFormMode] = useState('NEFT');
  const [formRef, setFormRef] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formStatus, setFormStatus] = useState<'Pending' | 'Received' | 'Overdue'>('Pending');
  const [formNotes, setFormNotes] = useState('');

  const filteredPayments = payments.filter(p =>
    p.pno.toLowerCase().includes(search.toLowerCase()) ||
    p.dealer.toLowerCase().includes(search.toLowerCase()) ||
    (p.orderId && p.orderId.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenModal = (pay?: Payment) => {
    if (pay) {
      setSelectedPayment(pay);
      setFormPno(pay.pno || pay.payment_no || '');
      setFormDealer(pay.dealer);
      setFormOrderId(pay.orderId || '');
      setFormAmount(pay.amount.toString());
      setFormMode(pay.mode || 'NEFT');
      setFormRef(pay.ref || '');
      setFormDate(pay.date);
      setFormDueDate(pay.due_date || '');
      setFormStatus(pay.status);
      setFormNotes(pay.notes);
    } else {
      setSelectedPayment(null);
      setFormPno(`PAY-${1000 + payments.length + 1}`);
      setFormDealer(dealers[0]?.name || '');
      setFormOrderId('');
      setFormAmount('');
      setFormMode('NEFT');
      setFormRef('');
      setFormDate(new Date().toISOString().split('T')[0]);
      setFormDueDate(new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFormStatus('Pending');
      setFormNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDealer || !formAmount) {
      onShowToast('Dealer & Amount are required fields', 'err');
      return;
    }

    const payload = {
      pno: formPno,
      payment_no: formPno,
      dealer: formDealer,
      dealer_id: dealers.find(d => d.name === formDealer)?.id || 1,
      orderId: formOrderId,
      amount: Number(formAmount) || 0,
      mode: formMode,
      ref: formRef,
      date: formDate,
      due_date: formDueDate,
      status: formStatus,
      notes: formNotes
    };

    try {
      if (selectedPayment) {
        await api.updatePayment(selectedPayment.id, payload);
        onShowToast('Payment ledger modified successfully! ✅', 'ok');
      } else {
        await api.createPayment(payload);
        onShowToast('New payment transaction registered! 💳', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Erase this payment ledger receipt permanently?')) {
      try {
        await api.deletePayment(id);
        onShowToast('Payment receipt removed successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');

  const statusColors: Record<string, string> = {
    'Pending': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'Received': 'bg-green-500/10 text-green-400 border border-green-500/25',
    'Overdue': 'bg-red-500/10 text-red-400 border border-red-500/25'
  };

  return (
    <div className="space-y-6">
      {/* Title Controls */}
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <CreditCard className="w-5 h-5 text-blue-400" /> Account Payments Ledger
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Observe clearances, credits, UPI entries and overdue</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Record Bill payment
        </button>
      </div>

      {/* Grid representing payment log */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Payment Receipt</th>
                <th className="p-4">Dealer Payer</th>
                <th className="p-4">linked Factory Order</th>
                <th className="p-4">Amount Paid</th>
                <th className="p-4">Clearing Mode</th>
                <th className="p-4">NEFT/Cheque Ref No</th>
                <th className="p-4">Receipt Date</th>
                <th className="p-4">Status Check</th>
                <th className="p-4">Details Notes</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {filteredPayments.map(p => (
                <tr key={p.id} className="hover:bg-crm-bg-item/40 transition pb-4">
                  <td className="p-4 font-mono font-extrabold text-white text-sm">
                    {p.pno || p.payment_no || '—'}
                  </td>
                  <td className="p-4 text-white font-extrabold">{p.dealer}</td>
                  <td className="p-4 font-mono font-bold text-crm-text-muted">{p.orderId || '—'}</td>
                  <td className="p-4 font-mono text-green-400 font-extrabold text-sm">{fmt(p.amount)}</td>
                  <td className="p-4">
                    <span className="text-[10px] bg-crm-bg-deep border border-crm-border px-2.5 py-0.5 rounded text-white font-bold uppercase tracking-wider">
                      {p.mode}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-crm-text-muted font-bold">{p.ref || '—'}</td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">{p.date}</td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5 rounded uppercase ${statusColors[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-crm-text-muted italic">{p.notes || '—'}</td>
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
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    No payment ledgers recorded.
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
                {selectedPayment ? '✏️ Configure Payment Transaction Ledger' : '💳 Log Incoming Payment Entry'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Receipt voucher ID</label>
                  <input
                    type="text"
                    required
                    value={formPno}
                    onChange={(e) => setFormPno(e.target.value)}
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
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Linked Factory Order ID</label>
                  <input
                    type="text"
                    value={formOrderId}
                    onChange={(e) => setFormOrderId(e.target.value)}
                    placeholder="E.g., ORD-1002"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Amount Paid (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="250000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Clearing Mode Channel</label>
                  <select
                    value={formMode}
                    onChange={(e) => setFormMode(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="NEFT">NEFT National Transfer</option>
                    <option value="RTGS">RTGS Realtime Transfer</option>
                    <option value="Cheque">Physical Cheque Book Entry</option>
                    <option value="UPI">UPI Digital Payment</option>
                    <option value="Cash">Physical Cash Handover</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Transaction reference/Ref No</label>
                  <input
                    type="text"
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    placeholder="E.g., NEFT99228833"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Receipt Payment Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Estimated Deadline/Expiry Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Voucher clearance Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-amber-400"
                  >
                    <option value="Pending">Payment Pending Clearance</option>
                    <option value="Received">Voucher Cleared / Received ✅</option>
                    <option value="Overdue">Voucher Overdue / Red Flagged 🔴</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Additional accounting notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Specify bank branch codes, credit installments references or custom logs..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-20 resize-none"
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
                  Save Payment Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
