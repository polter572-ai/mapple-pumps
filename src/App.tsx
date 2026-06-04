import React, { useState, useEffect } from 'react';
import { api } from './api';
import { User, Lead, Dealer, Product, Quotation, Order, Payment, Dispatch, Expense, Task, Note } from './types';

// Icons
import {
  Shield,
  LayoutDashboard,
  Users,
  Package,
  FileSpreadsheet,
  ShoppingCart,
  Truck,
  CreditCard,
  Wallet,
  ClipboardList,
  BookOpen,
  AreaChart,
  Settings,
  LogOut,
  RefreshCw,
  Menu,
  X,
  Wrench
} from 'lucide-react';

// Sections
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import LeadsSection from './components/LeadsSection';
import DealersSection from './components/DealersSection';
import ProductsSection from './components/ProductsSection';
import ProductionSection from './components/ProductionSection';
import QuotationsSection from './components/QuotationsSection';
import OrdersSection from './components/OrdersSection';
import DispatchSection from './components/DispatchSection';
import PaymentsSection from './components/PaymentsSection';
import ExpensesSection from './components/ExpensesSection';
import TasksSection from './components/TasksSection';
import NotesSection from './components/NotesSection';
import ReportsSection from './components/ReportsSection';
import SettingsSection from './components/SettingsSection';
import SheetImportSection from './components/SheetImportSection';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Datasets state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [dispatch, setDispatch] = useState<Dispatch[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [settings, setSettings] = useState<{ companyName: string; gstNo: string; address: string; contactEmail: string } | null>(null);

  // Page Global loaders
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' | 'info' } | null>(null);

  const showToast = (msg: string, type: 'ok' | 'err' | 'info' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const checkUserSession = () => {
    const active = api.getCurrentUser();
    setUser(active);
  };

  const fetchAllData = async () => {
    if (!api.getCurrentUser()) return;
    setLoading(true);
    try {
      const [
        resLeads,
        resDealers,
        resProducts,
        resQuotes,
        resOrders,
        resPayments,
        resDispatch,
        resExpenses,
        resTasks,
        resNotes,
        resSettings
      ] = await Promise.all([
        api.getLeads(),
        api.getDealers(),
        api.getProducts(),
        api.getQuotations(),
        api.getOrders(),
        api.getPayments(),
        api.getDispatch(),
        api.getExpenses(),
        api.getTasks(),
        api.getNotes(),
        api.getSettings().catch(() => null)
      ]);

      setLeads(resLeads || []);
      setDealers(resDealers || []);
      setProducts(resProducts || []);
      setQuotations(resQuotes || []);
      setOrders(resOrders || []);
      setPayments(resPayments || []);
      setDispatch(resDispatch || []);
      setExpenses(resExpenses || []);
      setTasks(resTasks || []);
      setNotes(resNotes || []);
      if (resSettings) {
        setSettings(resSettings);
      }
    } catch (err: any) {
      showToast(err.message || 'Error occurred during ledger syncing', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUserSession();
    const handleAuthChange = () => {
      checkUserSession();
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const handleLogout = () => {
    api.logout();
    showToast('Secure session finished successfully', 'info');
  };

  if (!user) {
    return <Login onLoginSuccess={() => showToast('CRM security checkpoint passed!', 'ok')} />;
  }

  // Sidebar mapping structure
  const sidebarSections = [
    {
      heading: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'reports', label: 'Reports & Audits', icon: AreaChart }
      ]
    },
    {
      heading: 'CRM Sales Flow',
      items: [
        { id: 'leads', label: 'Lead Management', icon: Users },
        { id: 'dealers', label: 'Dealer Registry', icon: Users },
        { id: 'quotations', label: 'Quotations Pro', icon: FileSpreadsheet }
      ]
    },
    {
      heading: 'Manufacturing & Transit',
      items: [
        { id: 'products', label: 'Warehouse Stocks', icon: Package },
        { id: 'production', label: 'Production Lines', icon: Wrench },
        { id: 'orders', label: 'Factory Orders', icon: ShoppingCart },
        { id: 'dispatch', label: 'Transit Logs', icon: Truck }
      ]
    },
    {
      heading: 'Financial Books',
      items: [
        { id: 'payments', label: 'Inward Payments', icon: CreditCard },
        { id: 'expenses', label: 'Expenses Book', icon: Wallet }
      ]
    },
    {
      heading: 'Staff Activities',
      items: [
        { id: 'tasks', label: 'Work Tasks Board', icon: ClipboardList },
        { id: 'notes', label: 'Internal Briefs', icon: BookOpen }
      ]
    },
    {
      heading: 'System',
      items: [
        { id: 'sheet_import', label: 'Google Sheet Sync', icon: FileSpreadsheet },
        { id: 'settings', label: 'Company Config', icon: Settings }
      ]
    }
  ];

  const renderCompanyName = (className: string) => {
    const name = settings?.companyName || 'Mapple Pumps Pvt Ltd';
    const parts = name.split(' ');
    if (parts.length > 1) {
      const first = parts[0];
      const rest = parts.slice(1).join(' ');
      return (
        <span className={className}>
          {first}
          <span className="text-blue-500"> {rest}</span>
        </span>
      );
    }
    return <span className={className}>{name}</span>;
  };

  return (
    <div className="min-h-screen bg-crm-bg-deep text-crm-text-primary flex font-sans">
      {/* Toast Alert pop-up */}
      {toast && (
        <div className={`fixed right-6 bottom-6 p-4 rounded-xl shadow-2xl z-50 flex items-center gap-2 border text-xs font-extrabold max-w-sm transition-all duration-300 animate-fade-in ${
          toast.type === 'ok'
            ? 'bg-green-500/10 text-green-400 border-green-500/25 shadow-[0_0_20px_rgba(34,197,94,0.1)]'
            : toast.type === 'err'
            ? 'bg-red-500/10 text-red-500 border-red-500/25 shadow-[0_0_20px_rgba(239,68,68,0.1)]'
            : 'bg-crm-bg-card text-white border-crm-border shadow-[0_0_20px_rgba(255,255,255,0.05)]'
        }`}>
          <span>{toast.type === 'ok' ? '✅' : toast.type === 'err' ? '⚠️' : 'ℹ️'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Desktop Sidebar navigation */}
      <aside className="w-64 bg-crm-bg-card border-r border-crm-border hidden lg:flex flex-col h-screen sticky top-0 scrollbar-thin">
        {/* Company Identity */}
        <div className="p-6 border-b border-crm-border flex items-center justify-between bg-crm-bg-deep/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-extrabold text-white text-xs shadow-[0_0_15px_rgba(59,130,246,0.255)]">
              {settings?.companyName ? settings.companyName.slice(0, 2).toUpperCase() : 'PL'}
            </div>
            <div>
              {renderCompanyName("text-sm font-black text-white tracking-widest uppercase")}
              <span className="text-[9px] text-red-400 font-extrabold block uppercase tracking-wider mt-0.5">EST. 2026</span>
            </div>
          </div>
          <button
            onClick={fetchAllData}
            title="Sync Ledger"
            disabled={loading}
            className={`p-1.5 bg-crm-bg-deep border border-crm-border text-crm-text-muted hover:text-white rounded transition ${loading ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Section Scroll Blocks */}
        <nav className="flex-1 p-4 space-y-5 overflow-y-auto custom-scroll">
          {sidebarSections.map((sec, i) => (
            <div key={i} className="space-y-1">
              <span className="text-[10px] font-black uppercase text-crm-text-dark tracking-wider px-3 block">
                {sec.heading}
              </span>
              <div className="space-y-0.5">
                {sec.items.map(item => {
                  const IconComp = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left group ${
                        active
                          ? 'bg-blue-600/10 text-white border-l-2 border-blue-500 font-extrabold'
                          : 'text-crm-text-muted hover:text-white hover:bg-crm-bg-item/40'
                      }`}
                    >
                      <IconComp className={`w-4 h-4 transition ${active ? 'text-blue-400' : 'text-crm-text-dark group-hover:text-white'}`} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logged Staff Admin Block */}
        <div className="p-4 border-t border-crm-border bg-crm-bg-deep/40 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden pr-2">
            <div className="w-8 h-8 rounded-full bg-crm-bg-deep border border-crm-border flex items-center justify-center font-bold text-white text-xs">
              {user.email ? user.email.slice(0, 2).toUpperCase() : 'AD'}
            </div>
            <div className="overflow-hidden">
              <span className="font-extrabold text-xs text-white block truncate uppercase">{user.email ? user.email.split('@')[0] : 'Admin'}</span>
              <span className="text-[9px] text-crm-text-muted block truncate capitalize">{user.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Terminate session"
            className="p-1.5 bg-crm-bg-deep hover:bg-red-500/10 border border-crm-border hover:border-red-500/20 text-crm-text-muted hover:text-red-400 rounded transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile top navigation header rail */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-crm-bg-card border-b border-crm-border block lg:hidden sticky top-0 z-40">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center font-extrabold text-white text-[10px]">
                {settings?.companyName ? settings.companyName.slice(0, 2).toUpperCase() : 'PL'}
              </div>
              {renderCompanyName("text-xs font-black text-white tracking-widest uppercase")}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchAllData}
                disabled={loading}
                className={`p-1.5 bg-crm-bg-deep border border-crm-border text-xs text-crm-text-muted rounded flex items-center gap-1 ${loading ? 'animate-spin' : ''}`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 bg-crm-bg-deep border border-crm-border text-crm-text-muted rounded"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown lists drawer */}
          {mobileMenuOpen && (
            <div className="border-t border-crm-border bg-crm-bg-deep max-h-[80vh] overflow-y-auto px-4 py-3 space-y-4">
              {sidebarSections.map((sec, i) => (
                <div key={i} className="space-y-1">
                  <span className="text-[9px] font-black uppercase text-crm-text-dark tracking-wider">{sec.heading}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {sec.items.map(item => {
                      const IconComp = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border ${
                            active
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-crm-bg-card border-crm-border text-crm-text-muted'
                          }`}
                        >
                          <IconComp className="w-3.5 h-3.5" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-crm-border flex justify-between items-center text-xs">
                <div>
                  <span className="font-extrabold text-white block uppercase">{user.email ? user.email.split('@')[0] : 'Admin'}</span>
                  <span className="text-[10px] text-crm-text-muted block truncate capitalize">{user.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Primary Page Canvas Content wrapper */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto scrollbar-thin">
          {activeTab === 'dashboard' && (
            <Dashboard
              leads={leads}
              dealers={dealers}
              products={products}
              orders={orders}
              payments={payments}
              tasks={tasks}
              goToTab={(tab) => {
                setActiveTab(tab);
                setMobileMenuOpen(false);
              }}
            />
          )}
          {activeTab === 'leads' && (
            <LeadsSection
              leads={leads}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'dealers' && (
            <DealersSection
              dealers={dealers}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'products' && (
            <ProductsSection
              products={products}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'production' && (
            <ProductionSection
              products={products}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'quotations' && (
            <QuotationsSection
              quotations={quotations}
              dealers={dealers}
              products={products}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'orders' && (
            <OrdersSection
              orders={orders}
              dealers={dealers}
              products={products}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'dispatch' && (
            <DispatchSection
              dispatch={dispatch}
              dealers={dealers}
              orders={orders}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'payments' && (
            <PaymentsSection
              payments={payments}
              dealers={dealers}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'expenses' && (
            <ExpensesSection
              expenses={expenses}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'tasks' && (
            <TasksSection
              tasks={tasks}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'notes' && (
            <NotesSection
              notes={notes}
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsSection
              leads={leads}
              orders={orders}
              payments={payments}
              products={products}
              expenses={expenses}
            />
          )}
          {activeTab === 'sheet_import' && (
            <SheetImportSection
              onRefresh={fetchAllData}
              onShowToast={showToast}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsSection
              user={user}
              onRefresh={fetchAllData}
              onShowToast={showToast}
              onSettingsSaved={fetchAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
