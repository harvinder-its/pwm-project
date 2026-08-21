"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "expense-manager-entries";
const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Utilities",
  "Entertainment",
  "Health",
  "Shopping",
  "Salary",
  "Other",
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function fmt(n) {
  return "$" + Number(n).toFixed(2);
}

export default function Home() {
  const [entries, setEntries] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(todayISO());

  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setEntries(stored);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries, loaded]);

  const categories = useMemo(
    () => [...new Set(entries.map((e) => e.category))].sort(),
    [entries]
  );

  const filtered = useMemo(() => {
    return entries
      .filter((e) => filterType === "all" || e.type === filterType)
      .filter((e) => filterCategory === "all" || e.category === filterCategory)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, filterType, filterCategory]);

  const income = entries
    .filter((e) => e.type === "income")
    .reduce((s, e) => s + e.amount, 0);
  const expense = entries
    .filter((e) => e.type === "expense")
    .reduce((s, e) => s + e.amount, 0);

  function handleSubmit(ev) {
    ev.preventDefault();
    const amt = parseFloat(amount);
    if (!desc.trim() || !amt || amt <= 0) return;

    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        desc: desc.trim(),
        amount: amt,
        type,
        category,
        date,
      },
    ]);

    setDesc("");
    setAmount("");
    setDate(todayISO());
  }

  function removeEntry(id) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <div className="wrap">
      <h1>💰 Expense Manager</h1>

      <div className="summary">
        <div className="card income">
          <div className="label">Income</div>
          <div className="value">{fmt(income)}</div>
        </div>
        <div className="card expense">
          <div className="label">Expenses</div>
          <div className="value">{fmt(expense)}</div>
        </div>
        <div className="card">
          <div className="label">Balance</div>
          <div className="value">{fmt(income - expense)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Description</label>
          <input
            type="text"
            placeholder="e.g. Groceries"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div>
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="full">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <button type="submit">Add Entry</button>
      </form>

      <div className="filters">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All types</option>
          <option value="income">Income only</option>
          <option value="expense">Expenses only</option>
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="list">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id}>
                <td>{e.date}</td>
                <td>{e.desc}</td>
                <td>
                  <span className="tag">{e.category}</span>
                </td>
                <td className={`amount ${e.type}`}>
                  {e.type === "expense" ? "-" : "+"}
                  {fmt(e.amount)}
                </td>
                <td>
                  <button className="del" onClick={() => removeEntry(e.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty">No entries yet — add your first one above.</div>
        )}
      </div>
    </div>
  );
}
