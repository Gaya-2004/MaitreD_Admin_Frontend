import React, { useState, useEffect } from 'react';
import { cashierService } from '../services/api';
import {
  Users,
  Plus,
  KeyRound,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader,
  Building2,
} from 'lucide-react';

const CashierManagement = ({ restaurantId = null, restaurants = [] }) => {
  const [cashiers, setCashiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFilterRestaurant, setSelectedFilterRestaurant] = useState(
    restaurantId ? String(restaurantId) : 'ALL'
  );

  // Create modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    restaurant_id: restaurantId ? String(restaurantId) : '',
  });
  const [creating, setCreating] = useState(false);

  // Reset password modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const effectiveFilter = restaurantId ? String(restaurantId) : selectedFilterRestaurant;

  const fetchCashiers = async () => {
    setLoading(true);
    setError('');
    try {
      const ridParam = effectiveFilter && effectiveFilter !== 'ALL' ? parseInt(effectiveFilter, 10) : null;
      const data = await cashierService.getCashiers(ridParam);
      setCashiers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load cashier accounts');
      setCashiers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCashiers([]);
    fetchCashiers();
  }, [effectiveFilter]);

  useEffect(() => {
    if (restaurantId) {
      setSelectedFilterRestaurant(String(restaurantId));
      setCreateForm((prev) => ({ ...prev, restaurant_id: String(restaurantId) }));
    }
  }, [restaurantId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    const targetRid = restaurantId || createForm.restaurant_id;
    if (!targetRid) {
      setError('Please select a restaurant for the cashier account.');
      return;
    }
    if (!createForm.email.trim() || !createForm.password) {
      setError('Email and password are required.');
      return;
    }
    if (createForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (createForm.password !== createForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setCreating(true);
    try {
      await cashierService.createCashier({
        name: createForm.name.trim() || undefined,
        email: createForm.email.trim().toLowerCase(),
        password: createForm.password,
        restaurant_id: parseInt(targetRid, 10),
      });
      setShowCreateModal(false);
      setCreateForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        restaurant_id: restaurantId ? String(restaurantId) : '',
      });
      await fetchCashiers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create cashier account');
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }
    setResetting(true);
    setError('');
    try {
      await cashierService.resetPassword(resetTarget.id, newPassword);
      setResetTarget(null);
      setNewPassword('');
      setConfirmNewPassword('');
      alert(`Password updated for ${resetTarget.email}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reset cashier password');
    } finally {
      setResetting(false);
    }
  };

  const handleToggleActive = async (cashier) => {
    try {
      await cashierService.updateCashier(cashier.id, { is_active: !cashier.is_active });
      await fetchCashiers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update cashier status');
    }
  };

  const handleDelete = async (cashier) => {
    if (!window.confirm(`Delete cashier account ${cashier.email}?`)) return;
    try {
      await cashierService.deleteCashier(cashier.id);
      await fetchCashiers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete cashier account');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          background: '#fff',
          padding: '20px 24px',
          borderRadius: '16px',
          border: '1px solid #eceef2',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={20} color="#DF9B34" />
            Cashier POS Accounts
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#6b7280' }}>
            Each cashier login is permanently locked to one restaurant and cannot switch branches.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {!restaurantId && restaurants.length > 0 && (
            <select
              value={selectedFilterRestaurant}
              onChange={(e) => setSelectedFilterRestaurant(e.target.value)}
              style={{
                padding: '9px 14px',
                borderRadius: '10px',
                border: '1px solid #d1d5db',
                fontSize: '13px',
                fontWeight: 600,
                background: '#fff',
              }}
            >
              <option value="ALL">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => {
              setError('');
              setShowCreateModal(true);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #DF9B34 0%, #C58326 100%)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            <Plus size={16} />
            Create Cashier
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #eceef2', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280' }}>
            <Loader size={24} className="spinner" style={{ margin: '0 auto 8px' }} />
            Loading cashier accounts...
          </div>
        ) : cashiers.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
            No cashier accounts found for this selection.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#f8fafc', fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>
                <th style={{ padding: '14px 18px' }}>Cashier</th>
                <th style={{ padding: '14px 18px' }}>Login ID (Email)</th>
                <th style={{ padding: '14px 18px' }}>Assigned Restaurant</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cashiers.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '14px' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#111827' }}>{c.name}</td>
                  <td style={{ padding: '14px 18px', color: '#374151', fontFamily: 'monospace' }}>{c.email}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '8px', background: '#fffbeb', color: '#92400e', fontSize: '12px', fontWeight: 600 }}>
                      <Building2 size={13} />
                      {c.restaurant_name || `Restaurant #${c.restaurant_id}`}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <button
                      onClick={() => handleToggleActive(c)}
                      style={{
                        border: 'none',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: c.is_active ? '#dcfce7' : '#fee2e2',
                        color: c.is_active ? '#166534' : '#991b1b',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <CheckCircle2 size={12} />
                      {c.is_active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button
                        onClick={() => {
                          setError('');
                          setNewPassword('');
                          setConfirmNewPassword('');
                          setResetTarget(c);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb',
                          background: '#fff',
                          color: '#374151',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <KeyRound size={13} />
                        Reset Password
                      </button>
                      <button
                        onClick={() => handleDelete(c)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: '1px solid #fee2e2',
                          background: '#fef2f2',
                          color: '#dc2626',
                          cursor: 'pointer',
                        }}
                        title="Delete cashier"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Cashier Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '440px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Create Cashier Account</h3>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {!restaurantId && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Assigned Restaurant *</label>
                  <select
                    required
                    value={createForm.restaurant_id}
                    onChange={(e) => setCreateForm({ ...createForm, restaurant_id: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                  >
                    <option value="">Select restaurant...</option>
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Full Name</label>
                <input
                  type="text"
                  placeholder="Cashier display name"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Login Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. cashier_branch@maitred.com"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Password (min 6 chars) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Confirm Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={createForm.confirmPassword}
                  onChange={(e) => setCreateForm({ ...createForm, confirmPassword: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={creating} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: '#DF9B34', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  {creating ? 'Creating...' : 'Create Cashier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '420px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Reset Cashier Password</h3>
              <button onClick={() => setResetTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
              Set a new password for <strong>{resetTarget.email}</strong> ({resetTarget.restaurant_name || `Restaurant #${resetTarget.restaurant_id}`}).
            </p>
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>New Password (min 6 chars) *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Confirm New Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setResetTarget(null)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={resetting} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: '#DF9B34', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  {resetting ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierManagement;
