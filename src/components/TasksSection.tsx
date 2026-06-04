import React, { useState } from 'react';
import { Task } from '../types';
import { api } from '../api';
import { Plus, Edit, Trash2, Calendar, CheckSquare, ClipboardList } from 'lucide-react';

interface TasksSectionProps {
  tasks: Task[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function TasksSection({ tasks, onRefresh, onShowToast }: TasksSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formAssignee, setFormAssignee] = useState('Admin');
  const [formDueDate, setFormDueDate] = useState('');
  const [formPriority, setFormPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [formStatus, setFormStatus] = useState<'Open' | 'Done'>('Open');
  const [formRelatedTo, setFormRelatedTo] = useState('');

  const handleOpenModal = (t?: Task) => {
    if (t) {
      setSelectedTask(t);
      setFormTitle(t.title);
      setFormDesc(t.desc || '');
      setFormAssignee(t.assignee || t.assigned_to || 'Admin');
      setFormDueDate(t.dueDate || t.due_date || '');
      setFormPriority(t.priority);
      setFormStatus(t.status);
      setFormRelatedTo(t.relatedTo || '');
    } else {
      setSelectedTask(null);
      setFormTitle('');
      setFormDesc('');
      setFormAssignee('Admin');
      setFormDueDate(new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setFormPriority('Medium');
      setFormStatus('Open');
      setFormRelatedTo('');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) {
      onShowToast('Task Title is required', 'err');
      return;
    }

    const payload = {
      title: formTitle,
      desc: formDesc,
      assignee: formAssignee,
      assigned_to: formAssignee,
      dueDate: formDueDate,
      due_date: formDueDate,
      priority: formPriority,
      status: formStatus,
      relatedTo: formRelatedTo
    };

    try {
      if (selectedTask) {
        await api.updateTask(selectedTask.id, payload);
        onShowToast('Task successfully updated! ✅', 'ok');
      } else {
        await api.createTask(payload);
        onShowToast('Fresh operational task allocated! 📋', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleCompleteTask = async (task: Task) => {
    try {
      await api.updateTask(task.id, { ...task, status: 'Done' });
      onShowToast('Task marked complete! Check progress indicator! 🎉', 'ok');
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error updating status', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this task?')) {
      try {
        await api.deleteTask(id);
        onShowToast('Task deleted successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const priorityColors: Record<string, string> = {
    'High': 'bg-red-500/10 text-red-400 border border-red-500/25',
    'Medium': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'Low': 'bg-slate-500/10 text-slate-400 border border-slate-500/25'
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <ClipboardList className="w-5 h-5 text-blue-400" /> Operational Assignments
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Observe clearances, call schedules, factory assignments, and tasks</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Create Work Task
        </button>
      </div>

      {/* Grid representing active tasks */}
      <div className="bg-crm-bg-card border border-crm-border rounded-xl spill-x overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crm-bg-deep border-b border-crm-border text-[10px] font-extrabold text-crm-text-muted uppercase tracking-wider col-header">
                <th className="p-4">Assigned Work Title</th>
                <th className="p-4">Staff Assignee</th>
                <th className="p-4">Due Date Deadline</th>
                <th className="p-4">Urgency Priority</th>
                <th className="p-4">Related module</th>
                <th className="p-4">Completeness</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crm-border text-xs text-crm-text-primary">
              {tasks.map(t => {
                const isOver = t.status === 'Open';
                return (
                  <tr key={t.id} className="hover:bg-crm-bg-item/40 transition">
                    <td className="p-4">
                      <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                        <CheckSquare className={`w-4 h-4 ${t.status === 'Done' ? 'text-green-500' : 'text-crm-text-dark'}`} /> {t.title}
                      </div>
                      <div className="text-[10px] text-crm-text-muted mt-1 line-clamp-1">{t.desc || 'No descriptions log'}</div>
                    </td>
                    <td className="p-4 font-extrabold text-white">{t.assignee || t.assigned_to || 'Admin'}</td>
                    <td className="p-4 text-crm-text-muted font-bold text-[11px]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {t.dueDate || t.due_date || '—'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${priorityColors[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-crm-text-muted">{t.relatedTo || 'General'}</td>
                    <td className="p-4">
                      <span className={`inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                        t.status === 'Done'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/25'
                          : 'bg-amber-500/10 text-amber-500 border border-amber-500/25'
                      }`}>
                        {t.status === 'Done' ? 'Completed 🎉' : 'Active ⏳'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        {isOver && (
                          <button
                            onClick={() => handleCompleteTask(t)}
                            className="bg-green-600 hover:bg-green-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded transition"
                            title="Complete Task"
                          >
                            ✓ Done
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenModal(t)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-amber-400 rounded transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border text-red-400 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center p-12 text-crm-text-muted bg-crm-bg-deep/20">
                    No outward corporate tasks listed on boards.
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
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl overflow-hidden">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedTask ? '✏️ Configure Task specification parameters' : '✅ Provision Fresh Work Task'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Work Task Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="E.g., Call Amit Sharma for NEFT draft confirmation..."
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Allocated Staff representative</label>
                  <input
                    type="text"
                    required
                    value={formAssignee}
                    onChange={(e) => setFormAssignee(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Target Deadline Date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Urgency Priority Class</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="High">🔴 HIGH PRIOR — Expedited</option>
                    <option value="Medium">🟡 MEDIUM PRIOR — Standard</option>
                    <option value="Low">🟢 LOW PRIOR — Backlog</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Operational Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Open">Physical Active Stage</option>
                    <option value="Done">Completed / Cleared ✅</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Related Module / reference</label>
                  <input
                    type="text"
                    value={formRelatedTo}
                    onChange={(e) => setFormRelatedTo(e.target.value)}
                    placeholder="E.g., Dealers, lead, payment, etc..."
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Extended task details & parameters</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Specify task guidelines or contact parameters..."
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
                  Save Allocated Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
