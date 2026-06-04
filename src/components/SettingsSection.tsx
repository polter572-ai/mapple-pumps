import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../api';
import { 
  Settings, 
  Shield, 
  User as UserIcon, 
  Building2, 
  Users, 
  UserPlus, 
  Trash2, 
  KeyRound, 
  UserCheck,
  Plus,
  Loader2,
  Lock
} from 'lucide-react';

interface SettingsSectionProps {
  user: User | null;
  onRefresh: () => void;
  onShowToast: (msg: string, type?: 'ok' | 'err' | 'info') => void;
  onSettingsSaved?: () => void;
}

export default function SettingsSection({ user, onRefresh, onShowToast, onSettingsSaved }: SettingsSectionProps) {
  // Company Profile states
  const [companyName, setCompanyName] = useState('Mapple Pumps Pvt Ltd');
  const [gstNo, setGstNo] = useState('07AABCP8491M1Z2');
  const [address, setAddress] = useState('Nai Sarak, Delhi, 110006, India');
  const [contactEmail, setContactEmail] = useState('polter572@gmail.com');
  const [loading, setLoading] = useState(false);

  // Users list states (Admin only)
  const [users, setUsers] = useState<User[]>([]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'production' | 'manager'>('manager');
  const [userLoading, setUserLoading] = useState(false);

  // Edit action states
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<'admin' | 'production' | 'manager'>('manager');

  useEffect(() => {
    loadSettings();
    if (user?.role === 'admin') {
      loadUsers();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      if (data) {
        setCompanyName(data.companyName || 'Mapple Pumps Pvt Ltd');
        setGstNo(data.gstNo || '07AABCP8491M1Z2');
        setAddress(data.address || 'Nai Sarak, Delhi, 110006, India');
        setContactEmail(data.contactEmail || 'polter572@gmail.com');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Error occurred reading global configuration', 'err');
    }
  };

  const loadUsers = async () => {
    setUserLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data || []);
    } catch (err: any) {
      onShowToast(err.message || 'Error loading staff user database profiles', 'err');
    } finally {
      setUserLoading(false);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateSettings({
        companyName,
        gstNo,
        address,
        contactEmail
      });
      onShowToast('Corporate parameters finalized and saved safely! 💼', 'ok');
      if (onSettingsSaved) {
        onSettingsSaved();
      }
      onRefresh();
    } catch (err: any) {
      onShowToast(err.message || 'Corporate update failed', 'err');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail || !newUserPassword) {
      onShowToast('Please complete both email and password parameters', 'err');
      return;
    }
    try {
      await api.createUser({
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole
      });
      onShowToast(`Staff registration successful for ${newUserEmail}! 👥`, 'ok');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('manager');
      loadUsers();
    } catch (err: any) {
      onShowToast(err.message || 'Registration failed', 'err');
    }
  };

  const handleUpdateUser = async (id: number) => {
    try {
      await api.updateUser(id, {
        role: editRole,
        password: editPassword.trim() !== '' ? editPassword : undefined
      });
      onShowToast(`Updated login profile configurations successfully! 🌿`, 'ok');
      setEditingUserId(null);
      setEditPassword('');
      loadUsers();
    } catch (err: any) {
      onShowToast(err.message || 'Updating user parameters failed', 'err');
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (user?.id === id) {
      onShowToast('Cannot terminate your own active workspace session', 'err');
      return;
    }
    if (!window.confirm('Are you absolutely sure you want to delete this staff user? They will immediately lose server access.')) {
      return;
    }
    try {
      await api.deleteUser(id);
      onShowToast('User deleted from registry successfully', 'info');
      loadUsers();
    } catch (err: any) {
      onShowToast(err.message || 'Removing user failed', 'err');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Title block */}
      <div className="bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
          <Settings className="w-5 h-5 text-blue-400" /> Administrative Administration Settings
        </h2>
        <p className="text-[10px] text-crm-text-muted mt-1 uppercase">
          Configure dynamic company profile parameters, register company names, and administer authorized employee logins
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dynamic Corporate Branding Card */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 shadow-xl lg:col-span-5 h-fit">
          <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-5 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-amber-500" /> Manual Company Configuration
          </h3>
          <form onSubmit={handleSaveCompany} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">
                Registered Company/Branding Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="E.g., Mapple Pumps"
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500 transition-all font-mono"
              />
              <p className="text-[9px] text-crm-text-muted/75 mt-1">This dynamically replaces branding headers across sidebars, panels, and emails.</p>
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Registered GSTIN Number</label>
              <input
                type="text"
                required
                value={gstNo}
                onChange={(e) => setGstNo(e.target.value)}
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-muted outline-none font-mono focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Primary Administration Email Address</label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-crm-text-muted mb-2">Corporate billing address</label>
              <textarea
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 px-3 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500 h-20 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-5 py-2 rounded-lg transition-all flex items-center gap-1.5"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save Parameters'}
            </button>
          </form>
        </div>

        {/* Dynamic User Administration block */}
        <div className="space-y-6 lg:col-span-7">
          {/* User Admin Section (Shown for Admins) */}
          {user?.role === 'admin' ? (
            <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-crm-border-light pb-3">
                <h3 className="text-xs font-black tracking-wider text-white uppercase flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" /> Active Users & Team Directory
                </h3>
                <span className="text-[10px] bg-blue-650 text-blue-300 font-mono font-black uppercase px-2 py-0.5 rounded-full">
                  {users.length} Registered
                </span>
              </div>

              {/* Create New User Inline Form */}
              <div className="bg-crm-bg-deep/40 border border-crm-border rounded-xl p-4 space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-white flex items-center gap-1.5 font-mono">
                  <UserPlus className="w-3.5 h-3.5 text-green-400" /> Register Corporate Staff Member
                </h4>
                <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="Username/Email"
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1.5 px-3 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <input
                      type="password"
                      required
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      placeholder="Login Password"
                      className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1.5 px-3 text-xs text-white placeholder-crm-text-muted outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={newUserRole}
                      onChange={(e: any) => setNewUserRole(e.target.value)}
                      className="flex-1 bg-crm-bg-deep border border-crm-border-light rounded-lg py-1.5 px-2 text-xs text-white focus:border-blue-500 font-mono"
                    >
                      <option value="manager">Manager</option>
                      <option value="production">Production</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-green-600 hover:bg-green-500 text-white p-2 rounded-lg flex items-center justify-center transition"
                      title="Add user"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Users Directory Table */}
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scroll pr-1">
                {userLoading ? (
                  <div className="flex items-center justify-center py-6 text-crm-text-muted text-xs font-mono">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500 mr-2" /> Syncing credentials catalog...
                  </div>
                ) : users.length === 0 ? (
                  <p className="text-center py-6 text-xs text-crm-text-muted font-mono">No users registered.</p>
                ) : (
                  users.map((item) => {
                    const isSelf = user?.id === item.id;
                    const isEditing = editingUserId === item.id;

                    return (
                      <div key={item.id} className="bg-crm-bg-deep border border-crm-border rounded-lg p-3 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-extrabold text-white block truncate uppercase font-mono">
                              {item.email.split('@')[0]}
                            </span>
                            <span className="text-[10px] text-crm-text-muted block lowercase pr-2">
                              {item.email}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full font-mono ${
                              item.role === 'admin' 
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                : item.role === 'production' 
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {item.role}
                            </span>

                            {isSelf && (
                              <span className="text-[9px] bg-white/5 border border-white/10 text-white uppercase px-1.5 py-0.5 rounded font-bold font-mono">
                                Me
                              </span>
                            )}

                            <button
                              onClick={() => {
                                if (isEditing) {
                                  setEditingUserId(null);
                                } else {
                                  setEditingUserId(item.id);
                                  setEditRole(item.role);
                                  setEditPassword('');
                                }
                              }}
                              className="text-crm-text-muted hover:text-white p-1 rounded hover:bg-crm-bg-item/50 transition"
                              title="Configure credentials"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDeleteUser(item.id)}
                              disabled={isSelf}
                              className={`p-1 rounded transition ${isSelf ? 'text-crm-text-dark/50 cursor-not-allowed' : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'}`}
                              title={isSelf ? 'Cannot delete logged account' : 'Delete user'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Expandable Parameter Editor Panel */}
                        {isEditing && (
                          <div className="bg-crm-bg-card border border-crm-border-light rounded-lg p-3 space-y-3 animation-fade-in">
                            <h5 className="text-[10px] font-black uppercase text-blue-400 font-mono">Configure User parameters</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <label className="block text-[9px] text-crm-text-muted uppercase mb-1 font-mono">Security role designation</label>
                                <select
                                  value={editRole}
                                  onChange={(e: any) => setEditRole(e.target.value)}
                                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1 px-2 text-xs text-white"
                                >
                                  <option value="manager">Manager</option>
                                  <option value="production">Production</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[9px] text-crm-text-muted uppercase mb-1 font-mono">Reset Password (leave empty to keep current)</label>
                                <input
                                  type="password"
                                  placeholder="New Password"
                                  value={editPassword}
                                  onChange={(e) => setEditPassword(e.target.value)}
                                  className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-1 px-2 text-xs text-white font-mono"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2 text-xs pt-1">
                              <button
                                onClick={() => setEditingUserId(null)}
                                className="bg-crm-bg-deep hover:bg-crm-bg-item/40 text-crm-text-muted font-bold px-3 py-1 rounded-lg"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleUpdateUser(item.id)}
                                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-3 py-1 rounded-lg flex items-center gap-1"
                              >
                                <UserCheck className="w-3.5 h-3.5" /> Apply
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* Locked message if not admin */
            <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 shadow-xl flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="p-3 bg-red-500/10 rounded-full border border-red-500/20 text-red-400">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-xs font-black tracking-wider text-white uppercase font-mono">Staff Security Gate</h4>
              <p className="text-[11px] text-crm-text-muted leading-relaxed max-w-sm">
                Administration directory options are restricted strictly to root Administrators. Contact master key administrators to configure team logins or credentials.
              </p>
            </div>
          )}

          {/* User Info Overview card */}
          <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-amber-500" /> Currently Logged Account Info
            </h3>
            <div className="bg-crm-bg-deep border border-crm-border rounded-xl p-4 space-y-3 text-xs font-bold font-mono">
              <div className="flex justify-between">
                <span className="text-crm-text-muted uppercase text-[10px]">Unique login identifier:</span>
                <span className="text-white lowercase">{user?.email || 'admin@crm.com'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-crm-text-muted uppercase text-[10px]">Staff Security Role:</span>
                <span className="text-blue-400 capitalize">{user?.role || 'admin'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-crm-text-muted uppercase text-[10px]">Security Clearance Status:</span>
                <span className="text-green-400 uppercase text-[10px]">● AUTHORIZED ACCESS</span>
              </div>
            </div>
            
            <p className="text-[11px] text-crm-text-muted leading-relaxed font-sans">
              Authorized operators can execute tasks corresponding to their designated role parameters. Please secure your login passwords and log out after completing your workspace sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
