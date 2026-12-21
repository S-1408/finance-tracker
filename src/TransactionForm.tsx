import { useState, type SubmitEvent } from 'react'
import { categories, type Category } from './categories'
import type { Transaction, TransactionType } from './types/transaction'

type TransactionFormProps = {
  onAdd: (transaction: Transaction) => void;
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

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!description.trim() || !(Number(amount) > 0)) return;

    const transaction: Transaction = {
      id: Date.now(),
      description,
      amount: Number(amount),
      type,
      category,
      date: getLocalDate(),
    };
    onAdd(transaction);
    setLastAdded(transaction);
    setDescription("");
    setAmount("");
    setType("expense");
  setCategory("food");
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
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label className="form-field">
          Type
          <select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label className="form-field">
          Category
          {/* e.target.value is a plain string. "as Category" is safe here because the options come from categories. */}
          <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
        <button type="submit">Add</button>
      </form>
      {/* The key makes a new element each time, so adding the same description twice is announced twice. */}
      <p role="status" className="visually-hidden">
        {lastAdded && <span key={lastAdded.id}>{lastAdded.description} added</span>}
      </p>
    </div>
  );
}

export default TransactionForm
