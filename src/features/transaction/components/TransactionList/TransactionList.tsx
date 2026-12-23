import { useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from '@/components'
import { categories, type Category } from '@/features/transaction/constants/categories'
import { currency } from '@/lib/currency'
import type { Transaction, TransactionType } from '@/features/transaction/types/transaction.types'

type TransactionListProps = {
  transactions: Transaction[];
  // Resolves once the server has deleted it, or rejects if it couldn't.
  onDelete: (id: number) => Promise<void>;
};

function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const [lastDeleted, setLastDeleted] = useState<Transaction | null>(null);
  // Rows stay on screen until the list is fetched again, so stop a second delete of the same row.
  const [deletingIds, setDeletingIds] = useState<ReadonlySet<number>>(new Set());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [filterType, setFilterType] = useState<TransactionType | "all">("all");
  const [filterCategory, setFilterCategory] = useState<Category | "all">("all");

  // The deleted row's button is gone, so move focus to the heading. This waits
  // for the dialog to close, because nothing behind an open modal can get focus.
  useEffect(() => {
    if (lastDeleted) headingRef.current?.focus();
  }, [lastDeleted]);

  let filteredTransactions = transactions;
  if (filterType !== "all") {
    filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
  }
  if (filterCategory !== "all") {
    filteredTransactions = filteredTransactions.filter(t => t.category === filterCategory);
  }

  let emptyMessage = "";
  if (transactions.length === 0) {
    emptyMessage = "No transactions yet";
  } else if (filteredTransactions.length === 0) {
    emptyMessage = "No transactions match these filters";
  }

  return (
    <div className="transactions">
      <h2 ref={headingRef} tabIndex={-1}>Transactions</h2>
      <div className="filters">
        <label className="filter-field">
          Type
          <select value={filterType} onChange={(e) => setFilterType(e.target.value as TransactionType | "all")}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label className="filter-field">
          Category
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value as Category | "all")}>
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map(t => {
              const isDeleting = deletingIds.has(t.id);
              return (
              <tr key={t.id}>
                <td>{t.date}</td>
                <td>{t.description}</td>
                <td>{t.category}</td>
                <td className={t.type === "income" ? "income-amount" : "expense-amount"}>
                  <span className="visually-hidden">{t.type === "income" ? "Income" : "Expense"} </span>
                  {t.type === "income" ? "+" : "-"}{currency.format(t.amount)}
                </td>
                <td>
                  {/* aria-disabled, not disabled: focus returns here when the dialog closes, and a
                      disabled button would drop it. */}
                  <button
                    type="button"
                    className="delete-btn"
                    aria-label={`Delete ${t.description}`}
                    aria-disabled={isDeleting || undefined}
                    onClick={() => {
                      if (!isDeleting) setPendingDelete(t);
                    }}
                  >
                    {isDeleting ? "Deleting…" : "Delete"}
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status">{emptyMessage}</p>
      <p role="status" className="visually-hidden">
        {lastDeleted && <span key={lastDeleted.id}>{lastDeleted.description} deleted</span>}
      </p>

      {pendingDelete && (
        <ConfirmDialog
          message={`Delete "${pendingDelete.description}" (${currency.format(pendingDelete.amount)})?`}
          onConfirm={async () => {
            const transaction = pendingDelete;
            setPendingDelete(null);
            setDeletingIds(ids => new Set(ids).add(transaction.id));
            try {
              await onDelete(transaction.id);
              // Announce and move focus only once the server has deleted it.
              setLastDeleted(transaction);
            } catch {
              // The page shows the error, and the row stays.
            } finally {
              setDeletingIds(ids => {
                const next = new Set(ids);
                next.delete(transaction.id);
                return next;
              });
            }
          }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

export default TransactionList
