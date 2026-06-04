import React, { useState } from 'react';
import { Lead } from '../types';
import { api } from '../api';
import { Search, Plus, Edit, Trash2, Eye, Calendar, User, Globe, DollarSign } from 'lucide-react';

interface LeadsSectionProps {
  leads: Lead[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function LeadsSection({ leads, onRefresh, onShowToast }: LeadsSectionProps) {
  // Navigation & Filter Tabs
  const [activeTab, setActiveTab] = useState<'list' | 'pipeline'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal Status State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewLead, setViewLead] = useState<Lead | null>(null);

  // Form Field States
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formSource, setFormSource] = useState('Website');
  const [formStatus, setFormStatus] = useState<'New' | 'Contacted' | 'Follow Up' | 'Quotation' | 'Won' | 'Lost'>('New');
  const [formFollowup, setFormFollowup] = useState('');
  const [formAssignee, setFormAssignee] = useState('Admin');
  const [formNotes, setFormNotes] = useState('');

  // Status badges mapping
  const statusesList: ('All' | 'New' | 'Contacted' | 'Follow Up' | 'Quotation' | 'Won' | 'Lost')[] = [
    'All', 'New', 'Contacted', 'Follow Up', 'Quotation', 'Won', 'Lost'
  ];

  const statusColors: Record<string, string> = {
    'New': 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
    'Contacted': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'Follow Up': 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25',
    'Quotation': 'bg-purple-500/10 text-purple-400 border border-purple-500/25',
    'Won': 'bg-green-500/10 text-green-400 border border-green-500/25',
    'Lost': 'bg-red-500/10 text-red-400 border border-red-500/25'
  };

  // Filter & Search Logic
  const filteredLeads = leads.filter(l => {
    const matchesSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase()) ||
      l.city.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenModal = (lead?: Lead) => {
    if (lead) {
      setSelectedLead(lead);
      setFormName(lead.name);
      setFormCompany(lead.company);
      setFormPhone(lead.phone);
      setFormEmail(lead.email);
      setFormCity(lead.city);
      setFormState(lead.state);
      setFormValue(lead.value.toString());
      setFormSource(lead.source);
      setFormStatus(lead.status);
      setFormFollowup(lead.followUp);
      setFormAssignee(lead.assignee);
      setFormNotes(lead.notes);
    } else {
      setSelectedLead(null);
      setFormName('');
      setFormCompany('');
      setFormPhone('');
      setFormEmail('');
      setFormCity('');
      setFormState('');
      setFormValue('');
      setFormSource('Website');
      setFormStatus('New');
      setFormFollowup('');
      setFormAssignee('Admin');
      setFormNotes('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone) {
      onShowToast('Name & Phone are required fields', 'err');
      return;
    }

    const payload = {
      name: formName,
      person: formName, // align both for compatibility
      company: formCompany,
      phone: formPhone,
      email: formEmail,
      city: formCity,
      state: formState,
      value: Number(formValue) || 0,
      source: formSource,
      status: formStatus,
      followUp: formFollowup,
      assignee: formAssignee,
      notes: formNotes
    };

    try {
      if (selectedLead) {
        await api.updateLead(selectedLead.id, payload);
        onShowToast('Lead updated successfully! ✅', 'ok');
      } else {
        await api.createLead(payload);
        onShowToast('New Lead created successfully! 🎯', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this lead permanently?')) {
      try {
        await api.deleteLead(id);
        onShowToast('Lead deleted successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting lead', 'err');
      }
    }
  };

  // Pipeline Grouping
  const pipelineStatuses: ('New' | 'Contacted' | 'Follow Up' | 'Quotation' | 'Won' | 'Lost')[] = [
    'New', 'Contacted', 'Follow Up', 'Quotation', 'Won', 'Lost'
  ];

  return (
    <div className="space-y-6">
      {/* Title & Stats Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-white">{leads.length}</div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Total Leads In Database</div>
        </div>
        <div className="p-2 md:border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-amber-400">
            {leads.filter(l => !['Won', 'Lost'].includes(l.status)).length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Active Deal Progress</div>
        </div>
        <div className="p-2 border-r border-crm-border text-center">
          <div className="text-xl font-bold font-mono text-green-400">
            {leads.filter(l => l.status === 'Won').length}
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Successfully Secured Deals</div>
        </div>
        <div className="p-2 text-center">
          <div className="text-xl font-bold font-mono text-blue-400">
            ₹{(leads.filter(l => l.status === 'Won').reduce((a, b) => a + b.value, 0) / 100000).toFixed(1)}L
          </div>
          <div className="text-[10px] text-crm-text-muted font-bold tracking-wider uppercase mt-1">Total Secured Profits</div>
        </div>
      </div>

      {/* View Tabs Selector */}
      <div className="flex border-b border-crm-border">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 text-xs font-black tracking-wider uppercase rounded-t-lg transition-all ${
            activeTab === 'list' ? 'text-blue-500 bg-blue-500/5 border-b-2 border-blue-500' : 'text-crm-text-muted hover:text-white'
          }`}
        >
          📋 Classic List Table
        </button>
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`px-4 py-2 text-xs font-black tracking-wider uppercase rounded-t-lg transition-all ${
            activeTab === 'pipeline' ? 'text-blue-500 bg-blue-500/5 border-b-2 border-blue-500' : 'text-crm-text-muted hover:text-white'
          }`}
        >
          🗂️ Interactive Operations Board
        </button>
      </div>

      {/* Operations Panel */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-1 gap-3 w-full sm:w-auto">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
            <input
              type="text"
              placeholder="Search leads name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-crm-bg-card border border-crm-border rounded-lg py-2 pl-10 pr-4 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-crm-bg-card border border-crm-border rounded-lg text-xs text-white px-3 py-2 outline-none focus:border-blue-500"
          >
            {statusesList.map(st => (
              <option key={st} value={st}>{st} Pipeline</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 w-full sm:w-auto justify-center transition-all duration-200"
        >
          <Plus className="w-4 h-4" /> Add Corporate Lead
        </button>
      </div>

      {/* Render Main Content */}
      {activeTab === 'list' ? (
        <div className="bg-crm-bg-card border border-crm-border rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider">
                  <th className="p-4">Corporate Lead Information</th>
                  <th className="p-4">Contact Details</th>
                  <th className="p-4">Source / Location</th>
                  <th className="p-4">Est Invoice Value</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Next Event Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
                {filteredLeads.map(l => (
                  <tr key={l.id} className="hover:bg-crm-bg-item/40 transition-colors">
                    <td className="p-4">
                      <div className="font-extrabold text-white text-sm">{l.name}</div>
                      <div className="text-[10px] text-crm-text-muted mt-1">{l.company || 'Private Entity'}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-mono text-crm-text-primary font-semibold">{l.phone}</div>
                      <div className="text-[10px] text-crm-text-dark font-semibold mt-0.5">{l.email || '—'}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-white font-semibold">{l.city || '—'}</div>
                      <div className="text-[10px] text-crm-text-muted mt-0.5">{l.state || 'Other State'}</div>
                    </td>
                    <td className="p-4">
                      <span className="text-green-400 font-extrabold font-mono text-sm">
                        ₹{(l.value || 0).toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${statusColors[l.status]}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                      {l.followUp ? (
                        <span className="flex items-center gap-1.5 text-blue-400 bg-blue-500/10 px-2 py-1 rounded w-fit">
                          <Calendar className="w-3.5 h-3.5" /> {l.followUp}
                        </span>
                      ) : (
                        <span className="text-crm-text-dark">No Follow-ups Schedule</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => setViewLead(l)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-blue-400 rounded transition-colors"
                          title="View complete details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenModal(l)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition-colors"
                          title="Modify details code"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(l.id)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition-colors"
                          title="Remove Lead"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center p-12 text-crm-text-muted font-medium bg-crm-bg-deep/20">
                      🔍 No pipeline lead matching criteria was found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Pipeline Kanban Board view */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-start overflow-x-auto pb-4">
          {pipelineStatuses.map(status => {
            const statusLeads = leads.filter(l => l.status === status);
            return (
              <div key={status} className="bg-crm-bg-card border border-crm-border rounded-xl min-w-[210px] flex-1">
                <div className="p-3 border-b border-crm-border flex justify-between items-center bg-crm-bg-deep rounded-t-xl">
                  <span className="text-xs font-extrabold text-white uppercase tracking-wider">{status}</span>
                  <span className="text-[10px] font-mono font-bold bg-crm-bg-card text-crm-text-muted px-2 py-0.5 rounded-full border border-crm-border-light">
                    {statusLeads.length}
                  </span>
                </div>
                <div className="p-2 space-y-2 max-h-[500px] overflow-y-auto min-h-[150px]">
                  {statusLeads.map(l => (
                    <div
                      key={l.id}
                      onClick={() => setViewLead(l)}
                      className="bg-crm-bg-deep hover:border-blue-500 hover:shadow-lg transition-all duration-150 rounded-lg p-3 border border-crm-border-light cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white line-clamp-1">{l.name}</div>
                      <div className="text-[10px] text-crm-text-muted mt-1 leading-tight line-clamp-1">{l.company}</div>
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-crm-border-light text-[10px]">
                        <span className="text-green-400 font-mono font-bold">₹{l.value.toLocaleString('en-IN')}</span>
                        <span className="text-crm-text-muted font-bold">{l.city}</span>
                      </div>
                    </div>
                  ))}
                  {statusLeads.length === 0 && (
                    <div className="text-center py-8 text-[11px] text-crm-text-dark font-medium uppercase tracking-wider select-none">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor/Creation Modal overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                {selectedLead ? '✏️ Modify Corporate Invoice Lead' : '🎯 Create New Customer Lead'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-crm-text-muted hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="E.g., Amit Patel"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate Company Name</label>
                  <input
                    type="text"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    placeholder="E.g., Patel & Company Ltd"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Direct Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="E.g., 98765 09988"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate email ID</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="E.g., office@patel.com"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">City Profile</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Jaipur"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">State Territory</label>
                  <input
                    type="text"
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    placeholder="Rajasthan"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Deal Pipeline Est. Value (₹)</label>
                  <input
                    type="number"
                    value={formValue}
                    onChange={(e) => setFormValue(e.target.value)}
                    placeholder="350000"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Lead Origin Source</label>
                  <select
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Website">Website Form</option>
                    <option value="Call">Direct Incoming Call</option>
                    <option value="Reference">Partner Reference</option>
                    <option value="Facebook">Social Media</option>
                    <option value="Walk In">Direct Walk-In</option>
                    <option value="Exhibition">Exhibition Board</option>
                    <option value="Other">Other channels</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Operations Stage Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-bold text-blue-400"
                  >
                    <option value="New">New Allocation</option>
                    <option value="Contacted">Contacted / Call Initiated</option>
                    <option value="Follow Up">Active Follow-Up Queue</option>
                    <option value="Quotation">Quotation Sent Stage</option>
                    <option value="Won">Deal Closed — WON 🏆</option>
                    <option value="Lost">Deal Closed — LOST ✖</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Scheduled Event Followup Date</label>
                  <input
                    type="date"
                    value={formFollowup}
                    onChange={(e) => setFormFollowup(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Internally Assigned Representative</label>
                  <input
                    type="text"
                    value={formAssignee}
                    onChange={(e) => setFormAssignee(e.target.value)}
                    placeholder="E.g., Sales Manager"
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Detailed Notes & Observations</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Insert deal tracking parameters here..."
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
                  Save Lead Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Viewer Overlay screen */}
      {viewLead && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border rounded-xl w-full max-w-lg shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-green-500"></div>
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                👤 Detailed Corporate Lead Record Info
              </h3>
              <button
                onClick={() => setViewLead(null)}
                className="text-crm-text-muted hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-crm-text-primary">
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Person Contact</span>
                <span className="col-span-2 text-white font-extrabold text-sm">{viewLead.name}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Corporate Company</span>
                <span className="col-span-2">{viewLead.company || '—'}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Phone Details</span>
                <span className="col-span-2 font-mono text-blue-400 font-bold">{viewLead.phone}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Email ID</span>
                <span className="col-span-2 font-mono">{viewLead.email || '—'}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Location</span>
                <span className="col-span-2">{viewLead.city ? `${viewLead.city}, ${viewLead.state}` : '—'}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Origination</span>
                <span className="col-span-2">
                  <span className="font-bold bg-crm-bg-deep border border-crm-border px-2 py-0.5 rounded text-white text-[10px]">
                    {viewLead.source}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Invoiced Status</span>
                <span className="col-span-2">
                  <span className={`inline-block text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded ${statusColors[viewLead.status]}`}>
                    {viewLead.status}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Value Metrics</span>
                <span className="col-span-2 text-green-400 font-bold font-mono text-sm">
                  ₹{viewLead.value.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Follow-up Task</span>
                <span className="col-span-2 text-blue-400 font-bold">{viewLead.followUp || '—'}</span>
              </div>
              <div className="grid grid-cols-3 py-2 border-b border-crm-border">
                <span className="font-extrabold text-crm-text-muted uppercase">Allocated Rep</span>
                <span className="col-span-2 font-semibold text-white">{viewLead.assignee}</span>
              </div>
              <div className="grid grid-cols-3 py-2">
                <span className="font-extrabold text-crm-text-muted uppercase">Internal Notes</span>
                <span className="col-span-2 text-crm-text-muted italic bg-crm-bg-deep p-2 rounded border border-crm-border-light">
                  {viewLead.notes || 'No description notes included.'}
                </span>
              </div>
            </div>
            <div className="p-4 border-t border-crm-border bg-crm-bg-deep flex justify-end gap-3 rounded-b-xl">
              <button
                onClick={() => setViewLead(null)}
                className="bg-crm-bg-card hover:bg-crm-bg-item border border-crm-border text-crm-text-muted text-xs px-4 py-2 rounded-lg"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const leadToEdit = viewLead;
                  setViewLead(null);
                  handleOpenModal(leadToEdit);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg"
              >
                ✏️ Edit Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
