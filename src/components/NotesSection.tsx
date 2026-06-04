import React, { useState } from 'react';
import { Note } from '../types';
import { api } from '../api';
import { Plus, Edit, Trash2, Calendar, BookOpen } from 'lucide-react';

interface NotesSectionProps {
  notes: Note[];
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
}

export default function NotesSection({ notes, onRefresh, onShowToast }: NotesSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTag, setFormTag] = useState('General');
  const [formDate, setFormDate] = useState('');

  const handleOpenModal = (n?: Note) => {
    if (n) {
      setSelectedNote(n);
      setFormTitle(n.title);
      setFormContent(n.content || n.description || '');
      setFormTag(n.tag || 'General');
      setFormDate(n.date || '');
    } else {
      setSelectedNote(null);
      setFormTitle('');
      setFormContent('');
      setFormTag('General');
      setFormDate(new Date().toISOString().split('T')[0]);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formContent) {
      onShowToast('Note Title & Content are required', 'err');
      return;
    }

    const payload = {
      title: formTitle,
      content: formContent,
      description: formContent,
      tag: formTag,
      date: formDate
    };

    try {
      if (selectedNote) {
        await api.updateNote(selectedNote.id, payload);
        onShowToast('Note successfully modified! ✅', 'ok');
      } else {
        await api.createNote(payload);
        onShowToast('New analytical note saved! 📝', 'ok');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred while saving', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this note permanently?')) {
      try {
        await api.deleteNote(id);
        onShowToast('Note deleted successfully', 'info');
        onRefresh();
      } catch (err: any) {
        onShowToast(err.message || 'Error deleting', 'err');
      }
    }
  };

  const tagColors: Record<string, string> = {
    'Strategy': 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
    'Production': 'bg-purple-500/10 text-purple-400 border border-purple-500/25',
    'Sales': 'bg-green-500/10 text-green-400 border border-green-500/25',
    'Finance': 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
    'HR': 'bg-red-500/10 text-red-400 border border-red-500/25',
    'General': 'bg-slate-500/10 text-slate-400 border border-slate-500/25'
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <div>
          <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <BookOpen className="w-5 h-5 text-blue-400" /> Internal Notes Log
          </h2>
          <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Observe clearances, corporate briefs, strategy logs and notices</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Save Fresh Note
        </button>
      </div>

      {/* Grid representing notes list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.map(n => (
          <div
            key={n.id}
            onClick={() => handleOpenModal(n)}
            className="bg-crm-bg-card border border-crm-border hover:border-blue-500/50 hover:shadow-lg transition-all duration-150 rounded-xl p-5 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border ${tagColors[n.tag] || tagColors.General}`}>
                  {n.tag || 'General'}
                </span>
                <span className="text-[10px] text-crm-text-muted font-bold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {n.date}
                </span>
              </div>
              <h3 className="text-sm font-extrabold text-white group-hover:text-blue-400 transition-colors tracking-tight uppercase leading-snug">
                {n.title}
              </h3>
              <p className="text-xs text-crm-text-muted leading-relaxed mt-3 whitespace-pre-line line-clamp-4">
                {n.content || n.description}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-crm-border-light flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(n.id);
                }}
                className="p-1.5 bg-crm-bg-deep hover:bg-red-500/10 text-crm-text-muted hover:text-red-400 border border-crm-border rounded transition"
                title="Erase Note permanently"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {notes.length === 0 && (
          <div className="col-span-full text-center p-12 bg-crm-bg-card border border-crm-border rounded-xl text-crm-text-muted font-medium">
            📝 No internal analytical notes written yet. Click Write to start.
          </div>
        )}
      </div>

      {/* Editor Modal Popup */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-crm-bg-card border border-crm-border-light rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep rounded-t-xl overflow-hidden">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedNote ? '✏️ Configure Corporate Note specification' : '📝 Write Fresh Business Note'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-crm-text-muted hover:text-white text-lg font-bold">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Note Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="E.g., Q3 Sales Strategy Guidelines..."
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Note Tag Category</label>
                  <select
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="Strategy">Strategy Brief</option>
                    <option value="Production">Factory / Production Instruction</option>
                    <option value="Sales">Sales Guidelines</option>
                    <option value="Finance">Accounts & Finance notes</option>
                    <option value="HR">HR / Staff notifications</option>
                    <option value="General">General Miscellaneous log</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Note Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Extended Note Content *</label>
                <textarea
                  required
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Insert analytical brief, factory updates or strategic lists of parameters here..."
                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-dark outline-none focus:border-blue-500 h-40 resize-none"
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
                  Save Note Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
