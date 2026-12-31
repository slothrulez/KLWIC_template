import { useState } from 'react';
import { Sparkles, Send, ArrowRight } from 'lucide-react';
import AiInsightCard from '../AiInsightCard';
import { formatINR } from '../../data/demoData';

function buildDemoReply(question, data, category) {
  const q = question.toLowerCase();
  const topItem = data.productPerformance[0];
  const criticalItems = data.inventoryAlerts.filter((i) => i.status === 'critical');

  if (q.includes('stock') || q.includes('inventory') || q.includes('reorder')) {
    const names = criticalItems.map((i) => i.name).join(', ') || 'none right now';
    return `[Demo Response] For ${category}, ${criticalItems.length} item(s) are marked critical: ${names}. Prioritizing replenishment prevents lost sales during peak days.`;
  }

  if (q.includes('product') || q.includes('sell') || q.includes('top')) {
    return `[Demo Response] Your top demo seller in ${category} is ${topItem.name} (${formatINR(topItem.revenue)} across ${topItem.units} units). Consider bundling it with slower-moving items.`;
  }

  if (q.includes('profit') || q.includes('margin') || q.includes('expense')) {
    const margin = ((data.kpis.netProfit.value / data.kpis.revenue.value) * 100).toFixed(1);
    return `[Demo Response] Current demo net profit is ${formatINR(data.kpis.netProfit.value)} (${margin}% margin). The largest cost head is ${data.expenseBreakdown[0].name} at ${formatINR(data.expenseBreakdown[0].value)}.`;
  }

  return `[Demo Response] Based on ${category} sample data, revenue is ${formatINR(data.kpis.revenue.value)} (${data.kpis.revenue.delta} vs prior month). Key focus: ${data.aiInsight.headline}`;
}

const SAMPLE_PROMPTS = [
  'Which inventory items need urgent reorder?',
  'What is our top-performing product?',
  'How can we improve profit margin?',
  'Summarize this month’s business health.',
];

export default function AiAdvisorPage({ data, category }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi! I'm the VyapaarMitra AI Advisor (Demo Preview). Ask a question about the ${category} demo data below — no external AI API is connected yet.`,
    },
  ]);
  const [input, setInput] = useState('');

  function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const reply = buildDemoReply(trimmed, data, category);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: reply },
    ]);
    setInput('');
  }

  return (
    <div className="overview-bottom-grid">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color="#2563eb" />
              Interactive AI Advisor (Demo)
            </h2>
            <p className="card-subtitle">
              Local rule-based preview answering questions about {category} demo data
            </p>
          </div>
          <span className="demo-pill">Offline Demo</span>
        </div>

        <div className="prompt-grid" style={{ marginBottom: 14 }}>
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="prompt-chip"
              onClick={() => sendMessage(prompt)}
            >
              <span>{prompt}</span>
              <ArrowRight size={14} />
            </button>
          ))}
        </div>

        <div className="chat-box">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble ${msg.role}`}>
              {msg.text}
            </div>
          ))}
        </div>

        <form
          className="chat-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <input
            type="text"
            className="text-input"
            placeholder={`Ask about ${category} sales, inventory, or margins...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            <Send size={15} />
            Ask
          </button>
        </form>
      </section>

      <div className="overview-side-stack">
        <AiInsightCard insight={data.aiInsight} category={category} />

        <div className="info-note">
          <span>
            <strong>Note:</strong> Responses above are generated locally in the browser using
            the selected category&apos;s DEMO DATA so you can test the UX without backend keys.
          </span>
        </div>
      </div>
    </div>
  );
}

