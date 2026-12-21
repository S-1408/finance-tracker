import type { Transaction } from "./types/transaction";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

type SummaryProps = {
  transactions: Transaction[];
};

function Summary({ transactions }: SummaryProps) {
  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="summary">
      <div className="summary-card">
        <h2>Income</h2>
        <p className="income-amount">{currency.format(totalIncome)}</p>
      </div>
      <div className="summary-card">
        <h2>Expenses</h2>
        <p className="expense-amount">{currency.format(totalExpenses)}</p>
      </div>
      <div className="summary-card">
        <h2>Balance</h2>
        <p className="balance-amount">{currency.format(balance)}</p>
      </div>
    </div>
  );
}

export default Summary
