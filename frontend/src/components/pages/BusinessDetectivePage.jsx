import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ScanSearch,
  Upload,
  FlaskConical,
  Download,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Clock,
  Trash2,
  Sparkles,
  Server,
  Info,
  Layers,
  Activity,
  Store,
  X,
} from 'lucide-react';
import KpiCard from '../KpiCard';
import DetectiveChartsSuite from '../detective/DetectiveChartsSuite';
import { BUSINESS_CATEGORIES } from '../../data/demoData';
import { buildDemoDetectivePreview } from '../../data/detectiveDemoData';
import {
  fetchDetectiveStatus,
  startCsvInvestigation,
  runDemoInvestigation,
  fetchInvestigationHistory,
  fetchInvestigationDetail,
  fetchInvestigationReportText,
  deleteInvestigationRecord,
  getTemplateCsvUrl,
} from '../../services/detectiveApi';

function formatDateTime(isoString) {
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export default function BusinessDetectivePage({ category, storeName }) {
  const [localCategory, setLocalCategory] = useState(category);
  const [businessId, setBusinessId] = useState(`biz-${category.toLowerCase()}`);
  const [businessName, setBusinessName] = useState(
    storeName.replace(/\s*\(Demo\)\s*$/i, '')
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [backendStatus, setBackendStatus] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [history, setHistory] = useState([]);
  const [investigation, setInvestigation] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [actionError, setActionError] = useState('');
  const [reportPreview, setReportPreview] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const fileInputRef = useRef(null);

  // Fallback clearly-labelled DEMO PREVIEW used ONLY before a backend investigation runs
  const demoPreview = useMemo(
    () => buildDemoDetectivePreview(localCategory),
    [localCategory]
  );

  // Active charts & findings come from real backend results when available
  const activeCharts = investigation ? investigation.charts : demoPreview.charts;
  const activeFindings = investigation ? investigation.findings : demoPreview.findings;
  const activeIsDemo = investigation ? investigation.is_demo : true;
  const activeDataLabel = investigation
    ? investigation.data_label
    : 'DEMO PREVIEW (NOT REAL DATA)';

  // Check backend status on mount
  useEffect(() => {
    let mounted = true;
    fetchDetectiveStatus()
      .then((res) => {
        if (mounted) {
          setBackendStatus(res);
          setStatusError('');
        }
      })
      .catch(() => {
        if (mounted) {
          setBackendStatus(null);
          setStatusError(
            'FastAPI backend is offline. Showing clearly labelled DEMO PREVIEW charts. Start backend with: uvicorn app.main:app --reload inside backend/.'
          );
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Load investigation history strictly for the active business_id
  const loadHistory = useCallback(async (idToLoad) => {
    const cleanId = idToLoad.trim();
    if (!cleanId) return;
    setIsLoadingHistory(true);
    try {
      const rows = await fetchInvestigationHistory(cleanId);
      setHistory(rows);
    } catch {
      setHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (!backendStatus) return;
    const cleanId = businessId.trim();
    if (!cleanId) return;
    let cancelled = false;
    fetchInvestigationHistory(cleanId)
      .then((rows) => {
        if (!cancelled) setHistory(rows);
      })
      .catch(() => {
        if (!cancelled) setHistory([]);
      });
    return () => {
      cancelled = true;
    };
  }, [backendStatus, businessId]);

  function handleLocalCategoryChange(newCategory) {
    setLocalCategory(newCategory);
    setBusinessId(`biz-${newCategory.toLowerCase()}`);
    setInvestigation(null);
    setPriorityFilter('all');
    setActionError('');
  }

  async function handleRunUpload() {
    if (!selectedFile) {
      setActionError('Please choose a CSV file first, or click "Investigate Sample Demo CSV".');
      return;
    }
    setActionError('');
    setIsRunning(true);
    try {
      const result = await startCsvInvestigation({
        businessId: businessId.trim(),
        businessName: businessName.trim() || businessId.trim(),
        category: localCategory,
        file: selectedFile,
        isDemo: false,
      });
      setInvestigation(result);
      setPriorityFilter('all');
      await loadHistory(businessId);
    } catch (err) {
      setActionError(err.message || 'Could not complete CSV investigation.');
    } finally {
      setIsRunning(false);
    }
  }

  async function handleRunDemo() {
    setActionError('');
    setIsRunning(true);
    try {
      const result = await runDemoInvestigation({
        businessId: businessId.trim(),
        businessName: businessName.trim() || localCategory,
        category: localCategory,
      });
      setInvestigation(result);
      setPriorityFilter('all');
      await loadHistory(businessId);
    } catch (err) {
      setActionError(err.message || 'Could not run demo investigation. Is the backend running?');
    } finally {
      setIsRunning(false);
    }
  }

  async function handleOpenHistoryItem(invId) {
    setActionError('');
    setIsRunning(true);
    try {
      const detail = await fetchInvestigationDetail(invId, businessId.trim());
      setInvestigation(detail);
      setPriorityFilter('all');
    } catch (err) {
      setActionError(err.message || 'Failed to load investigation details.');
    } finally {
      setIsRunning(false);
    }
  }

  async function handleDeleteHistoryItem(invId) {
    setActionError('');
    try {
      await deleteInvestigationRecord(invId, businessId.trim());
      if (investigation && investigation.investigation_id === invId) {
        setInvestigation(null);
      }
      await loadHistory(businessId);
    } catch (err) {
      setActionError(err.message || 'Failed to delete investigation.');
    }
  }

  async function handleGenerateReport(downloadAfter = false) {
    if (!investigation) return;
    setIsGeneratingReport(true);
    setActionError('');
    try {
      const markdown = await fetchInvestigationReportText(
        investigation.investigation_id,
        investigation.business_id
      );
      setReportPreview({
        filename: `VyapaarMitra_${investigation.investigation_id}_Report.md`,
        content: markdown,
      });
      if (downloadAfter) {
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `VyapaarMitra_${investigation.investigation_id}_Report.md`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to generate investigation report.');
    } finally {
      setIsGeneratingReport(false);
    }
  }

  function downloadPreviewFile() {
    if (!reportPreview) return;
    const blob = new Blob([reportPreview.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = reportPreview.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredFindings =
    priorityFilter === 'all'
      ? activeFindings
      : activeFindings.filter((f) => f.priority === priorityFilter);

  const summary = investigation?.summary;
  const dq = investigation?.data_quality;
  const ai = investigation?.ai_explanation;

  return (
    <>
      {/* Status & Isolation Header Strip */}
      <div className="detective-status-bar">
        <div className="detective-status-left">
          <span className={`status-badge ${backendStatus ? 'completed' : 'pending'}`}>
            <Server size={12} />
            {backendStatus ? 'Backend Connected' : 'Offline Preview'}
          </span>

          {backendStatus && (
            <span className={`status-badge ${backendStatus.gemini_configured ? 'info' : 'pending'}`}>
              <Sparkles size={12} />
              {backendStatus.gemini_configured
                ? 'Gemini Enabled (Server-Side)'
                : 'Rule-Based Fallback Mode'}
            </span>
          )}

          <span className="detective-id-chip">
            Isolated Business ID: <code>{businessId}</code>
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="category-select-wrap">
            <Store size={14} className="category-select-icon" />
            <select
              className="category-select"
              style={{ paddingTop: 6, paddingBottom: 6 }}
              value={localCategory}
              onChange={(e) => handleLocalCategoryChange(e.target.value)}
              aria-label="Filter investigation business category"
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <a
            className="btn-secondary"
            href={getTemplateCsvUrl(localCategory)}
            download
            style={{ textDecoration: 'none' }}
          >
            <Download size={14} />
            Sample CSV Template
          </a>
        </div>
      </div>

      {statusError && (
        <div className="info-note" role="status">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: '#2563eb' }} />
          <span>{statusError}</span>
        </div>
      )}

      {actionError && (
        <div className="error-banner" role="alert">
          <AlertTriangle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      {/* Upload & Start Investigation Control Card */}
      <section className="card detective-hero-card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ScanSearch size={19} color="#2563eb" />
              Investigation Control Center
            </h2>
            <p className="card-subtitle">
              Upload a CSV export (date, revenue, expenses, product, customer, stock) to run real
              Pandas + Z-score/IQR + Isolation Forest analysis across all 8 BI visualizations.
            </p>
          </div>
          {investigation && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setInvestigation(null)}
            >
              Reset to Demo Preview
            </button>
          )}
        </div>

        <div className="detective-controls-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="det-biz-id">
              Business ID (isolates history &amp; reports)
            </label>
            <input
              id="det-biz-id"
              type="text"
              className="text-input"
              value={businessId}
              onChange={(e) => setBusinessId(e.target.value)}
              placeholder="e.g., my-grocery-01"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="det-biz-name">
              Business Name
            </label>
            <input
              id="det-biz-name"
              type="text"
              className="text-input"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Enter business display name"
            />
          </div>

          <div className="form-field detective-upload-cell">
            <label className="form-label" htmlFor="det-file-input">
              CSV Data File (max 5 MB)
            </label>
            <div className="file-picker-row">
              <input
                ref={fileInputRef}
                id="det-file-input"
                type="file"
                accept=".csv,text/csv"
                className="file-input-hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setSelectedFile(f);
                  setActionError('');
                }}
              />
              <button
                type="button"
                className="btn-secondary file-picker-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                <span className="truncate-text">
                  {selectedFile ? selectedFile.name : 'Choose CSV file...'}
                </span>
              </button>
              {selectedFile && (
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 34, height: 34 }}
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Clear selected CSV"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="detective-action-row">
          <button
            type="button"
            className="btn-primary"
            onClick={handleRunUpload}
            disabled={isRunning || !backendStatus}
          >
            <ScanSearch size={16} />
            {isRunning ? 'Investigating...' : 'Run CSV Investigation'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleRunDemo}
            disabled={isRunning || !backendStatus}
          >
            <FlaskConical size={15} />
            Investigate Sample Demo CSV ({localCategory})
          </button>

          {investigation && (
            <button
              type="button"
              className="btn-secondary"
              style={{ marginLeft: 'auto' }}
              onClick={() => handleGenerateReport(true)}
              disabled={isGeneratingReport}
            >
              <FileText size={15} />
              {isGeneratingReport ? 'Generating...' : 'Generate Investigation Report'}
            </button>
          )}
        </div>
      </section>

      {/* Classification Banner & Executive KPIs (when backend investigation is active) */}
      {investigation && summary && dq && ai && (
        <>
          <div className={investigation.is_demo ? 'demo-banner' : 'verified-upload-banner'}>
            <div className="demo-banner-left">
              {investigation.is_demo ? <FlaskConical size={16} /> : <ShieldCheck size={16} />}
              <span>
                <strong>{investigation.data_label}</strong> · File:{' '}
                <code>{investigation.source_filename}</code> · ID:{' '}
                <code>{investigation.investigation_id}</code>
              </span>
            </div>
            <span className="demo-banner-meta">
              {summary.previous_period_label && summary.current_period_label
                ? `${summary.previous_period_label} vs ${summary.current_period_label}`
                : `${dq.unique_periods} period(s) analyzed`}
            </span>
          </div>

          <div className="kpi-grid">
            <KpiCard
              label="Business Health Score"
              value={`${summary.health_score}/100`}
              note={
                summary.health_score >= 80
                  ? 'Healthy baseline'
                  : summary.health_score >= 60
                    ? 'Needs review'
                    : 'Immediate attention'
              }
              icon={Activity}
              tone={
                summary.health_score >= 80
                  ? 'emerald'
                  : summary.health_score >= 60
                    ? 'amber'
                    : 'rose'
              }
            />
            <KpiCard
              label="Problems Detected"
              value={summary.total_findings}
              note={`${summary.critical_count} critical · ${summary.high_count} high`}
              icon={AlertTriangle}
              tone={summary.critical_count > 0 ? 'rose' : 'amber'}
            />
            <KpiCard
              label="Cross-Metric & Anomalies"
              value={summary.anomalies_detected}
              note={`${summary.cross_metric_count} cross-metric issue(s)`}
              icon={Layers}
              tone="indigo"
            />
            <KpiCard
              label="Data Completeness"
              value={`${dq.completeness_score}%`}
              note={`${dq.completeness_label} · ${dq.rows_used} rows used`}
              icon={ShieldCheck}
              tone={dq.completeness_score >= 80 ? 'emerald' : 'blue'}
            />
          </div>

          <section className="ai-card">
            <div className="ai-card-header">
              <span className="ai-badge">
                <Sparkles size={12} />
                {ai.provider === 'gemini'
                  ? `Gemini Explanation · ${ai.model}`
                  : 'Rule-Based Explanation (Grounded Fallback)'}
              </span>
              <span style={{ fontSize: 12, color: '#bfdbfe', fontWeight: 600 }}>
                Verified numbers locked in Python
              </span>
            </div>
            <h3 className="ai-headline">Executive Investigation Brief</h3>
            <p className="ai-summary" style={{ marginBottom: ai.fallback_reason ? 10 : 0 }}>
              {ai.executive_summary}
            </p>
            {ai.fallback_reason && (
              <div style={{ fontSize: 11.5, color: '#93c5fd' }}>
                Note: {ai.fallback_reason}
              </div>
            )}
          </section>
        </>
      )}

      {/* ALL 8 INTERACTIVE BI VISUALIZATIONS */}
      <DetectiveChartsSuite
        charts={activeCharts}
        category={localCategory}
        isDemoData={activeIsDemo}
        dataLabel={activeDataLabel}
        onDownloadReport={investigation ? () => handleGenerateReport(true) : undefined}
      />

      {/* AI BUSINESS DETECTIVE FINDINGS — BELOW THE CHARTS */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Detected Problems, Evidence &amp; Actions</h2>
            <p className="card-subtitle">
              {investigation
                ? 'Verified facts (Python-computed) are strictly separated from possible explanations (hypotheses)'
                : 'Preview finding shown below — run a CSV or Sample Demo CSV investigation above for full backend findings'}
            </p>
          </div>

          <div className="pill-group" role="group" aria-label="Filter findings by priority">
            {['all', 'critical', 'high', 'medium', 'low'].map((level) => (
              <button
                key={level}
                type="button"
                className={`pill-btn ${priorityFilter === level ? 'active' : ''}`}
                onClick={() => setPriorityFilter(level)}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="empty-state">
            No findings match the selected priority filter.
          </div>
        ) : (
          <div className="findings-stack">
            {filteredFindings.map((finding) => (
              <article
                key={finding.id}
                className={`finding-card priority-${finding.priority}`}
              >
                <div className="finding-header">
                  <div className="finding-title-wrap">
                    <span
                      className={`status-badge ${
                        finding.priority === 'critical'
                          ? 'critical'
                          : finding.priority === 'high'
                            ? 'pending'
                            : finding.priority === 'medium'
                              ? 'info'
                              : 'healthy'
                      }`}
                    >
                      {finding.priority.toUpperCase()}
                    </span>
                    {finding.is_cross_metric && (
                      <span className="status-badge info">
                        <Layers size={11} />
                        Cross-Metric
                      </span>
                    )}
                    <h3 className="finding-title">{finding.title}</h3>
                  </div>

                  <span className="finding-meta-tag">
                    Confidence: <strong>{finding.confidence}</strong> · Source:{' '}
                    <strong>{finding.explanation_source}</strong>
                  </span>
                </div>

                <div className="finding-columns">
                  <div className="evidence-box facts">
                    <div className="evidence-box-title">
                      <ShieldCheck size={14} />
                      Verified Facts (Evidence)
                    </div>
                    <ul className="evidence-list">
                      {finding.verified_facts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="evidence-box hypotheses">
                    <div className="evidence-box-title">
                      <Lightbulb size={14} />
                      Possible Explanations (Hypotheses)
                    </div>
                    <ul className="evidence-list">
                      {finding.possible_explanations.map((exp, idx) => (
                        <li key={idx}>{exp}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="evidence-box actions">
                    <div className="evidence-box-title">
                      <CheckCircle2 size={14} />
                      Recommended Actions
                    </div>
                    <ul className="evidence-list">
                      {finding.recommended_actions.map((act, idx) => (
                        <li key={idx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Data Quality & Guardrails Panel (shown for backend investigations) */}
      {investigation && dq && (
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Data Quality, ML Coverage &amp; Limitations</h2>
              <p className="card-subtitle">
                Transparency checks to prevent false conclusions on incomplete data
              </p>
            </div>
          </div>

          <div className="dq-grid">
            <div className="dq-item">
              <span className="dq-label">Rows Processed</span>
              <span className="dq-value tabular-nums">
                {dq.rows_used} / {dq.rows_received}{' '}
                {dq.rows_dropped > 0 && <small>({dq.rows_dropped} dropped)</small>}
              </span>
            </div>
            <div className="dq-item">
              <span className="dq-label">Signals Detected</span>
              <span className="dq-value">{dq.available_signals.join(', ') || 'None'}</span>
            </div>
            <div className="dq-item">
              <span className="dq-label">Isolation Forest (ML)</span>
              <span className="dq-value">
                <span className={`status-badge ${dq.isolation_forest_used ? 'completed' : 'pending'}`}>
                  {dq.isolation_forest_used ? 'Executed' : 'Skipped Safely'}
                </span>
              </span>
            </div>
            <div className="dq-item">
              <span className="dq-label">Date Range</span>
              <span className="dq-value tabular-nums">
                {dq.date_start ? `${dq.date_start} → ${dq.date_end}` : 'Not provided'}
              </span>
            </div>
          </div>

          <div className="info-note" style={{ marginTop: 14 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: '#2563eb' }} />
            <div>
              <div>
                <strong>Isolation Forest Note:</strong> {dq.isolation_forest_note}
              </div>
              {dq.warnings.length > 0 && (
                <ul className="evidence-list" style={{ marginTop: 6 }}>
                  {dq.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Report Preview Panel */}
      {reportPreview && (
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Generated Report Preview</h2>
              <p className="card-subtitle">{reportPreview.filename}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-primary" onClick={downloadPreviewFile}>
                <Download size={14} />
                Download .md
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setReportPreview(null)}
              >
                <X size={14} />
                Close
              </button>
            </div>
          </div>
          <pre className="report-preview-pre">{reportPreview.content}</pre>
        </section>
      )}

      {/* Investigation History Section */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={17} color="#2563eb" />
              Investigation History
            </h2>
            <p className="card-subtitle">
              Saved investigations isolated to <code>{businessId}</code>
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => loadHistory(businessId)}
            disabled={isLoadingHistory || !backendStatus}
          >
            {isLoadingHistory ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        <div className="table-scroll">
          {history.length === 0 ? (
            <div className="empty-state">
              No investigations saved for <code>{businessId}</code> yet. Run a CSV upload or
              click &ldquo;Investigate Sample Demo CSV&rdquo; above to begin.
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Source</th>
                  <th>Data Type</th>
                  <th>Health</th>
                  <th>Findings</th>
                  <th>Engine</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.investigation_id}>
                    <td className="cell-strong tabular-nums">{item.investigation_id}</td>
                    <td>{item.source_filename}</td>
                    <td>
                      <span className={`status-badge ${item.is_demo ? 'pending' : 'completed'}`}>
                        {item.is_demo ? 'Demo' : 'Uploaded'}
                      </span>
                    </td>
                    <td className="cell-strong tabular-nums">{item.health_score}/100</td>
                    <td className="tabular-nums">
                      {item.total_findings}{' '}
                      <small style={{ color: '#64748b' }}>
                        ({item.critical_count} crit)
                      </small>
                    </td>
                    <td>{item.explanation_provider}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(item.created_at)}</td>
                    <td className="text-right" style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 10px', marginRight: 6 }}
                        onClick={() => handleOpenHistoryItem(item.investigation_id)}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 8px', color: '#dc2626' }}
                        onClick={() => handleDeleteHistoryItem(item.investigation_id)}
                        aria-label={`Delete investigation ${item.investigation_id}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}
