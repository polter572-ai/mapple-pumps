import React, { useState, useEffect } from 'react';
import { Quotation, Product, Dealer } from '../types';
import { api } from '../api';
import { Edit, Trash2, Plus, Calendar, FileText } from 'lucide-react';

interface QuotationsSectionProps {
  quotations: Quotation[];
  products: Product[];
  dealers: Dealer[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function QuotationsSection({
  quotations,
  products,
  dealers,
  onRefresh,
  onShowToast
}: QuotationsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);

  // Form Fields
  const [formQuoteNo, setFormQuoteNo] = useState('');
  const [formCustomer, setFormCustomer] = useState('');
  const [formDealer, setFormDealer] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formQty, setFormQty] = useState(1);
  const [formRate, setFormRate] = useState(0);
  const [formDiscount, setFormDiscount] = useState(0);
  const [formTax, setFormTax] = useState(18);
  const [formSubtotal, setFormSubtotal] = useState(0);
  const [formTotal, setFormTotal] = useState(0);
  const [formDate, setFormDate] = useState('');
  const [formValidTill, setFormValidTill] = useState('');
  const [formTerms, setFormTerms] = useState('30 days payment term');
  const [formStatus, setFormStatus] = useState<'Pending' | 'Sent' | 'Approved' | 'Rejected'>('Pending');
  const [formNotes, setFormNotes] = useState('');

  // Handle Dynamic Calculations
  useEffect(() => {
    const sub = formQty * formRate * (1 - formDiscount / 100);
    const tot = sub * (1 + formTax / 100);
    setFormSubtotal(Math.round(sub));
    setFormTotal(Math.round(tot));
  }, [formQty, formRate, formDiscount, formTax]);

  const handleProductChange = (name: string) => {
    setFormProduct(name);
    const p = products.find(prod => prod.name === name);
    if (p) {
      setFormRate(p.price);
    }
  };

  const handleOpenModal = (q?: Quotation) => {
    if (q) {
      setSelectedQuotation(q);
      setFormQuoteNo(q.quote_no || q.qno || '');
      setFormCustomer(q.customer);
      setFormDealer(q.dealer || '');
      setFormProduct(q.product);
      setFormQty(q.qty);
      setFormRate(q.rate);
      setFormDiscount(q.discount);
      setFormTax(q.tax || 18);
      setFormDate(q.date);
      setFormValidTill(q.validTill);
      setFormTerms(q.terms);
      setFormStatus(q.status);
      setFormNotes(q.notes);
    } else {
      setSelectedQuotation(null);
      setFormQuoteNo(`QT-${1000 + quotations.length + 1}`);
      setFormCustomer('');
      setFormDealer(dealers[0]?.name || '');
      setFormProduct(products[0]?.name || '');
      setFormQty(1);
      setFormRate(products[0]?.price || 0);
      setFormDiscount(0);
      setFormTax(18);
      setFormDate(new Date().toISOString().split('T')[0]);
      setFormValidTill(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFormTerms('30 days net terms');
      setFormStatus('Pending');
      setFormNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomer || !formProduct) {
      onShowToast('Customer & Product are required fields', 'err');
      return;
    }

    const payload = {
      quote_no: formQuoteNo,
      qno: formQuoteNo,
      customer: formCustomer,
      dealer: formDealer,
      dealer_id: dealers.find(d => d.name === formDealer)?.id || 1,
      product: formProduct,
      qty: Number(formQty) || 1,
      rate: Number(formRate) || 0,
      discount: Number(formDiscount) || 0,
      tax: Number(formTax) || 18,
      amount: formTotal,
      total: formTotal,
      status: formStatus,
      date: formDate,
      validTill: formValidTill,
      terms: formTerms,
      notes: formNotes
    };

    try {
      if (selectedQuotation) {
        await api.updateQuotation(selectedQuotation.id, payload);
        onShowToast('Quotation modified successfully! 📋', 'ok');
      } else {
        await api.createQuotation(payload);
        onShowToast('Quotation successfully registered! ✅', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this Quotation and clear serials?')) {
      try {
        await api.deleteQuotation(id);
        onShowToast('Quotation deleted successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');

  const statusColors: Record<string, string> = {
    'Pending': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'Sent': 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
    'Approved': 'bg-green-500/10 text-green-400 border border-green-500/25',
    'Rejected': 'bg-red-500/10 text-red-400 border border-red-500/25'
  };

  return (
    <div className="space-y-6">
      {/* Title Controls */}
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-5 h-5 text-blue-400" /> Quotations Billing Pipeline
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Track deals estimates before sales execution</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Create Bill Quotation
        </button>
      </div>

      {/* Grid List displaying Estimates */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Est Invoice No</th>
                <th className="p-4">Customer Entity</th>
                <th className="p-4">Assigned Dealer</th>
                <th className="p-4">Products Selected</th>
                <th className="p-4">Bill Parameters</th>
                <th className="p-4">Discount %</th>
                <th className="p-4">Tax %</th>
                <th className="p-4">Grand Total</th>
                <th className="p-4">Due Schedule</th>
                <th className="p-4">Verification Check</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {quotations.map(q => (
                <tr key={q.id} className="hover:bg-crm-bg-item/40 transition">
                  <td className="p-4 font-mono font-extrabold text-white text-sm">
                    {q.quote_no || q.qno || '—'}
                  </td>
                  <td className="p-4 font-extrabold text-white">{q.customer}</td>
                  <td className="p-4 text-crm-text-muted font-semibold">{q.dealer || '—'}</td>
                  <td className="p-4 font-semibold text-white">{q.product}</td>
                  <td className="p-4 font-mono text-crm-text-muted">
                    {q.qty} pcs @ {fmt(q.rate)}
                  </td>
                  <td className="p-4 font-mono font-bold text-amber-500">{q.discount}%</td>
                  <td className="p-4 font-mono text-crm-text-muted">{q.tax || 18}%</td>
                  <td className="p-4 font-mono text-green-400 font-extrabold text-sm">
                    {fmt(q.total || q.amount || 0)}
                  </td>
                  <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Until {q.validTill || '—'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${statusColors[q.status]}`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(q)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                        title="Edit Quote"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(q.id)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                        title="Delete Quote"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {quotations.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    No estimate bills are saved. Click Create Bill to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Estimations creation and modifications overlay modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedQuotation ? '✏️ Modify Quotation Parameters' : '📋 Create Quotation Proposal'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white font-bold text-lg">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Quotation Proposal ID</label>
                  <input
                    type="text"
                    required
                    value={formQuoteNo}
                    onChange={(e) => setFormQuoteNo(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate Client/Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={formCustomer}
                    onChange={(e) => setFormCustomer(e.target.value)}
                    placeholder="E.g., Kamal Pumps House"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Partner Dealer Allocation</label>
                  <select
                    value={formDealer}
                    onChange={(e) => setFormDealer(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="">— Select Dealer —</option>
                    {dealers.map(d => (
                      <option key={d.id} value={d.name}>{d.name} ({d.city})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Manufacturing Product Model</label>
                  <select
                    value={formProduct}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name} — ({p.sku})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Quantity count</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formQty.toString()}
                    onChange={(e) => setFormQty(Number(e.target.value) || 1)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Standard Selling Price Rate (₹)</label>
                  <input
                    type="number"
                    required
                    value={formRate.toString()}
                    onChange={(e) => setFormRate(Number(e.target.value) || 0)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Discount Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formDiscount.toString()}
                    onChange={(e) => setFormDiscount(Number(e.target.value) || 0)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Applicable HSN SGST/CGST Tax (%)</label>
                  <input
                    type="number"
                    value={formTax.toString()}
                    onChange={(e) => setFormTax(Number(e.target.value) || 18)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none font-mono focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Post-Discount Subtotal (₹)</label>
                  <input
                    type="text"
                    readOnly
                    value={fmt(formSubtotal)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-blue-400 font-mono font-bold outline-none cursor-default"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Tax-Inclusive Total (₹)</label>
                  <input
                    type="text"
                    readOnly
                    value={fmt(formTotal)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-green-400 font-mono font-bold outline-none cursor-default"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Quote Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Proposal Validity Till Date</label>
                  <input
                    type="date"
                    value={formValidTill}
                    onChange={(e) => setFormValidTill(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Invoice Proposal Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-blue-400"
                  >
                    <option value="Pending">Estimates Pending Verification</option>
                    <option value="Sent">Sent proposal to Client</option>
                    <option value="Approved">Proposal Accepted / Approved ✅</option>
                    <option value="Rejected">Proposal Refused / Rejected ⛔</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Invoicing Credit Payment Terms</label>
                  <input
                    type="text"
                    value={formTerms}
                    onChange={(e) => setFormTerms(e.target.value)}
                    placeholder="30 days payment net terms"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Explanatory Notes / Specifications</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Insert detailed terms of agreement here..."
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
                  Save Proposal Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
