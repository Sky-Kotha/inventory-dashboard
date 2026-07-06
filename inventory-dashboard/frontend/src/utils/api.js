import axios from 'axios';

const BASE = '/api';

/**
 * Fetch filtered movements from backend.
 */
export async function fetchMovements({ from, to, type, warehouse }) {
  const params = {};
  if (from) params.from = from;
  if (to)   params.to   = to;
  if (type && type !== 'ALL') params.type = type;
  if (warehouse && warehouse !== 'ALL') params.warehouse = warehouse;

  const res = await axios.get(`${BASE}/movements`, { params });
  return res.data;
}

/**
 * Upload JSON file + SHA hash for verification.
 */
export async function verifyAndUpload(file, sha256) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('sha256', sha256);

  const res = await axios.post(`${BASE}/verify-file`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

/**
 * Fetch distinct warehouse names.
 */
export async function fetchWarehouses() {
  const res = await axios.get(`${BASE}/warehouses`);
  return res.data;
}
