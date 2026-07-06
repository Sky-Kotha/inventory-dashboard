import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from 'recharts';

const COLORS = { IN: '#10b981', OUT: '#ef4444' };

/**
 * Two charts:
 * 1. Pie - proportion of IN vs OUT total quantity
 * 2. AreaChart - daily IN and OUT over time
 */
export default function Charts({ data }) {
  // ---- Pie data ----
  const pieData = useMemo(() => {
    let inQty = 0, outQty = 0;
    data.forEach(m => {
      if (m.movementType === 'IN') inQty += m.quantity;
      else outQty += m.quantity;
    });
    return [
      { name: 'IN',  value: inQty  },
      { name: 'OUT', value: outQty },
    ].filter(d => d.value > 0);
  }, [data]);

  // ---- Time-series: group by date ----
  const timeData = useMemo(() => {
    const map = {};
    data.forEach(m => {
      const date = m.timestamp?.substring(0, 10);
      if (!date) return;
      if (!map[date]) map[date] = { date, IN: 0, OUT: 0 };
      map[date][m.movementType] = (map[date][m.movementType] || 0) + m.quantity;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [data]);

  if (data.length === 0) {
    return (
      <div style={{ ...styles.card, color: 'var(--muted)', textAlign: 'center', padding: 40 }}>
        No data to chart. Apply filters to load movements.
      </div>
    );
  }

  return (
    <div style={styles.grid}>
      {/* Pie Chart */}
      <div style={styles.card}>
        <h2 style={styles.title}>🥧 IN vs OUT (Quantity)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              labelLine
            >
              {pieData.map(entry => (
                <Cell key={entry.name} fill={COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip formatter={v => v.toLocaleString()} contentStyle={tooltipStyle} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Time-Series */}
      <div style={styles.card}>
        <h2 style={styles.title}>📈 Daily Movement Trend</h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={timeData} margin={{ top: 10, right: 20, left: 0, bottom: 30 }}>
            <defs>
              <linearGradient id="gIN" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gOUT" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e2130" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748b', fontSize: 11 }}
              angle={-40}
              textAnchor="end"
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              formatter={v => v.toLocaleString()}
              contentStyle={tooltipStyle}
            />
            <Legend />
            <Area type="monotone" dataKey="IN"  stroke="#10b981" fill="url(#gIN)"  strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="OUT" stroke="#ef4444" fill="url(#gOUT)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: '#1a1d27',
  border: '1px solid #2a2d3a',
  borderRadius: 8,
  color: '#e2e8f0',
};

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
    gap: 20,
  },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '20px 16px',
  },
  title: { fontSize: '1rem', marginBottom: 16 },
};
