import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import FiltersPanel from './components/FiltersPanel';
import MovementsTable from './components/MovementsTable';
import Charts from './components/Charts';
import { fetchMovements, fetchWarehouses } from './utils/api';

/**
 * Root page. Single-page layout:
 *   - Upload / SHA verification section
 *   - Filters
 *   - Charts (pie + time-series)
 *   - Table (paginated)
 */
export default function App() {
  // Default date range: last 3 months
  const today = new Date().toISOString().substring(0, 10);
  const threeMonthsAgo = new Date(Date.now() - 90 * 86400000).toISOString().substring(0, 10);

  const [filters, setFilters] = useState({ from: threeMonthsAgo, to: today, type: 'ALL', warehouse: 'ALL' });
  const [warehouses, setWarehouses] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadDone, setUploadDone] = useState(false);

  // Load warehouses on mount
  useEffect(() => {
    fetchWarehouses().then(setWarehouses).catch(() => {});
  }, []);

  // Load initial data on mount (uses seed file from backend)
  useEffect(() => {
    loadMovements();
  }, []);

  async function loadMovements() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMovements(filters);
      setMovements(data);
    } catch (e) {
      setError('Failed to load data from backend: ' + (e.response?.data?.error || e.message));
    } finally {
      setLoading(false);
    }
  }

  /** Called after a successful file upload — refreshes everything */
  async function handleUploadSuccess() {
    setUploadDone(true);
    // Reload warehouses (new file may have different warehouses)
    try { const wh = await fetchWarehouses(); setWarehouses(wh); } catch {}
    // Load with current filters
    await loadMovements();
  }

  return (
    <div style={layout.page}>
      {/* Header */}
      <header style={layout.header}>
        <h1 style={layout.logo}>📦 Inventory Movement Dashboard</h1>
        {uploadDone && <span style={layout.badge}>✅ Custom dataset loaded</span>}
      </header>

      <main style={layout.main}>
        {/* Upload + SHA verification */}
        <section style={layout.section}>
          <FileUpload onSuccess={handleUploadSuccess} />
        </section>

        {/* Filters */}
        <section style={layout.section}>
          <FiltersPanel
            filters={filters}
            onChange={setFilters}
            warehouses={warehouses}
            onApply={loadMovements}
            loading={loading}
          />
        </section>

        {/* Error banner */}
        {error && (
          <div style={layout.errorBanner}>{error}</div>
        )}

        {/* Charts */}
        <section style={layout.section}>
          <Charts data={movements} />
        </section>

        {/* Table */}
        <section style={layout.section}>
          <MovementsTable data={movements} />
        </section>
      </main>
    </div>
  );
}

const layout = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  header: {
    background: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    padding: '16px 28px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  logo: { fontSize: '1.15rem', fontWeight: 700 },
  badge: {
    background: '#064e3b',
    color: '#10b981',
    border: '1px solid #10b981',
    borderRadius: 20,
    padding: '2px 12px',
    fontSize: '.78rem',
  },
  main: {
    maxWidth: 1300,
    width: '100%',
    margin: '0 auto',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  section: { width: '100%' },
  errorBanner: {
    background: '#450a0a',
    border: '1px solid var(--danger)',
    borderRadius: 8,
    padding: '12px 16px',
    color: '#fca5a5',
    fontSize: '.9rem',
  },
};
