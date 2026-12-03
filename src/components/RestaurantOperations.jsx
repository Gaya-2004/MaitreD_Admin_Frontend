import React, { useState, useEffect } from 'react';
import { operationsService } from '../services/api';
import { Receipt, Percent, Tag, Plus, Trash2, AlertCircle, Loader } from 'lucide-react';

const RestaurantOperations = ({ restaurantId = null }) => {
  const [activeTab, setActiveTab] = useState('expenses');
  const [expenses, setExpenses] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Forms
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Supplies',
    amount: '',
    payment_method: 'Cash',
    expense_date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [taxForm, setTaxForm] = useState({
    name: '',
    rate: '',
    tax_type: 'GST',
    is_default: false,
  });
  const [discountForm, setDiscountForm] = useState({
    code: '',
    description: '',
    discount_type: 'PERCENT',
    value: '',
    min_order_amount: '0',
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = restaurantId ? { restaurant_id: restaurantId } : {};
      const [expRes, taxRes, discRes] = await Promise.all([
        operationsService.getExpenses(params),
        operationsService.getTaxes(params),
        operationsService.getDiscounts(params),
      ]);
      setExpenses(Array.isArray(expRes) ? expRes : []);
      setTaxes(Array.isArray(taxRes) ? taxRes : []);
      setDiscounts(Array.isArray(discRes) ? discRes : []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load restaurant operations data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setExpenses([]);
    setTaxes([]);
    setDiscounts([]);
    loadData();
  }, [restaurantId]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await operationsService.createExpense({
        ...expenseForm,
        amount: parseFloat(expenseForm.amount),
        ...(restaurantId ? { restaurant_id: restaurantId } : {}),
      });
      setExpenseForm({
        title: '',
        category: 'Supplies',
        amount: '',
        payment_method: 'Cash',
        expense_date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await operationsService.deleteExpense(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete expense');
    }
  };

  const handleAddTax = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await operationsService.createTax({
        ...taxForm,
        rate: parseFloat(taxForm.rate),
        is_active: true,
        ...(restaurantId ? { restaurant_id: restaurantId } : {}),
      });
      setTaxForm({ name: '', rate: '', tax_type: 'GST', is_default: false });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create tax rule');
    }
  };

  const handleToggleTaxDefault = async (tax) => {
    try {
      await operationsService.updateTax(tax.id, { is_default: !tax.is_default, is_active: true });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update tax rule');
    }
  };

  const handleDeleteTax = async (id) => {
    try {
      await operationsService.deleteTax(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete tax rule');
    }
  };

  const handleAddDiscount = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await operationsService.createDiscount({
        ...discountForm,
        value: parseFloat(discountForm.value),
        min_order_amount: parseFloat(discountForm.min_order_amount || '0'),
        is_active: true,
        ...(restaurantId ? { restaurant_id: restaurantId } : {}),
      });
      setDiscountForm({ code: '', description: '', discount_type: 'PERCENT', value: '', min_order_amount: '0' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create discount');
    }
  };

  const handleToggleDiscount = async (disc) => {
    try {
      await operationsService.updateDiscount(disc.id, { is_active: !disc.is_active });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update discount');
    }
  };

  const handleDeleteDiscount = async (id) => {
    try {
      await operationsService.deleteDiscount(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete discount');
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[
          { id: 'expenses', label: 'Expenses', icon: Receipt },
          { id: 'taxes', label: 'Tax Rules', icon: Percent },
          { id: 'discounts', label: 'Discounts & Coupons', icon: Tag },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                border: active ? '1px solid #DF9B34' : '1px solid #e5e7eb',
                background: active ? '#fffbeb' : '#fff',
                color: active ? '#b45309' : '#374151',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div style={{ padding: '12px 16px', borderRadius: '10px', background: '#fef2f2', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280', background: '#fff', borderRadius: '16px' }}>
          <Loader size={24} className="spinner" style={{ margin: '0 auto 8px' }} />
          Loading restaurant records...
        </div>
      ) : (
        <>
          {activeTab === 'expenses' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <form onSubmit={handleAddExpense} style={{ background: '#fff', padding: '20px', borderRadius: '16px', border: '1px solid #eceef2', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Expense Title *</label>
                  <input required value={expenseForm.title} onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })} placeholder="Vegetables, Gas, Rent..." style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Category</label>
                  <select value={expenseForm.category} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="Supplies">Supplies</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Staff">Staff</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Amount (₹) *</label>
                  <input type="number" step="0.01" min="1" required value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Payment Method</label>
                  <select value={expenseForm.payment_method} onChange={(e) => setExpenseForm({ ...expenseForm, payment_method: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Date</label>
                  <input type="date" value={expenseForm.expense_date} onChange={(e) => setExpenseForm({ ...expenseForm, expense_date: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <button type="submit" style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', background: '#DF9B34', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Plus size={16} /> Add Expense
                </button>
              </form>

              <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #eceef2', overflowX: 'auto' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '14px' }}>Recorded Expenses ({expenses.length})</strong>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#b91c1c' }}>Total: ₹{totalExpenses.toFixed(2)}</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Date</th>
                      <th style={{ padding: '12px 16px' }}>Title</th>
                      <th style={{ padding: '12px 16px' }}>Category</th>
                      <th style={{ padding: '12px 16px' }}>Method</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.length === 0 ? (
                      <tr><td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>No expenses recorded yet for this restaurant.</td></tr>
                    ) : expenses.map((ex) => (
                      <tr key={ex.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px' }}>{ex.expense_date}</td>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{ex.title}</td>
                        <td style={{ padding: '12px 16px' }}>{ex.category}</td>
                        <td style={{ padding: '12px 16px' }}>{ex.payment_method}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700 }}>₹{Number(ex.amount).toFixed(2)}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button onClick={() => handleDeleteExpense(ex.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'taxes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <form onSubmit={handleAddTax} style={{ background: '#fff', padding: '20px', borderRadius: '16px', border: '1px solid #eceef2', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Tax Name *</label>
                  <input required value={taxForm.name} onChange={(e) => setTaxForm({ ...taxForm, name: e.target.value })} placeholder="e.g. Standard GST 5%" style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Rate (%) *</label>
                  <input type="number" step="0.1" min="0" required value={taxForm.rate} onChange={(e) => setTaxForm({ ...taxForm, rate: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Type</label>
                  <select value={taxForm.tax_type} onChange={(e) => setTaxForm({ ...taxForm, tax_type: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="GST">GST</option>
                    <option value="CGST">CGST</option>
                    <option value="SGST">SGST</option>
                    <option value="SERVICE">Service Tax</option>
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, paddingBottom: '8px' }}>
                  <input type="checkbox" checked={taxForm.is_default} onChange={(e) => setTaxForm({ ...taxForm, is_default: e.target.checked })} />
                  Default Rate
                </label>
                <button type="submit" style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', background: '#DF9B34', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Plus size={16} /> Add Tax
                </button>
              </form>

              <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #eceef2', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Name</th>
                      <th style={{ padding: '12px 16px' }}>Type</th>
                      <th style={{ padding: '12px 16px' }}>Rate (%)</th>
                      <th style={{ padding: '12px 16px' }}>Default</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxes.length === 0 ? (
                      <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>No tax rules configured.</td></tr>
                    ) : taxes.map((t) => (
                      <tr key={t.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{t.name}</td>
                        <td style={{ padding: '12px 16px' }}>{t.tax_type}</td>
                        <td style={{ padding: '12px 16px', fontWeight: 700 }}>{t.rate}%</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={() => handleToggleTaxDefault(t)} style={{ padding: '4px 10px', borderRadius: '999px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700, background: t.is_default ? '#dcfce7' : '#f1f5f9', color: t.is_default ? '#166534' : '#475569' }}>
                            {t.is_default ? 'Default' : 'Set Default'}
                          </button>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button onClick={() => handleDeleteTax(t.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'discounts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <form onSubmit={handleAddDiscount} style={{ background: '#fff', padding: '20px', borderRadius: '16px', border: '1px solid #eceef2', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Code *</label>
                  <input required value={discountForm.code} onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value.toUpperCase() })} placeholder="SAVE10" style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Type</label>
                  <select value={discountForm.discount_type} onChange={(e) => setDiscountForm({ ...discountForm, discount_type: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Value *</label>
                  <input type="number" step="0.01" min="0" required value={discountForm.value} onChange={(e) => setDiscountForm({ ...discountForm, value: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>Min Order (₹)</label>
                  <input type="number" step="1" min="0" value={discountForm.min_order_amount} onChange={(e) => setDiscountForm({ ...discountForm, min_order_amount: e.target.value })} style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <button type="submit" style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', background: '#DF9B34', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Plus size={16} /> Add Discount
                </button>
              </form>

              <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #eceef2', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Code</th>
                      <th style={{ padding: '12px 16px' }}>Discount</th>
                      <th style={{ padding: '12px 16px' }}>Min Order</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {discounts.length === 0 ? (
                      <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>No discounts configured.</td></tr>
                    ) : discounts.map((d) => (
                      <tr key={d.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 700, fontFamily: 'monospace' }}>{d.code}</td>
                        <td style={{ padding: '12px 16px' }}>{d.discount_type === 'PERCENT' ? `${d.value}%` : `₹${d.value}`}</td>
                        <td style={{ padding: '12px 16px' }}>₹{d.min_order_amount || 0}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={() => handleToggleDiscount(d)} style={{ padding: '4px 10px', borderRadius: '999px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 700, background: d.is_active ? '#dcfce7' : '#fee2e2', color: d.is_active ? '#166534' : '#991b1b' }}>
                            {d.is_active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button onClick={() => handleDeleteDiscount(d.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RestaurantOperations;
