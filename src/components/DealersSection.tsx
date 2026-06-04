import React, { useState } from 'react';
import { Dealer } from '../types';
import { api } from '../api';
import { Search, Plus, Edit, Trash2, ShieldAlert, CheckCircle, MapPin, Milestone } from 'lucide-react';

interface DealersSectionProps {
  dealers: Dealer[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function DealersSection({ dealers, onRefresh, onShowToast }: DealersSectionProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formZone, setFormZone] = useState('North');
  const [formGstin, setFormGstin] = useState('');
  const [formCreditLimit, setFormCreditLimit] = useState('');
  const [formBalance, setFormBalance] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formJoinDate, setFormJoinDate] = useState('');

  const filteredDealers = dealers.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.city.toLowerCase().includes(search.toLowerCase()) ||
    d.contact.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenModal = (dealer?: Dealer) => {
    if (dealer) {
      setSelectedDealer(dealer);
      setFormName(dealer.name);
      setFormContact(dealer.contact);
      setFormPhone(dealer.phone);
      setFormEmail(dealer.email);
      setFormCity(dealer.city);
      setFormState(dealer.state);
      setFormZone(dealer.zone);
      setFormGstin(dealer.gstin);
      setFormCreditLimit(dealer.creditLimit.toString());
      setFormBalance(dealer.balance.toString());
      setFormStatus(dealer.status);
      setFormJoinDate(dealer.joinDate);
    } else {
      setSelectedDealer(null);
      setFormName('');
      setFormContact('');
      setFormPhone('');
      setFormEmail('');
      setFormCity('');
      setFormState('');
      setFormZone('North');
      setFormGstin('');
      setFormCreditLimit('200000');
      setFormBalance('0');
      setFormStatus('Active');
      setFormJoinDate(new Date().toISOString().split('T')[0]);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) {
      onShowToast('Dealer Corporate Name is required', 'err');
      return;
    }

    const payload = {
      name: formName,
      contact: formContact,
      phone: formPhone,
      email: formEmail,
      city: formCity,
      state: formState,
      zone: formZone,
      gstin: formGstin,
      creditLimit: Number(formCreditLimit) || 0,
      balance: Number(formBalance) || 0,
      status: formStatus,
      joinDate: formJoinDate
    };

    try {
      if (selectedDealer) {
        await api.updateDealer(selectedDealer.id, payload);
        onShowToast('Dealer profile updated! ✅', 'ok');
      } else {
        await api.createDealer(payload);
        onShowToast('Dealer registered successfully! 🏪', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error saving dealer', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this dealer and remove tracking code?')) {
      try {
        await api.deleteDealer(id);
        onShowToast('Dealer profile deleted', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const totalCredit = dealers.reduce((a, b) => a + b.creditLimit, 0);
  const totalBalance = dealers.reduce((a, b) => a + b.balance, 0);

  return (
    <div className="space-y-6">
      {/* Dynamic Header Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-crm-bg-card border border-crm-border rounded-xl p-4">
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-white">{dealers.length}</div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Dealer Outlets</div>
        </div>
        <div className="p-2 md:border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-green-400">
            {dealers.filter(d => d.status === 'Active').length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Active Outlets</div>
        </div>
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-blue-400">
            ₹{(totalCredit / 100000).toFixed(1)}L
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Total Credit Limit Issued</div>
        </div>
        <div className="p-2 text-center">
          <div className="text-xl font-bold font-mono text-red-400">
            ₹{(totalBalance / 100000).toFixed(1)}L
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Outstanding Balance</div>
        </div>
      </div>

      {/* Control panel */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
          <input
            type="text"
            placeholder="Search dealers, contact person or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-crm-bg-card border border-crm-border rounded-lg py-2 pl-10 pr-4 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 w-full sm:w-auto justify-center transition-all duration-200"
        >
          <Plus className="w-4 h-4" /> Add Partner Dealer
        </button>
      </div>

      {/* Dealers Inventory Grid */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider">
                <th className="p-4">Dealer Name / Contact</th>
                <th className="p-4">Contact Gateway</th>
                <th className="p-4">Location Zone</th>
                <th className="p-4">Tax GSTIN</th>
                <th className="p-4">Credit Limit</th>
                <th className="p-4">Outstanding Balance</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {filteredDealers.map(d => (
                <tr key={d.id} className="hover:bg-crm-bg-item/40 transition-colors">
                  <td className="p-4">
                    <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                      <Milestone className="w-3.5 h-3.5 text-blue-400" /> {d.name}
                    </div>
                    <div className="text-[10px] text-crm-text-muted mt-1 font-semibold">{d.contact}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-mono text-crm-text-primary font-semibold">{d.phone}</div>
                    <div className="text-[10px] text-crm-text-dark font-semibold mt-0.5">{d.email}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-white font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-crm-text-muted" /> {d.city}, {d.state}
                    </div>
                    <div className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 mt-1 rounded w-fit uppercase font-bold text-[8px]">
                      {d.zone} Zone
                    </div>
                  </td>
                  <td className="p-4 font-mono text-crm-text-muted font-bold tracking-wider">
                    {d.gstin || '—'}
                  </td>
                  <td className="p-4 font-mono text-green-400 font-extrabold">
                    ₹{d.creditLimit ? d.creditLimit.toLocaleString('en-IN') : '0'}
                  </td>
                  <td className="p-4 font-mono">
                    <span className={`font-extrabold ${d.balance > 0 ? 'text-red-400' : 'text-crm-text-dark'}`}>
                      ₹{d.balance ? d.balance.toLocaleString('en-IN') : '0'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                      d.status === 'Active'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/25'
                        : 'bg-crm-border-light text-crm-text-muted'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleOpenModal(d)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                        title="Edit Dealer Profile"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                        title="Remove Dealer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDealers.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    🔍 No partners are matching your search profile.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal Popup */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedDealer ? '✏️ Modify Dealer Corporate Profile' : '🏪 Register Partner Dealer'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Dealer Corporate Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="E.g., ABC Traders Ltd"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Primary Contact Person</label>
                  <input
                    type="text"
                    value={formContact}
                    onChange={(e) => setFormContact(e.target.value)}
                    placeholder="E.g., Suresh Rao"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Direct Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="98765 44332"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Primary Email ID</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="office@traders.com"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">City Profile</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">State Territory</label>
                  <input
                    type="text"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Geographical Zone</label>
                  <select
                    value={formZone}
                    onChange={(e) => setFormZone(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="North">North India</option>
                    <option value="South">South India</option>
                    <option value="East">East India</option>
                    <option value="West">West India</option>
                    <option value="Central">Central India</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate GSTIN Code</label>
                  <input
                    type="text"
                    value={formGstin}
                    onChange={(e) => setFormGstin(e.target.value)}
                    placeholder="27AAAAA0000A1Z5"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Credit Limit Issued (₹)</label>
                  <input
                    type="number"
                    value={formCreditLimit}
                    onChange={(e) => setFormCreditLimit(e.target.value)}
                    placeholder="500000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Outstanding Debit Balance (₹)</label>
                  <input
                    type="number"
                    value={formBalance}
                    onChange={(e) => setFormBalance(e.target.value)}
                    placeholder="0"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Operations Access Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active Outlet Permission</option>
                    <option value="Inactive">Suspended / Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Registration Joining Date</label>
                  <input
                    type="date"
                    value={formJoinDate}
                    onChange={(e) => setFormJoinDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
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
                  Save Partner Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
