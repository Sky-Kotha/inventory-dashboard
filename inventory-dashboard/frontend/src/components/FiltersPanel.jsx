import React from 'react';

/**
 * Filters: date range (required), movement type, warehouse dropdown.
 */
export default function FiltersPanel({ filters, onChange, warehouses, onApply, loading }) {
  function handle(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>🔍 Filters</h2>
      <div style={styles.row}>
        {/* Date from */}
        <div style={styles.group}>
          <label style={styles.label}>From *</label>
          <input
            type="date"
            value={filters.from}
            onChange={e => handle('from', e.target.value)}
            style={styles.input}
          />
        </div>

        {/* Date to */}
        <div style={styles.group}>
          <label style={styles.label}>To *</label>
          <input
            type="date"
            value={filters.to}
            onChange={e => handle('to', e.target.value)}
            style={styles.input}
          />
        </div>

        {/* Type */}
        <div style={styles.group}>
          <label style={styles.label}>Movement Type</label>
          <select
            value={filters.type}
            onChange={e => handle('type', e.target.value)}
            style={styles.input}
          >
            <option value="ALL">All</option>
            <option value="IN">IN</option>
            <option value="OUT">OUT</option>
          </select>
        </div>

        {/* Warehouse */}
        <div style={styles.group}>
          <label style={styles.label}>Warehouse</label>
          <select
            value={filters.warehouse}
            onChange={e => handle('warehouse', e.target.value)}
            style={styles.input}
          >
            <option value="ALL">All</option>
            {warehouses.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>

        {/* Apply */}
        <button
          onClick={onApply}
          disabled={!filters.from || !filters.to || loading}
          style={{
            ...styles.btn,
            opacity: (!filters.from || !filters.to || loading) ? 0.5 : 1,
            alignSelf: 'flex-end',
          }}
        >
          {loading ? 'Loading…' : 'Apply Filters'}
        </button>
      </div>
      {(!filters.from || !filters.to) && (
        <p style={styles.hint}>⚠ Date range is required</p>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '20px 24px',
  },
  title: { fontSize: '1rem', marginBottom: 14 },
  row: { display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' },
  group: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 150 },
  label: { fontSize: '.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.05em' },
  input: {
    background: '#0f1117',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '8px 10px',
    color: 'var(--text)',
    fontSize: '.9rem',
  },
  btn: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '9px 20px',
    fontWeight: 600,
    height: 38,
  },
  hint: { marginTop: 8, color: '#f59e0b', fontSize: '.8rem' },
};
