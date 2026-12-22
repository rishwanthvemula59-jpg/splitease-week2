import { useEffect, useState } from "react";
import {
  createExpense,
  createPerson,
  deleteExpense as deleteExpenseApi,
  deletePerson,
  getExpenses,
  getPeople,
  updateExpense,
} from "./api.js";
import { calculateTotals } from "./utils.js";

const MAX_PEOPLE = 6;

function formatMoney(n) {
  return "\u20B9" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function sortByNewest(list) {
  return [...list].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
}

export default function App() {
  const [people, setPeople] = useState([]);
  const [newPerson, setNewPerson] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Edit state for an existing expense
  const [editingId, setEditingId] = useState(null);
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editPaidBy, setEditPaidBy] = useState("");

  async function loadData() {
    setLoading(true);
    setLoadFailed(false);
    setError("");
    try {
      const [peopleData, expensesData] = await Promise.all([getPeople(), getExpenses()]);
      setPeople(peopleData);
      setExpenses(sortByNewest(expensesData));
    } catch (err) {
      setLoadFailed(true);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addPerson(e) {
    e.preventDefault();
    const name = newPerson.trim();
    if (!name) return;
    if (people.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      setError("That name is already added.");
      return;
    }
    if (people.length >= MAX_PEOPLE) {
      setError(`You can add up to ${MAX_PEOPLE} people.`);
      return;
    }
    setBusy(true);
    try {
      const created = await createPerson(name);
      setPeople((prev) => [...prev, created]);
      setNewPerson("");
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removePerson(person) {
    setBusy(true);
    try {
      await deletePerson(person._id);
      setPeople((prev) => prev.filter((p) => p._id !== person._id));
      setExpenses((prev) => prev.filter((exp) => exp.paidBy !== person.name));
      if (paidBy === person.name) {
        setPaidBy("");
      }
      if (editingId && expenses.find((exp) => exp._id === editingId)?.paidBy === person.name) {
        cancelEdit();
      }
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addExpense(e) {
    e.preventDefault();
    const value = Number(amount);
    if (!description.trim() || !(value > 0) || !paidBy) {
      setError("Add a description, an amount above 0, and who paid.");
      return;
    }
    setBusy(true);
    try {
      const created = await createExpense({
        description: description.trim(),
        amount: value,
        paidBy,
      });
      setExpenses((prev) => sortByNewest([created, ...prev]));
      setDescription("");
      setAmount("");
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(exp) {
    setEditingId(exp._id);
    setEditDescription(exp.description);
    setEditAmount(String(exp.amount));
    setEditPaidBy(exp.paidBy);
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDescription("");
    setEditAmount("");
    setEditPaidBy("");
  }

  async function saveEdit(e) {
    e.preventDefault();
    const value = Number(editAmount);
    if (!editDescription.trim() || !(value > 0) || !editPaidBy) {
      setError("Add a description, an amount above 0, and who paid.");
      return;
    }
    setBusy(true);
    try {
      const updated = await updateExpense(editingId, {
        description: editDescription.trim(),
        amount: value,
        paidBy: editPaidBy,
      });
      setExpenses((prev) =>
        sortByNewest(prev.map((exp) => (exp._id === updated._id ? updated : exp)))
      );
      cancelEdit();
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteExpense(id) {
    setBusy(true);
    try {
      await deleteExpenseApi(id);
      setExpenses((prev) => prev.filter((exp) => exp._id !== id));
      if (editingId === id) {
        cancelEdit();
      }
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const peopleNames = people.map((p) => p.name);
  const { total, share, balances } = calculateTotals(peopleNames, expenses);
  const canAddExpenses = people.length >= 2;

  return (
    <main className="app">
      <header>
        <h1>SplitEasy</h1>
        <p className="subtitle">Add shared expenses and see who owes whom.</p>
      </header>

      {error && (
        <div className="error error-row" role="alert">
          <span>{error}</span>
          {loadFailed && (
            <button type="button" className="retry-btn" onClick={loadData}>
              Retry
            </button>
          )}
        </div>
      )}

      {loading ? (
        <section className="card">
          <p className="loading">Loading people and expenses...</p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>1. Who is in your group?</h2>
            <form onSubmit={addPerson} className="row">
              <input
                value={newPerson}
                onChange={(e) => setNewPerson(e.target.value)}
                placeholder="Add a name"
                disabled={busy}
                aria-label="Person name"
              />
              <button type="submit" disabled={busy}>
                Add
              </button>
            </form>
            <ul className="chips">
              {people.map((person) => (
                <li key={person._id}>
                  {person.name}
                  <button
                    type="button"
                    className="chip-x"
                    disabled={busy}
                    onClick={() => removePerson(person)}
                    aria-label={`Remove ${person.name}`}
                  >
                    x
                  </button>
                </li>
              ))}
            </ul>
            {!canAddExpenses && (
              <p className="hint">Add at least 2 people to start adding expenses.</p>
            )}
          </section>

          <section className="card">
            <h2>2. Add an expense</h2>
            <form onSubmit={addExpense} className="grid">
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What was it for?"
                disabled={!canAddExpenses || busy}
                aria-label="Description"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                disabled={!canAddExpenses || busy}
                aria-label="Amount"
              />
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                disabled={!canAddExpenses || busy}
                aria-label="Paid by"
              >
                <option value="">Paid by...</option>
                {people.map((person) => (
                  <option key={person._id} value={person.name}>
                    {person.name}
                  </option>
                ))}
              </select>
              <button type="submit" disabled={!canAddExpenses || busy}>
                Add expense
              </button>
            </form>

            {expenses.length === 0 ? (
              <p className="hint">No expenses yet.</p>
            ) : (
              <ul className="expenses">
                {expenses.map((exp) => (
                  <li key={exp._id}>
                    {editingId === exp._id ? (
                      <form onSubmit={saveEdit} className="edit-form">
                        <input
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Description"
                          disabled={busy}
                          aria-label="Edit description"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          placeholder="Amount"
                          disabled={busy}
                          aria-label="Edit amount"
                        />
                        <select
                          value={editPaidBy}
                          onChange={(e) => setEditPaidBy(e.target.value)}
                          disabled={busy}
                          aria-label="Edit paid by"
                        >
                          {people.map((person) => (
                            <option key={person._id} value={person.name}>
                              {person.name}
                            </option>
                          ))}
                        </select>
                        <div className="edit-actions">
                          <button type="submit" disabled={busy}>
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            disabled={busy}
                            onClick={cancelEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <span className="expense-info">
                          <strong>{exp.description}</strong>
                          <small>
                            paid by {exp.paidBy}
                            {exp.date ? ` · ${formatDate(exp.date)}` : ""}
                          </small>
                        </span>
                        <span className="right">
                          {formatMoney(exp.amount)}
                          <button
                            type="button"
                            className="link link-edit"
                            disabled={busy}
                            onClick={() => startEdit(exp)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="link"
                            disabled={busy}
                            onClick={() => deleteExpense(exp._id)}
                          >
                            Delete
                          </button>
                        </span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2>3. Totals and balances</h2>
            <div className="stats">
              <div>
                <small>Total spent</small>
                <strong>{formatMoney(total)}</strong>
              </div>
              <div>
                <small>Equal share per person</small>
                <strong>{formatMoney(share)}</strong>
              </div>
            </div>
            {people.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Paid</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {balances.map((b) => (
                    <tr key={b.name}>
                      <td>{b.name}</td>
                      <td>{formatMoney(b.paid)}</td>
                      <td className={b.balance >= 0 ? "pos" : "neg"}>
                        {b.balance > 0 && `Is owed ${formatMoney(b.balance)}`}
                        {b.balance < 0 && `Owes ${formatMoney(Math.abs(b.balance))}`}
                        {b.balance === 0 && "All settled"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </main>
  );
}
