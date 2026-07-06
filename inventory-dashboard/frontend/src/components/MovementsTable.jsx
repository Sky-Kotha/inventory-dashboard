import React, { useState } from 'react';

const PAGE_SIZE = 10;

/**
 * Displays movements in a paginated table (10 rows per page).
 */
export default function MovementsTable({ data }) {
  const [page, setPage] = useState(1);
  const total = data.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const rows = data.slice(start, start + PAGE_SIZE);

  // Reset to page 1 whenever data changes
  React.useEffect(() => setPage(1), [data]);

  function fmt(ts) {
    try { return new Date(ts).toLocaleString(); }
    catch { return ts; }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.title}>📋 Stock Movements</h2>
        <span style={styles.count}>{total.toLocaleString()} records</span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr>
              {['Date / Time', 'SKU', 'Type', 'Quantity', 'Warehouse'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ ...styles.td, textAlign: 'center', color: 'var(--muted)', padding: 32 }}>
                  No records found for the selected filters.
                </td>
              </tr>
            ) : rows.map((m, i) => (
              <tr key={m.id ?? i} style={{ background: i % 2 === 0 ? 'transparent' : '#161926' }}>
                <td style={styles.td}>{fmt(m.timestamp)}</td>
                <td style={{ ...styles.td, fontWeight: 600 }}>{m.sku}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    background: m.movementType === 'IN' ? '#064e3b' : '#450a0a',
                    color: m.movementType === 'IN' ? '#10b981' : '#ef4444',
                  }}>
                    {m.movementType}
                  </span>
                </td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{m.quantity.toLocaleString()}</td>
                <td style={{ ...styles.td, color: 'var(--muted)' }}>{m.warehouse ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={styles.pagination}>
        <button onClick={() => setPage(1)} disabled={page === 1} style={styles.pgBtn}>«</button>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={styles.pgBtn}>‹</button>
        <span style={styles.pgInfo}>Page {page} of {totalPages}</span>
        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={styles.pgBtn}>›</button>
        <button onClick={() => setPage(totalPages)} disabled={page === totalPages} style={styles.pgBtn}>»</button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid var(--border)',
  },
  title: { fontSize: '1rem' },
  count: { fontSize: '.8rem', color: 'var(--muted)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '10px 16px',
    textAlign: 'left',
    fontSize: '.75rem',
    textTransform: 'uppercase',
    letterSpacing: '.05em',
    color: 'var(--muted)',
    borderBottom: '1px solid var(--border)',
    background: 'var(--surface)',
  },
  td: { padding: '10px 16px', fontSize: '.88rem', borderBottom: '1px solid #1e2130' },
  badge: {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 20,
    fontSize: '.78rem',
    fontWeight: 700,
    letterSpacing: '.04em',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    padding: '14px',
    borderTop: '1px solid var(--border)',
  },
  pgBtn: {
    background: '#0f1117',
    border: '1px solid var(--border)',
    borderRadius: 6,
    color: 'var(--text)',
    padding: '4px 12px',
    fontSize: '.9rem',
    cursor: 'pointer',
  },
  pgInfo: { color: 'var(--muted)', fontSize: '.85rem', padding: '0 6px' },
};
