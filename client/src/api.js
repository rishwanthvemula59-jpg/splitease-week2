const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error("Could not connect to the server. Make sure the backend is running.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response body
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}.`);
  }

  return data;
}

export function getPeople() {
  return request("/people");
}

export function createPerson(name) {
  return request("/people", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function deletePerson(id) {
  return request(`/people/${id}`, {
    method: "DELETE",
  });
}

export function getExpenses() {
  return request("/expenses");
}

export function createExpense({ description, amount, paidBy }) {
  return request("/expenses", {
    method: "POST",
    body: JSON.stringify({ description, amount, paidBy }),
  });
}

export function updateExpense(id, { description, amount, paidBy }) {
  return request(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify({ description, amount, paidBy }),
  });
}

export function deleteExpense(id) {
  return request(`/expenses/${id}`, {
    method: "DELETE",
  });
}
