import React, { useState } from 'react';
import { Expense } from '../types';
import { api } from '../api';
import { Plus, Edit, Trash2, Tag, Calendar, Wallet } from 'lucide-react';

interface ExpensesSectionProps {
  expenses: Expense[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function ExpensesSection({ expenses, onRefresh, onShowToast }: ExpensesSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  // Form Fields
  const [formCategory, setFormCategory] = useState('Transport');
  const [formAmount, setFormAmount] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formPayMode, setFormPayMode] = useState('Cash');
  const [formRef, setFormRef] = useState('');
  const [formStatus, setFormStatus] = useState<'Paid' | 'Pending'>('Paid');

  const handleOpenModal = (exp?: Expense) => {
    if (exp) {
      setSelectedExpense(exp);
      setFormCategory(exp.category);
      setFormAmount(exp.amount.toString());
      setFormDescription(exp.description || exp.remarks || '');
      setFormDate(exp.date || exp.expense_date || '');
      setFormPayMode(exp.payMode || 'Cash');
      setFormRef(exp.ref || '');
      setFormStatus(exp.status);
    } else {
      setSelectedExpense(null);
      setFormCategory('Transport');
      setFormAmount('');
      setFormDescription('');
      setFormDate(new Date().toISOString().split('T')[0]);
      setFormPayMode('Cash');
      setFormRef('');
      setFormStatus('Paid');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDescription || !formAmount) {
      onShowToast('Description and Amount are required fields', 'err');
      return;
    }

    const payload = {
      category: formCategory,
      amount: Number(formAmount) || 0,
      description: formDescription,
      title: formDescription,
      remarks: formDescription,
      date: formDate,
      expense_date: formDate,
      payMode: formPayMode,
      ref: formRef,
      status: formStatus
    };

    try {
      if (selectedExpense) {
        await api.updateExpense(selectedExpense.id, payload);
        onShowToast('Expense entry modified successfully! ✅', 'ok');
      } else {
        await api.createExpense(payload);
        onShowToast('New expense logged in accounting book! 💸', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Erase this expense ledger entry permanently?')) {
      try {
        await api.deleteExpense(id);
        onShowToast('Expense deleted successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');
  const totalExpenses = expenses.reduce((a, b) => a + b.amount, 0);

  return (
    <div className="space-y-6">
      {/* Title Panel */}
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Wallet className="w-5 h-5 text-blue-400" /> Executive Expenses Book
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Log utility costs, freight transport, and raw materials purchase</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="border border-crm-border bg-crm-bg-deep px-3 py-1.5 rounded-lg text-right font-mono">
            <span className="text-[10px] text-crm-text-muted font-bold block uppercase tracking-wide">Total Outflow</span>
            <span className="text-red-400 font-extrabold">{fmt(totalExpenses)}</span>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" /> Log Fresh Expense
          </button>
        </div>
      </div>

      {/* Grid representing expense table */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Categorized flow</th>
                <th className="p-4">Extended Description</th>
                <th className="p-4">Paid Outflow Amount</th>
                <th className="p-4">Incurred Date</th>
                <th className="p-4">Payment Mode</th>
                <th className="p-4">Transaction invoice ref</th>
                <th className="p-4">Settled Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {expenses.map(e => (
                <tr key={e.id} className="hover:bg-crm-bg-item/40 transition">
                  <td className="p-4">
                    <span className="text-[10px] bg-crm-bg-deep border border-crm-border px-2.5 py-0.5 rounded text-white font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
                      <Tag className="w-3 h-3 text-amber-500" /> {e.category}
                    </span>
                  </td>
                  <td className="p-4 text-white font-extrabold pr-8 max-w-xs">{e.description || e.remarks || '—'}</td>
                  <td className="p-4 font-mono text-red-400 font-extrabold text-sm">{fmt(e.amount)}</td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {e.date || e.expense_date || '—'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] bg-crm-bg-deep border border-crm-border px-2.5 py-0.5 rounded text-crm-text-muted font-bold uppercase">
                      {e.payMode}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-crm-text-muted font-extrabold uppercase">{e.ref || '—'}</td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5 rounded uppercase ${
                      e.status === 'Paid'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/25'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(e)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    No outward expenses written in active registers.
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
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[95vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedExpense ? '✏️ Configure Outward Expense ledger' : '💸 Log Outward Business Expense'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Transport">Freight / Transport Costs</option>
                    <option value="Raw Material">Raw Steel/Copper Material Purchases</option>
                    <option value="Utilities">Factory Electricity / Water Bills</option>
                    <option value="Labour">Labour overtime / wages</option>
                    <option value="Marketing">Marketing / Advertising ads</option>
                    <option value="Admin">Administrative office supply</option>
                    <option value="Other">Other Miscellaneous items</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Outward Paid Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="35000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Incurred Cost Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Settlement channel</label>
                  <select
                    value={formPayMode}
                    onChange={(e) => setFormPayMode(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Cash">Physical Cash Settlement</option>
                    <option value="NEFT">NEFT National Bank Clearance</option>
                    <option value="Online">UPI / Digital Net-Banking</option>
                    <option value="Cheque">Corporate Bank Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Transaction check invoice reference</label>
                  <input
                    type="text"
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    placeholder="E.g., EB991100"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Settlement payment Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-green-400"
                  >
                    <option value="Paid">Fully Paid & Cleared ✅</option>
                    <option value="Pending">Invoice Pending verification ⏳</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Detailed expenditure description *</label>
                <textarea
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Specify details: copper wiring reels, office electricity bill payment, etc..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-20 resize-none animate-pulse"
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
                  Save Expense Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
