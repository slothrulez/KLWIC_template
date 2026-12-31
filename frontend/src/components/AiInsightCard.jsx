import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * Highlight card presenting AI-style business insights based on demo data.
 */
export default function AiInsightCard({ insight, category, onOpenAdvisor }) {
  return (
    <section className="ai-card" aria-label="AI Business Insight">
      <div className="ai-card-header">
        <span className="ai-badge">
          <Sparkles size={12} />
          AI Insight · Demo
        </span>
        <span style={{ fontSize: 12, color: '#93c5fd', fontWeight: 600 }}>
          {category}
        </span>
      </div>

      <h2 className="ai-headline">{insight.headline}</h2>
      <p className="ai-summary">{insight.summary}</p>

      <div className="ai-actions-list">
        {insight.actions.map((action) => (
          <div key={action} className="ai-action-row">
            <CheckCircle2 size={15} className="ai-action-icon" />
            <span>{action}</span>
          </div>
        ))}
      </div>

      {onOpenAdvisor && (
        <button type="button" className="ai-cta-btn" onClick={onOpenAdvisor}>
          <span>Open AI Business Advisor</span>
          <ArrowRight size={15} />
        </button>
      )}
    </section>
  );
}

