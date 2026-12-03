import React, { useState, useEffect } from 'react';
import MobileAppSalesReport from './MobileAppSalesReport';
import CashierSalesReport from './CashierSalesReport';
import TotalSalesReport from './TotalSalesReport';
import {
  TrendingUp,
  CreditCard,
  Package,
  PieChart,
  Activity,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Printer,
  Smartphone,
  Receipt
} from 'lucide-react';
import { reportsService } from '../services/api';
import ReportView from './ReportView';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const ReportsManagement = ({ restaurantId = null }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('weekly');
  const [reportPrintType, setReportPrintType] = useState(null);
  const [activeSalesReport, setActiveSalesReport] = useState(null); // 'mobile' | 'cashier' | 'total'

  useEffect(() => {
    let active = true;
    const fetchReports = async () => {
      setLoading(true);
      setData(null);
      try {
        const params = { period };
        if (restaurantId) params.restaurant_id = restaurantId;
        const result = await reportsService.getReports(params);
        if (active) setData(result);
      } catch (err) {
        console.error("Failed to fetch reports", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchReports();
    return () => { active = false; };
  }, [restaurantId, period]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <Activity size={48} style={{ margin: '0 auto 20px', color: 'var(--primary)' }} className="spin-animation" />
        <p style={{ color: 'var(--text-secondary)' }}>Loading analytics...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load analytics data.</p>
      </div>
    );
  }

  const {
    summary,
    chart_data,
    payment_methods,
    top_items,
    order_breakdown,
    total_orders,
    category_sales = [],
    cancelled_orders_count = 0,
    cancelled_amount = 0,
    refunds_count = 0,
    refunds_amount = 0,
    expenses_total = 0,
    tax_collected = 0,
    net_profit = 0,
  } = data;

  const statCards = [
    {
      title: "Today's Revenue",
      value: `₹${(summary.today_revenue?.value || 0).toLocaleString()}`,
      change: summary.today_revenue?.change || '0%',
      icon: IndianRupee,
      bgColor: '#ff6b35',
      lightBg: 'rgba(255, 107, 53, 0.1)',
      positive: (summary.today_revenue?.change || '').startsWith('+')
    },
    {
      title: "Weekly Revenue",
      value: `₹${(summary.weekly_revenue?.value || 0).toLocaleString()}`,
      change: summary.weekly_revenue?.change || '0%',
      icon: IndianRupee,
      bgColor: '#2d7a4a',
      lightBg: 'rgba(45, 122, 74, 0.1)',
      positive: (summary.weekly_revenue?.change || '').startsWith('+')
    },
    {
      title: "Monthly Revenue",
      value: `₹${(summary.monthly_revenue?.value || 0).toLocaleString()}`,
      change: summary.monthly_revenue?.change || '0%',
      icon: IndianRupee,
      bgColor: '#ffaa71',
      lightBg: 'rgba(255, 170, 113, 0.1)',
      positive: (summary.monthly_revenue?.change || '').startsWith('+')
    },
    {
      title: "Yearly Revenue",
      value: `₹${(summary.yearly_revenue?.value || 0).toLocaleString()}`,
      change: summary.yearly_revenue?.change || 'YTD',
      icon: IndianRupee,
      bgColor: '#4f46e5',
      lightBg: 'rgba(79, 70, 229, 0.1)',
      positive: true
    },
    {
      title: "Avg. Order Value",
      value: `₹${Math.round(summary.avg_order_value?.value || 0).toLocaleString()}`,
      change: summary.avg_order_value?.change || '0%',
      icon: IndianRupee,
      bgColor: '#8fceaa',
      lightBg: 'rgba(143, 206, 170, 0.1)',
      positive: (summary.avg_order_value?.change || '').startsWith('+')
    }
  ];

  if (activeSalesReport === 'mobile') {
    return (
      <div className="page-container admin-page-mobile-wrapper" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <MobileAppSalesReport onBack={() => setActiveSalesReport(null)} />
      </div>
    );
  }

  if (activeSalesReport === 'cashier') {
    return (
      <div className="page-container admin-page-mobile-wrapper" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <CashierSalesReport onBack={() => setActiveSalesReport(null)} />
      </div>
    );
  }

  if (activeSalesReport === 'total') {
    return (
      <div className="page-container admin-page-mobile-wrapper" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <TotalSalesReport onBack={() => setActiveSalesReport(null)} />
      </div>
    );
  }

  if (reportPrintType) {
    return (
      <div className="page-container admin-page-mobile-wrapper" style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <ReportView 
          type={reportPrintType} 
          onBack={() => setReportPrintType(null)} 
        />
      </div>
    );
  }

  return (
    <div className="page-container admin-page-mobile-wrapper" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div className="desktop-only" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px', color: 'black' }}>
            Reports & Analytics {summary?.restaurant_name ? `· ${summary.restaurant_name}` : ''}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Restaurant-isolated sales, taxes, expenses & profit analytics
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', background: '#f1f5f9', padding: '4px', borderRadius: '10px' }}>
          {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: period === p ? '#DF9B34' : 'transparent',
                color: period === p ? '#1A1918' : '#475569',
                fontWeight: 700,
                fontSize: '12px',
                textTransform: 'capitalize',
                cursor: 'pointer',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid-responsive" style={{ marginBottom: '24px' }}>
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} style={{
              background: 'var(--surface)',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: card.bgColor,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={20} />
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: card.positive ? '#2d7a4a' : '#d94343',
                  fontSize: '13px',
                  fontWeight: '600'
                }}>
                  {card.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {card.change}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
                  {card.value}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  {card.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily Bill Reports Section */}
      <div style={{
        background: 'var(--surface)',
        borderRadius: '12px',
        padding: '24px',
        border: '1px solid var(--border)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px', color: 'black' }}>Daily Bill Reports</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>Generate and print detailed reports for today's sales.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="secondary-button" onClick={() => setReportPrintType('hourly')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', fontWeight: '500' }}>
            <Printer size={16} /> Hourly Report
          </button>
          <button className="secondary-button" onClick={() => setReportPrintType('item')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', fontWeight: '500' }}>
            <Printer size={16} /> Item Wise Report
          </button>
          <button
            id="total-sales-report-btn"
            onClick={() => setActiveSalesReport('total')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              color: 'white',
              border: '1px solid #334155',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.25)',
              transition: 'all 0.2s ease'
            }}
          >
            <TrendingUp size={16} color="#38bdf8" /> Total Sales (All C & M)
          </button>
          <button
            id="cashier-sales-report-btn"
            onClick={() => setActiveSalesReport('cashier')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
              transition: 'all 0.2s ease'
            }}
          >
            <CreditCard size={16} /> Cashier Sales (C)
          </button>
          <button
            id="mobile-app-sales-report-btn"
            onClick={() => setActiveSalesReport('mobile')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #ff8c42 0%, #ea580c 100%)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
              transition: 'all 0.2s ease'
            }}
          >
            <Smartphone size={16} /> Mobile App Sales (M)
          </button>
        </div>
      </div>

      <div className="reports-charts-grid" style={{ marginBottom: '24px', display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {/* Revenue Trend Chart */}
        <div style={{
          background: 'var(--surface)',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <Activity size={18} color="var(--primary)" />
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Revenue Trend</h2>
          </div>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart_data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff8c42" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ff8c42" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border-color)" opacity={0.5} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'var(--text-secondary)', fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'var(--text-secondary)', fontWeight: 500 }}
                  tickFormatter={(val) => `₹${val / 1000}K`}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                  itemStyle={{ color: 'var(--primary)', fontWeight: 700 }}
                  labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--primary)"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 8, fill: 'var(--primary)', stroke: 'white', strokeWidth: 3 }}
                  label={{ position: 'top', fill: 'var(--text-dark)', fontSize: 11, fontWeight: 700, formatter: (val) => `₹${(val/1000).toFixed(1)}K` }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods */}
        <div style={{
          background: 'var(--surface)',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <PieChart size={18} color="#ff6b35" />
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Payment Methods</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {payment_methods.map((method, idx) => {
              const maxAmount = Math.max(...payment_methods.map(m => m.value));
              const percentage = maxAmount > 0 ? (method.value / maxAmount) * 100 : 0;
              const colors = ['#ff6b35', '#2d7a4a', '#f4a261', '#6c757d'];

              return (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                    <span style={{ fontWeight: '500' }}>{method.name}</span>
                    <span style={{ fontWeight: '600' }}>₹{method.value.toLocaleString()}</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${percentage}%`,
                      background: colors[idx % colors.length],
                      borderRadius: '4px'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid-responsive-2">
        {/* Top Selling Items */}
        <div style={{
          background: 'var(--surface)',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <Package size={18} color="#ff6b35" />
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Top Selling Items</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {top_items.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No items sold yet.</p>
            ) : top_items.map((item, idx) => {
              const maxOrders = Math.max(...top_items.map(i => i.orders));
              const percentage = maxOrders > 0 ? (item.orders / maxOrders) * 100 : 0;

              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: '#ff6b35',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                      <span style={{ fontWeight: '500' }}>{item.name}</span>
                      <span style={{ fontWeight: '600' }}>₹{item.revenue.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', flex: 1, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${percentage}%`,
                          background: '#ff6b35',
                          borderRadius: '3px'
                        }} />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', width: '30px', textAlign: 'right' }}>
                        {item.orders}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Breakdown */}
        <div style={{
          background: 'var(--surface)',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <TrendingUp size={18} color="#ff6b35" />
            <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Order Breakdown</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {order_breakdown.map((breakdown, idx) => {
              const maxBreakdown = Math.max(...order_breakdown.map(b => b.value));
              const percentage = total_orders > 0 ? (breakdown.value / total_orders) * 100 : 0;
              const barPercentage = maxBreakdown > 0 ? (breakdown.value / maxBreakdown) * 100 : 0;
              const colors = ['#ff6b35', '#2d7a4a', '#6c757d'];

              return (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                    <span style={{ fontWeight: '500' }}>{breakdown.name}</span>
                    <span style={{ fontWeight: '600' }}>{breakdown.value} <span style={{ color: 'var(--text-secondary)', fontWeight: 'normal', fontSize: '11px' }}>({percentage.toFixed(0)}%)</span></span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${barPercentage}%`,
                      background: colors[idx % colors.length],
                      borderRadius: '4px'
                    }} />
                  </div>
                </div>
              );
            })}

            <div style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total Orders Today</span>
              <span style={{ fontSize: '24px', fontWeight: '700', color: '#ff6b35' }}>{total_orders}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profit, Expenses, Tax, Refunds, Cancelled & Category Sales */}
      <div className="grid-responsive-2" style={{ marginTop: '24px', gap: '24px' }}>
        <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Financial & Operational Breakdown ({period})</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>TAX COLLECTED</div>
              <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px' }}>₹{Number(tax_collected || 0).toLocaleString()}</div>
            </div>
            <div style={{ padding: '12px', borderRadius: '10px', background: '#fef2f2' }}>
              <div style={{ fontSize: '11px', color: '#991b1b', fontWeight: 700 }}>EXPENSES</div>
              <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px', color: '#b91c1c' }}>₹{Number(expenses_total || 0).toLocaleString()}</div>
            </div>
            <div style={{ padding: '12px', borderRadius: '10px', background: '#fff7ed' }}>
              <div style={{ fontSize: '11px', color: '#9a3412', fontWeight: 700 }}>CANCELLED ({cancelled_orders_count})</div>
              <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px', color: '#c2410c' }}>₹{Number(cancelled_amount || 0).toLocaleString()}</div>
            </div>
            <div style={{ padding: '12px', borderRadius: '10px', background: '#fffbeb' }}>
              <div style={{ fontSize: '11px', color: '#92400e', fontWeight: 700 }}>REFUNDS ({refunds_count})</div>
              <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px', color: '#b45309' }}>₹{Number(refunds_amount || 0).toLocaleString()}</div>
            </div>
          </div>
          <div style={{ marginTop: '14px', padding: '14px', borderRadius: '10px', background: '#ecfdf5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#065f46', fontSize: '14px' }}>Net Profit (Revenue - Expenses - Refunds)</span>
            <span style={{ fontWeight: 800, color: '#047857', fontSize: '20px' }}>₹{Number(net_profit || 0).toLocaleString()}</span>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Category-Wise Sales</h2>
          {category_sales.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No category sales recorded in this period.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {category_sales.slice(0, 8).map((cat, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ fontWeight: 600 }}>{cat.name} ({cat.qty} qty)</span>
                  <span style={{ fontWeight: 700 }}>₹{Number(cat.revenue || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsManagement;
