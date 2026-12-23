import { TransactionsPage } from './features/transaction'
import './App.css'

// The app shell: page layout and title. Each feature owns its own data and UI.
function App() {
  return (
    <div className="app">
      <h1>Finance Tracker</h1>
      <p className="subtitle">Track your income and expenses</p>

      <TransactionsPage />
    </div>
  );
}

export default App
