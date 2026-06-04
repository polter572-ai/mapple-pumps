import { Lead, Dealer, Order, Payment, Product, Task } from '../types';
import {
  TrendingUp,
  Store,
  Compass,
  AlertTriangle,
  UserCheck,
  Zap,
  Clock,
  ArrowRight
} from 'lucide-react';

interface DashboardProps {
  leads: Lead[];
  dealers: Dealer[];
  orders: Order[];
  payments: Payment[];
  products: Product[];
  tasks: Task[];
  goToTab: (tab: string) => void;
}

export default function Dashboard({
  leads,
  dealers,
  orders,
  payments,
  products,
  tasks,
  goToTab
}: DashboardProps) {
  // Stats Calculations
  const activeLeads = leads.filter(l => !['Won', 'Lost'].includes(l.status)).length;
  const wonLeads = leads.filter(l => l.status === 'Won').length;
  const wonValue = leads.filter(l => l.status === 'Won').reduce((a, b) => a + (b.value || 0), 0);
  const runningOrders = orders.filter(o => o.status !== 'Delivered').length;
  const deliveredRev = orders.filter(o => o.status === 'Delivered').reduce((a, b) => a + (b.amount || 0), 0);
  const lowStockCount = products.filter(p => (p.stock || 0) < (p.minStock || 0)).length;
  const pendingPaymentsNum = payments.filter(p => p.status === 'Pending' || p.status === 'Overdue').length;
  const overdueAmt = payments.filter(p => p.status === 'Overdue').reduce((a, b) => a + (b.amount || 0), 0);

  // Format Helper
  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');
  const fmtLakh = (n: number) => '₹' + (n / 100000).toFixed(1) + 'L';

  // Demo bar chart values
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const monthlySales = [8.2, 11.5, 9.8, 15.2, 18.5, 14.0]; // in lakhs
  const maxS = Math.max(...monthlySales);

  const stats = [
    {
      id: 'leads',
      label: 'ACTIVE LEADS',
      value: activeLeads.toString(),
      trend: `${wonLeads} Won`,
      up: true,
      color: 'from-blue-600/20 to-blue-500/5',
      borderColor: 'border-blue-500/20',
      icon: <TrendingUp className="w-5 h-5 text-blue-400" />
    },
    {
      id: 'dealers',
      label: 'ACTIVE DEALERS',
      value: dealers.filter(d => d.status === 'Active').length.toString(),
      trend: `${dealers.length} Total`,
      up: true,
      color: 'from-green-600/20 to-green-500/5',
      borderColor: 'border-green-500/20',
      icon: <Store className="w-5 h-5 text-green-400" />
    },
    {
      id: 'orders',
      label: 'RUNNING ORDERS',
      value: runningOrders.toString(),
      trend: `${orders.length} Total`,
      up: true,
      color: 'from-amber-600/20 to-amber-500/5',
      borderColor: 'border-amber-500/20',
      icon: <Zap className="w-5 h-5 text-amber-400" />
    },
    {
      id: 'reports',
      label: 'WON DEAL VALUE',
      value: fmtLakh(wonValue),
      trend: 'Leads Pipeline',
      up: true,
      color: 'from-purple-600/20 to-purple-500/5',
      borderColor: 'border-purple-500/20',
      icon: <Compass className="w-5 h-5 text-purple-400" />
    },
    {
      id: 'payments',
      label: 'OVERDUE BALANCE',
      value: fmtLakh(overdueAmt),
      trend: `${pendingPaymentsNum} Unpaid`,
      up: false,
      color: 'from-red-600/20 to-red-500/5',
      borderColor: 'border-red-500/20',
      icon: <AlertTriangle className="w-5 h-5 text-red-400" />
    },
    {
      id: 'products',
      label: 'LOW STOCK ITEMS',
      value: lowStockCount.toString(),
      trend: 'Alert Warnings',
      up: false,
      color: lowStockCount > 0 ? 'from-red-600/20 to-red-500/5' : 'from-slate-600/10 to-slate-500/5',
      borderColor: lowStockCount > 0 ? 'border-red-500/30' : 'border-crm-border',
      icon: <Clock className="w-5 h-5 text-red-400" />
    }
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Statistics Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map(s => (
          <div
            key={s.label}
            onClick={() => goToTab(s.id)}
            className={`border ${s.borderColor} bg-gradient-to-br ${s.color} hover:border-blue-500/50 hover:shadow-lg transition-all duration-200 cursor-pointer rounded-xl p-4 flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-crm-bg-deep rounded-lg border border-crm-border-light">
                {s.icon}
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.up ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {s.trend}
              </span>
            </div>
            <div>
              <div className="text-2xl font-extrabold font-mono tracking-tight text-white line-clamp-1">
                {s.value}
              </div>
              <div className="text-[10px] font-extrabold tracking-wider text-crm-text-muted mt-1 uppercase">
                {s.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Bar Chart & Pipeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Performance Card */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-crm-border-light pb-4">
              <h3 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
                📊 Monthly Sales Ledger (₹ Lakhs)
              </h3>
              <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                This Year
              </span>
            </div>
            
            {/* Ambient Bar Chart */}
            <div className="flex items-end justify-between h-36 gap-2 pt-4 px-2">
              {monthlySales.map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] font-mono font-bold text-crm-text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                    ₹{val}L
                  </span>
                  <div
                    style={{ height: `${(val / maxS) * 90}px` }}
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      idx === 4
                        ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                        : 'bg-crm-border-light group-hover:bg-blue-500/45'
                    }`}
                  ></div>
                  <span className="text-[10px] font-bold text-crm-text-muted">
                    {months[idx]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-crm-border-light">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="text-crm-text-muted">Sales Targets Secured</span>
              <span className="text-white font-mono">₹18,50,000 / ₹25,00,000 (74%)</span>
            </div>
            <div className="w-full bg-crm-bg-deep rounded-full h-2 overflow-hidden border border-crm-border">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: '74%' }}></div>
            </div>
          </div>
        </div>

        {/* Order Flow Pipeline */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-crm-border-light pb-4">
              <h3 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
                🔄 Factory Order Flow Pipeline
              </h3>
              <span className="text-[10px] font-mono font-bold text-cyan-400">
                ACTIVE
              </span>
            </div>

            {/* Pipeline Flow Steps */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto py-3">
              {[
                { label: 'Leads Received', count: leads.length, icon: '🎯' },
                { label: 'Quotations Sent', count: leads.filter(l => l.status === 'Quotation').length, icon: '📋' },
                { label: 'Orders Placed', count: orders.length, icon: '🛒' },
                { label: 'Production Line', count: orders.filter(o => o.status === 'Production').length, icon: '⚙️' },
                { label: 'Out for Dispatch', count: orders.filter(o => o.status === 'Dispatch').length, icon: '🚚' }
              ].map((step, i, arr) => (
                <div key={i} className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex flex-col items-center bg-crm-bg-deep border border-crm-border-light p-3 rounded-lg w-20 text-center hover:border-blue-500 transition-all duration-200">
                    <span className="text-lg mb-1">{step.icon}</span>
                    <span className="text-lg font-bold font-mono text-white leading-tight">{step.count}</span>
                    <span className="text-[8px] font-bold text-crm-text-muted uppercase tracking-wider mt-1">{step.label}</span>
                  </div>
                  {i < arr.length - 1 && (
                    <span className="text-crm-text-dark font-mono text-xs">➔</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-crm-border-light">
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                <span className="text-crm-text-muted">Won Conversion Rate</span>
                <span className="text-green-400 font-mono">
                  {leads.length ? Math.round((wonLeads / leads.length) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-crm-bg-deep rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full"
                  style={{ width: `${leads.length ? (wonLeads / leads.length) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                <span className="text-crm-text-muted">Delivered Fulfilled Orders</span>
                <span className="text-cyan-400 font-mono">
                  {orders.length ? Math.round((orders.filter(o => o.status === 'Delivered').length / orders.length) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-crm-bg-deep rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-cyan-500 h-full rounded-full"
                  style={{ width: `${orders.length ? (orders.filter(o => o.status === 'Delivered').length / orders.length) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tables & Alerts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent Client Leads */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-crm-border-light">
            <h4 className="text-xs font-black tracking-wider text-white uppercase">
              🎯 Recent Leads Pipeline
            </h4>
            <button
              onClick={() => goToTab('leads')}
              className="text-[10px] font-bold text-blue-400 hover:underline"
            >
              View Board
            </button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {leads.slice(0, 5).map(l => (
              <div key={l.id} className="flex items-center justify-between bg-crm-bg-deep p-2.5 rounded-lg border border-crm-border-light">
                <div>
                  <div className="text-xs font-bold text-white leading-snug">{l.name}</div>
                  <div className="text-[10px] text-crm-text-muted mt-0.5">{l.company} · {l.city}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono font-bold text-green-400">{fmt(l.value || 0)}</div>
                  <span className={`inline-block text-[8px] font-extrabold px-1.5 py-0.5 rounded mt-1 bg-blue-500/10 text-blue-400 uppercase`}>
                    {l.status}
                  </span>
                </div>
              </div>
            ))}
            {leads.length === 0 && (
              <div className="text-center py-6 text-xs text-crm-text-dark">No leads registered</div>
            )}
          </div>
        </div>

        {/* Manufacturing Active Orders */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-crm-border-light">
            <h4 className="text-xs font-black tracking-wider text-white uppercase">
              🛒 Order Dispatch Status
            </h4>
            <button
              onClick={() => goToTab('orders')}
              className="text-[10px] font-bold text-blue-400 hover:underline"
            >
              Track Deliveries
            </button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {orders.filter(o => o.status !== 'Delivered').slice(0, 5).map(o => (
              <div key={o.id} className="flex items-center justify-between bg-crm-bg-deep p-2.5 rounded-lg border border-crm-border-light">
                <div>
                  <div className="text-xs font-bold text-white leading-snug">{o.ono}</div>
                  <div className="text-[10px] text-crm-text-muted mt-0.5">{o.dealer} · {o.product}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white font-mono">{o.qty} pcs</div>
                  <span className="inline-block text-[8px] font-extrabold px-1.5 py-0.5 rounded mt-1 bg-amber-500/10 text-amber-400 uppercase">
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
            {orders.filter(o => o.status !== 'Delivered').length === 0 && (
              <div className="text-center py-6 text-xs text-crm-text-dark">No active orders pending</div>
            )}
          </div>
        </div>

        {/* Critical Alerts and Active Tasks */}
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-crm-border-light">
            <h4 className="text-xs font-black tracking-wider text-white uppercase">
              ⚠️ Warning & Operations
            </h4>
            <span className="text-[9px] font-bold text-red-400">REALTIME</span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {/* Low Inventory Alert */}
            {products.filter(p => p.stock < p.minStock).map(p => (
              <div key={p.id} className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-2.5 text-xs flex gap-2">
                <span>📦</span>
                <div>
                  <span className="font-extrabold">{p.name}</span> is critically below minimum level (has <span className="font-mono font-bold">{p.stock}</span> left).
                </div>
              </div>
            ))}

            {/* Overdue payment Alert */}
            {payments.filter(p => p.status === 'Overdue').map(p => (
              <div key={p.id} className="bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg p-2.5 text-xs flex gap-2">
                <span>💳</span>
                <div>
                  Payment <span className="font-mono font-bold text-white">{p.pno}</span> for dealer <span className="font-bold">{p.dealer}</span> is past due.
                </div>
              </div>
            ))}

            {/* Tasks alerts */}
            {tasks.filter(t => t.status === 'Open').slice(0, 3).map(t => (
              <div key={t.id} className="bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg p-2.5 text-xs flex gap-2">
                <span>✅</span>
                <div className="flex-1">
                  <div className="font-semibold text-white">{t.title}</div>
                  <div className="text-[10px] text-crm-text-muted mt-0.5">Assigned: {t.assignee} · Due {t.dueDate}</div>
                </div>
              </div>
            ))}

            {products.filter(p => p.stock < p.minStock).length === 0 &&
             payments.filter(p => p.status === 'Overdue').length === 0 &&
             tasks.filter(t => t.status === 'Open').length === 0 && (
              <div className="text-center py-10 text-xs text-crm-text-dark">
                No active operational alerts or warnings. System nominal.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
