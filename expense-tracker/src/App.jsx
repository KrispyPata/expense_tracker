import React, { useEffect, useMemo, useState } from "react";
import "./App.css";


const STORAGE_KEY = "warm-expense-tracker";

function createExpense({ title, amount, category, type }) {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    amount: Number(amount),
    category,
    type,
    createdAt: Date.now(),
  };
}

export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem(STORAGE_KEY);
      return savedTransactions ? JSON.parse(savedTransactions) : [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0) {
      return;
    }

    setTransactions((currentTransactions) => [
      createExpense({ title, amount, category, type }),
      ...currentTransactions,
    ]);

    setTitle("");
    setAmount("");
    setCategory("Food");
    setType("expense");
  }

  function deleteTransaction(id) {
    setTransactions((currentTransactions) =>
      currentTransactions.filter((transaction) => transaction.id !== id)
    );
  }

  function clearAll() {
    setTransactions([]);
  }

  function formatMoney(value) {
    return `₱${value.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return (
    <main className="app">
      <section className="tracker-card">
        <div className="brand-bar">
          <div className="logo-circle">₱</div>
          <h2>Expense Tracker</h2>
        </div>

        <header className="header">
          <p className="eyebrow">Track your budget</p>
          <h1>Manage Your Expenses</h1>
          <div className="divider" />
          <p className="subtitle">
            Add your income and expenses to see your balance instantly.
          </p>
        </header>

        <section className="summary-grid">
          <div className="summary-box">
            <p>Balance</p>
            <h3>{formatMoney(totals.balance)}</h3>
          </div>
          <div className="summary-box">
            <p>Income</p>
            <h3>{formatMoney(totals.income)}</h3>
          </div>
          <div className="summary-box">
            <p>Expenses</p>
            <h3>{formatMoney(totals.expenses)}</h3>
          </div>
        </section>

        <form className="expense-form" onSubmit={handleSubmit}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Transaction name..."
          />

          <input
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Amount..."
          />

          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Food</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Bills</option>
            <option>School</option>
            <option>Salary</option>
            <option>Other</option>
          </select>

          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <button type="submit">Add Transaction</button>
        </form>

        <section className="transaction-section">
          <div className="section-title">
            <h3>Transaction History</h3>
            {transactions.length > 0 && (
              <button className="clear-button" onClick={clearAll}>
                Clear All
              </button>
            )}
          </div>

          <ul className="transaction-list">
            {transactions.map((transaction) => (
              <li key={transaction.id} className={transaction.type}>
                <div>
                  <h4>{transaction.title}</h4>
                  <p>{transaction.category}</p>
                </div>

                <strong>
                  {transaction.type === "expense" ? "-" : "+"}
                  {formatMoney(transaction.amount)}
                </strong>

                <button
                  className="delete-button"
                  onClick={() => deleteTransaction(transaction.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

          {transactions.length === 0 && (
            <p className="empty-message">No transactions yet.</p>
          )}
        </section>
      </section>
    </main>
  );
}
