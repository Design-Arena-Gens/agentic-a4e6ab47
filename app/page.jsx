'use client';

import { useMemo, useState } from "react";

const categoryOptions = [
  "Housing",
  "Groceries",
  "Dining",
  "Transportation",
  "Health",
  "Subscriptions",
  "Leisure",
  "Other"
];

const initialExpenses = [
  { id: 1, date: "2024-07-01", category: "Housing", description: "July rent", amount: 1200 },
  { id: 2, date: "2024-07-03", category: "Groceries", description: "Weekly groceries", amount: 86.42 },
  { id: 3, date: "2024-07-04", category: "Dining", description: "Dinner with friends", amount: 54.1 },
  { id: 4, date: "2024-07-05", category: "Transportation", description: "Metro pass", amount: 45 },
  { id: 5, date: "2024-07-06", category: "Subscriptions", description: "Streaming services", amount: 29.98 },
  { id: 6, date: "2024-07-07", category: "Health", description: "Pharmacy", amount: 18.75 },
  { id: 7, date: "2024-06-12", category: "Leisure", description: "Concert ticket", amount: 95 },
  { id: 8, date: "2024-06-28", category: "Groceries", description: "Monthly bulk buy", amount: 142.3 },
  { id: 9, date: "2024-05-18", category: "Housing", description: "Utilities", amount: 132.6 },
  { id: 10, date: "2024-05-22", category: "Transportation", description: "Ride share", amount: 23.8 }
];

const budgets = {
  Housing: 1300,
  Groceries: 400,
  Dining: 200,
  Transportation: 160,
  Health: 150,
  Subscriptions: 100,
  Leisure: 180,
  Other: 250
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

function parseDate(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function sortByDateDesc(expenses) {
  return [...expenses].sort((a, b) => {
    const aDate = parseDate(a.date);
    const bDate = parseDate(b.date);
    if (!aDate || !bDate) return 0;
    return bDate.getTime() - aDate.getTime();
  });
}

export default function Page() {
  const [expenses, setExpenses] = useState(sortByDateDesc(initialExpenses));
  const [formState, setFormState] = useState({
    description: "",
    category: "Groceries",
    amount: "",
    date: ""
  });
  const [formError, setFormError] = useState("");

  const {
    totalThisMonth,
    dailyAverage,
    categoryTotals,
    highestCategory,
    monthlyTrend,
    recentExpenses
  } = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const expensesThisMonth = expenses.filter((expense) => {
      const date = parseDate(expense.date);
      return date && date >= startOfMonth && date <= now;
    });

    const totalMonthly = expensesThisMonth.reduce((sum, expense) => sum + expense.amount, 0);

    const daysElapsed = Math.max(1, now.getDate());
    const avg = totalMonthly / daysElapsed;

    const totalsByCategory = expensesThisMonth.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] ?? 0) + expense.amount;
      return acc;
    }, {});

    const topCategory = Object.entries(totalsByCategory).reduce(
      (acc, [category, amount]) => {
        if (!acc || amount > acc.amount) {
          return { category, amount };
        }
        return acc;
      },
      null
    );

    const monthsToShow = 4;
    const trend = Array.from({ length: monthsToShow }, (_, index) => {
      const indicator = index * -1;
      const reference = new Date(now.getFullYear(), now.getMonth() + indicator, 1);
      const monthStart = new Date(reference.getFullYear(), reference.getMonth(), 1);
      const monthEnd = new Date(reference.getFullYear(), reference.getMonth() + 1, 0);
      const total = expenses.reduce((acc, expense) => {
        const expenseDate = parseDate(expense.date);
        if (expenseDate && expenseDate >= monthStart && expenseDate <= monthEnd) {
          return acc + expense.amount;
        }
        return acc;
      }, 0);
      return {
        label: monthStart.toLocaleDateString("en-US", { month: "short" }),
        total
      };
    }).reverse();

    const latest = sortByDateDesc(expenses).slice(0, 6);

    return {
      totalThisMonth: totalMonthly,
      dailyAverage: avg,
      categoryTotals: totalsByCategory,
      highestCategory: topCategory,
      monthlyTrend: trend,
      recentExpenses: latest
    };
  }, [expenses]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const amountValue = Number.parseFloat(formState.amount);
    if (!formState.description.trim()) {
      setFormError("Description is required.");
      return;
    }
    if (!formState.date) {
      setFormError("Date is required.");
      return;
    }
    if (Number.isNaN(amountValue) || amountValue <= 0) {
      setFormError("Enter a valid amount greater than 0.");
      return;
    }

    const newExpense = {
      id: Date.now(),
      description: formState.description.trim(),
      category: formState.category,
      amount: Number(amountValue.toFixed(2)),
      date: formState.date
    };

    setExpenses((prev) => sortByDateDesc([newExpense, ...prev]));
    setFormState({
      description: "",
      category: formState.category,
      amount: "",
      date: ""
    });
  }

  const budgetUtilization = useMemo(() => {
    return categoryOptions.map((category) => {
      const spent = categoryTotals[category] ?? 0;
      const budget = budgets[category] ?? 0;
      const percentage = budget ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
      return {
        category,
        spent,
        budget,
        percentage
      };
    });
  }, [categoryTotals]);

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Personal Expenses</h1>
          <p className="subtitle">Track spending, spot trends, stay on budget.</p>
        </div>
        <div className="header-total">
          <span>Spent this month</span>
          <strong>{currency.format(totalThisMonth)}</strong>
        </div>
      </header>

      <section className="grid cards">
        <article className="card">
          <span className="card-label">Daily average</span>
          <strong className="card-value">{currency.format(dailyAverage)}</strong>
          <p className="card-note">Based on spending from the current month.</p>
        </article>
        <article className="card">
          <span className="card-label">Top category</span>
          {highestCategory ? (
            <>
              <strong className="card-value">{highestCategory.category}</strong>
              <p className="card-note">
                {currency.format(highestCategory.amount)} spent this month.
              </p>
            </>
          ) : (
            <strong className="card-value">—</strong>
          )}
        </article>
        <article className="card">
          <span className="card-label">Tracked expenses</span>
          <strong className="card-value">{expenses.length}</strong>
          <p className="card-note">All recorded entries across months.</p>
        </article>
      </section>

      <section className="grid layout">
        <aside className="panel">
          <h2>Add expense</h2>
          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Description</span>
              <input
                type="text"
                name="description"
                value={formState.description}
                onChange={handleChange}
                placeholder="Coffee with friends"
                required
              />
            </label>
            <label className="field">
              <span>Category</span>
              <select name="category" value={formState.category} onChange={handleChange}>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Amount</span>
              <input
                type="number"
                min="0"
                step="0.01"
                name="amount"
                value={formState.amount}
                onChange={handleChange}
                placeholder="42.00"
                required
              />
            </label>
            <label className="field">
              <span>Date</span>
              <input type="date" name="date" value={formState.date} onChange={handleChange} required />
            </label>
            {formError ? <p className="form-error">{formError}</p> : null}
            <button type="submit" className="submit">
              Save expense
            </button>
          </form>
        </aside>

        <section className="panel">
          <h2>Budget health</h2>
          <ul className="budget-list">
            {budgetUtilization.map(({ category, spent, budget, percentage }) => (
              <li key={category} className="budget-item">
                <div className="budget-header">
                  <span>{category}</span>
                  <span>
                    {currency.format(spent)} / {currency.format(budget)}
                  </span>
                </div>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${percentage}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </section>

      <section className="grid layout">
        <section className="panel">
          <h2>Monthly trend</h2>
          <div className="trend-grid">
            {monthlyTrend.map(({ label, total }) => (
              <div key={label} className="trend-column">
                <div
                  className="trend-bar"
                  style={{ "--bar-height": `${Math.min(100, Math.round(total / 15) + 20)}%` }}
                >
                  <div className="trend-fill" />
                  <span>{currency.format(total)}</span>
                </div>
                <p>{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Recent expenses</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th className="numeric">Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentExpenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.description}</td>
                  <td>{expense.category}</td>
                  <td className="numeric">{currency.format(expense.amount)}</td>
                  <td>{new Date(expense.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </main>
  );
}
