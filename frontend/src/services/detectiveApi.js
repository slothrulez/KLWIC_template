/**
 * Frontend API client for the VyapaarMitra AI Business Detective backend.
 *
 * Uses the Vite dev proxy (`/api` -> `http://127.0.0.1:8000`) by default, or
 * an optional `VITE_API_BASE_URL` environment variable for production hosting.
 * API keys (like GEMINI_API_KEY) are NEVER stored or sent from the frontend.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function parseErrorMessage(response) {
  try {
    const body = await response.json();
    if (body && body.detail) return String(body.detail);
  } catch {
    // Fallback to HTTP status text if response is not JSON
  }
  return `Request failed (${response.status} ${response.statusText})`;
}

export async function fetchDetectiveStatus() {
  const res = await fetch(`${API_BASE}/api/detective/status`);
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export async function startCsvInvestigation({
  businessId,
  businessName,
  category,
  file,
  isDemo = false,
}) {
  const formData = new FormData();
  formData.append('business_id', businessId);
  formData.append('business_name', businessName);
  formData.append('category', category);
  formData.append('is_demo', String(isDemo));
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/detective/investigate`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export async function runDemoInvestigation({ businessId, businessName, category }) {
  const params = new URLSearchParams({
    business_id: businessId,
    business_name: businessName,
    category,
  });
  const res = await fetch(`${API_BASE}/api/detective/investigate-demo?${params}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export async function fetchInvestigationHistory(businessId) {
  const params = new URLSearchParams({ business_id: businessId });
  const res = await fetch(`${API_BASE}/api/detective/investigations?${params}`);
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export async function fetchInvestigationDetail(investigationId, businessId) {
  const params = new URLSearchParams({ business_id: businessId });
  const res = await fetch(
    `${API_BASE}/api/detective/investigations/${encodeURIComponent(investigationId)}?${params}`
  );
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export async function fetchInvestigationReportText(investigationId, businessId) {
  const params = new URLSearchParams({ business_id: businessId });
  const res = await fetch(
    `${API_BASE}/api/detective/investigations/${encodeURIComponent(investigationId)}/report?${params}`
  );
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.text();
}

export async function deleteInvestigationRecord(investigationId, businessId) {
  const params = new URLSearchParams({ business_id: businessId });
  const res = await fetch(
    `${API_BASE}/api/detective/investigations/${encodeURIComponent(investigationId)}?${params}`,
    { method: 'DELETE' }
  );
  if (!res.ok) throw new Error(await parseErrorMessage(res));
  return res.json();
}

export function getTemplateCsvUrl(category) {
  const params = new URLSearchParams({ category });
  return `${API_BASE}/api/detective/template-csv?${params}`;
}

