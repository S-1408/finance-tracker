import { useRef, useState, type SubmitEvent } from 'react'
import { categories, type Category } from '@/features/transaction/constants/categories'
import type { NewTransaction, Transaction, TransactionType } from '@/features/transaction/types/transaction.types'

type TransactionFormProps = {
  // Resolves with the saved transaction, or rejects if the server refuses it.
  onAdd: (transaction: NewTransaction) => Promise<Transaction>;
};

// toISOString() would give the UTC date, which can be the day before or after.
function getLocalDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function TransactionForm({ onAdd }: TransactionFormProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<Category>("food");
  const [lastAdded, setLastAdded] = useState<Transaction | null>(null);
  // The ref stops a second click even before the next render. The state updates the screen.
  const isSavingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingRef.current) return;
    if (!description.trim() || !(Number(amount) > 0)) return;

    isSavingRef.current = true;
    setIsSaving(true);
    try {
      // The server creates the id.
      const created = await onAdd({
        description,
        amount: Number(amount),
        type,
        category,
        date: getLocalDate(),
      });
      setLastAdded(created);
      setDescription("");
      setAmount("");
      setType("expense");
      setCategory("food");
    } catch {
      // The page shows the error. Keep what the user typed so they can try again.
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <div className="add-transaction">
      <h2>Add Transaction</h2>
      <form onSubmit={handleSubmit}>
        <label className="form-field form-field-wide">
          Description
          <input
            type="text"
            placeholder="Description"
            required
            pattern=".*\S.*"
            title="Enter at least one character that is not a space"
            readOnly={isSaving}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label className="form-field">
          Amount
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount"
            required
            readOnly={isSaving}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label className="form-field">
          Type
          <select value={type} disabled={isSaving} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label className="form-field">
          Category
          {/* e.target.value is a plain string. "as Category" is safe here because the options come from categories. */}
          <select value={category} disabled={isSaving} onChange={(e) => setCategory(e.target.value as Category)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
        {/* Fields are read-only while saving, because the form clears when the save succeeds.
            aria-disabled, not disabled, so the button keeps keyboard focus. */}
        <button type="submit" aria-disabled={isSaving || undefined}>
          {isSaving ? "Adding…" : "Add"}
        </button>
      </form>
      {/* The key makes a new element each time, so adding the same description twice is announced twice. */}
      <p role="status" className="visually-hidden">
        {lastAdded && <span key={lastAdded.id}>{lastAdded.description} added</span>}
      </p>
    </div>
  );
}

export default TransactionForm
