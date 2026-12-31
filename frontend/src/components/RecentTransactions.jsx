import { formatINR } from '../data/demoData';

const STATUS_LABEL = {
  completed: 'Completed',
  pending: 'Pending',
  refunded: 'Refunded',
};

/**
 * Searchable, responsive recent transactions table.
 */
export default function RecentTransactions({ transactions, searchQuery = '' }) {
  const query = searchQuery.trim().toLowerCase();

  const filtered = query
    ? transactions.filter(
        (txn) =>
          txn.id.toLowerCase().includes(query) ||
          txn.customer.toLowerCase().includes(query) ||
          txn.item.toLowerCase().includes(query) ||
          txn.channel.toLowerCase().includes(query) ||
          txn.status.toLowerCase().includes(query)
      )
    : transactions;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Recent Transactions</h2>
          <p className="card-subtitle">
            Showing {filtered.length} of {transactions.length} sample entries (Demo Data)
          </p>
        </div>
      </div>

      <div className="table-scroll">
        {filtered.length === 0 ? (
          <div className="empty-state">
            No transactions match &ldquo;{searchQuery}&rdquo;. Try clearing the search filter.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Item / Description</th>
                <th>Channel</th>
                <th>Date</th>
                <th>Status</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((txn) => (
                <tr key={txn.id}>
                  <td className="cell-strong tabular-nums">{txn.id}</td>
                  <td>{txn.customer}</td>
                  <td>{txn.item}</td>
                  <td>{txn.channel}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{txn.date}</td>
                  <td>
                    <span className={`status-badge ${txn.status}`}>
                      {STATUS_LABEL[txn.status] || txn.status}
                    </span>
                  </td>
                  <td className="text-right cell-strong tabular-nums">
                    {formatINR(txn.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

