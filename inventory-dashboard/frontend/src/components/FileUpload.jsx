import React, { useState } from 'react';
import { computeSHA256 } from '../utils/sha256';
import { verifyAndUpload } from '../utils/api';

/**
 * Handles JSON file upload and SHA-256 verification.
 * On success, calls onSuccess(data) with the parsed movements array.
 */
export default function FileUpload({ onSuccess }) {
  const [file, setFile] = useState(null);
  const [hashState, setHashState] = useState('idle'); // idle | computing | done
  const [computedHash, setComputedHash] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null); // { valid, message }
  const [error, setError] = useState('');

  async function handleFileChange(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    setResult(null);
    setError('');
    setHashState('computing');
    try {
      const hash = await computeSHA256(selected);
      setComputedHash(hash);
      setHashState('done');
    } catch (err) {
      setError('Failed to compute hash: ' + err.message);
      setHashState('idle');
    }
  }

  async function handleUpload() {
    if (!file || hashState !== 'done') return;
    setUploading(true);
    setError('');
    setResult(null);
    try {
      const data = await verifyAndUpload(file, computedHash);
      setResult({ valid: data.valid, message: data.message, count: data.count });
      if (data.valid && onSuccess) {
        onSuccess(data.data);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      setResult({ valid: false, message: msg });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>📂 Upload JSON Dataset</h2>

      {/* File picker */}
      <label style={styles.dropzone}>
        <input type="file" accept=".json" onChange={handleFileChange} style={{ display: 'none' }} />
        <span style={styles.dropIcon}>⬆</span>
        <span>{file ? file.name : 'Click to select a .json file'}</span>
      </label>

      {/* Hash display */}
      {hashState === 'computing' && <p style={styles.info}>⏳ Computing SHA-256…</p>}
      {hashState === 'done' && (
        <div style={styles.hashBox}>
          <span style={styles.hashLabel}>SHA-256</span>
          <code style={styles.hash}>{computedHash}</code>
        </div>
      )}

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={hashState !== 'done' || uploading}
        style={{ ...styles.btn, opacity: hashState !== 'done' || uploading ? 0.5 : 1 }}
      >
        {uploading ? 'Verifying…' : 'Verify & Upload'}
      </button>

      {/* Result banner */}
      {result && (
        <div style={{ ...styles.banner, background: result.valid ? '#064e3b' : '#450a0a', borderColor: result.valid ? '#10b981' : '#ef4444' }}>
          <span>{result.valid ? '✅' : '❌'} {result.message}</span>
          {result.valid && result.count && <span style={{ marginLeft: 12, color: '#10b981' }}>{result.count} records loaded</span>}
        </div>
      )}

      {error && !result && <p style={styles.errMsg}>{error}</p>}
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  title: { fontSize: '1rem', color: 'var(--text)' },
  dropzone: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '2px dashed var(--border)',
    borderRadius: 'var(--radius)',
    padding: '16px 20px',
    cursor: 'pointer',
    color: 'var(--muted)',
    transition: 'border-color .2s',
  },
  dropIcon: { fontSize: '1.2rem' },
  info: { color: 'var(--muted)', fontSize: '.85rem' },
  hashBox: {
    background: '#0f1117',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '10px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  hashLabel: { fontSize: '.7rem', color: 'var(--accent)', letterSpacing: '.05em', textTransform: 'uppercase' },
  hash: { fontSize: '.72rem', color: '#94a3b8', wordBreak: 'break-all' },
  btn: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '10px 20px',
    fontWeight: 600,
    transition: 'opacity .2s',
  },
  banner: {
    border: '1px solid',
    borderRadius: 8,
    padding: '10px 14px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: '.9rem',
  },
  errMsg: { color: 'var(--danger)', fontSize: '.85rem' },
};
