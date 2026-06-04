import React from 'react';
import { Lead, Order, Payment, Product, Expense } from '../types';
import { AreaChart, TrendingUp, DollarSign, Wallet } from 'lucide-react';

interface ReportsSectionProps {
  leads: Lead[];
  orders: Order[];
  payments: Payment[];
  products: Product[];
  expenses: Expense[];
}

export default function ReportsSection({
  leads,
  orders,
  payments,
  products,
  expenses
}: ReportsSectionProps) {
  // Analytical variables
  const totalRev = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + (o.amount || 0), 0);
  const totalClearedPayments = payments.filter(p => p.status === 'Received').reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalExp = expenses.filter(e => e.status === 'Paid').reduce((sum, e) => sum + (e.amount || 0), 0);
  const netProfit = totalRev - totalExp;

  const fmt = (n: number) => '₹' + n.toLocaleString('en-IN');
  const fmtLakh = (n: number) => '₹' + (n / 100000).toFixed(2) + ' Lakhs';

  // Lead status aggregation mapping
  const leadStatuses = ['New', 'Contacted', 'Follow Up', 'Quotation', 'Won', 'Lost'];
  const leadStats = leadStatuses.map(status => ({
    status,
    count: leads.filter(l => l.status === status).length
  }));
  const maxLeads = Math.max(...leadStats.map(s => s.count), 1);

  // Order status aggregation mapping
  const orderStatuses = ['Pending', 'Production', 'Dispatch', 'Delivered'];
  const orderStats = orderStatuses.map(status => ({
    status,
    count: orders.filter(o => o.status === status).length
  }));
  const maxOrders = Math.max(...orderStats.map(o => o.count), 1);

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="bg-crm-bg-card p-4 border border-crm-border rounded-xl">
        <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
          <AreaChart className="w-5 h-5 text-blue-400" /> Analytical financial summaries
        </h2>
        <p className="text-[10px] text-crm-text-muted mt-1 uppercase">Advanced audits, accounts ledger flow, sales margins and stocks metrics</p>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold tracking-wider text-crm-text-muted uppercase">Manufactured Sales Revenue</div>
            <div className="text-xl font-bold font-mono text-white mt-1.5">{fmt(totalRev)}</div>
            <div className="text-[10px] text-green-400 font-semibold mt-1">Delivered orders revenue</div>
          </div>
          <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold tracking-wider text-crm-text-muted uppercase">Vouchers Cleared</div>
            <div className="text-xl font-bold font-mono text-white mt-1.5">{fmt(totalClearedPayments)}</div>
            <div className="text-[10px] text-blue-400 font-semibold mt-1">Payments marked received</div>
          </div>
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold tracking-wider text-crm-text-muted uppercase">Operating Outflow Costs</div>
            <div className="text-xl font-bold font-mono text-white mt-1.5">{fmt(totalExp)}</div>
            <div className="text-[10px] text-red-400 font-semibold mt-1">Paid expenditures sum</div>
          </div>
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
            <TrendingUp className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold tracking-wider text-crm-text-muted uppercase">Audited Net Profit</div>
            <div className={`text-xl font-bold font-mono mt-1.5 ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {fmt(netProfit)}
            </div>
            <div className="text-[10px] text-crm-text-muted font-semibold mt-1">Net profit calculation</div>
          </div>
          <div className={`p-3 rounded-xl border ${
            netProfit >= 0 ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Aggregates progress bar charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6">
          <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-4">
            🎯 Leads Funnel breakdown by progress
          </h3>
          <div className="space-y-4">
            {leadStats.map(s => (
              <div key={s.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold font-mono">
                  <span className="text-white">{s.status}</span>
                  <span className="text-crm-text-muted">{s.count} Leads</span>
                </div>
                <div className="w-full bg-crm-bg-deep rounded-full h-2.5 overflow-hidden border border-crm-border">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(s.count / maxLeads) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-6 font-semibold">
          <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-4">
            🛒 Factory Manufacturing Orders completeness
          </h3>
          <div className="space-y-4">
            {orderStats.map(o => (
              <div key={o.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold font-mono">
                  <span className="text-white">{o.status}</span>
                  <span className="text-crm-text-muted">{o.count} Orders</span>
                </div>
                <div className="w-full bg-crm-bg-deep rounded-full h-2.5 overflow-hidden border border-crm-border">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(o.count / maxOrders) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Warehouse stocks summary list & Financial outline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-4 font-semibold">
          <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-3">
            📦 Warehouse Stocks summary checklist
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-crm-bg-deep border-b border-crm-border text-[9px] font-extrabold text-crm-text-muted uppercase tracking-wider">
                  <th className="p-3">Model</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Price Rate</th>
                  <th className="p-3">Physical Stock</th>
                  <th className="p-3">Valuation (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crm-border text-crm-text-primary">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-crm-bg-item/40">
                    <td className="p-3 font-extrabold text-white text-sm">{p.name}</td>
                    <td className="p-3 font-mono font-bold text-crm-text-muted">{p.sku}</td>
                    <td className="p-3 font-mono text-green-400 font-bold">{fmt(p.price)}</td>
                    <td className={`p-3 font-mono font-bold ${p.stock <= p.minStock ? 'text-red-400' : 'text-green-400'}`}>
                      {p.stock} pcs
                    </td>
                    <td className="p-3 font-mono font-bold text-white">{fmt(p.price * p.stock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-crm-bg-card border border-crm-border rounded-xl p-5">
          <h3 className="text-xs font-black tracking-wider text-white uppercase border-b border-crm-border-light pb-3 mb-4">
            ⚜️ Audited Corporate Statement
          </h3>
          <div className="space-y-4 text-xs font-semibold">
            {[
              { label: 'Total Revenue (Fulfill Delivered Orders)', val: totalRev, color: 'text-green-400' },
              { label: 'Cleared Incoming Payments (NEFT, UPI, Cheques)', val: totalClearedPayments, color: 'text-blue-400' },
              { label: 'Accounts Receivable Overdue sum', val: payments.filter(p => p.status === 'Overdue').reduce((a, b) => a + b.amount, 0), color: 'text-red-400' },
              { label: 'Audited Expenses debit ledger sum', val: totalExp, color: 'text-red-400 font-bold' },
              { label: 'Estimated Net Cash Flow Profit margin', val: netProfit, color: netProfit >= 0 ? 'text-green-400 font-extrabold text-sm' : 'text-red-400 font-extrabold text-sm' }
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center py-2.5 border-b border-crm-border-light last:border-0">
                <span className="text-crm-text-muted">{row.label}</span>
                <span className={`font-mono font-bold ${row.color}`}>{fmt(row.val)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
