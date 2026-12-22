// Pure calculation helpers. Keeping them separate from React makes them easy to test.

export function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(people, expenses) {
  const total = round2(expenses.reduce((sum, e) => sum + e.amount, 0));
  const share = people.length > 0 ? round2(total / people.length) : 0;

  const balances = people.map((name) => {
    const paid = round2(
      expenses.filter((e) => e.paidBy === name).reduce((sum, e) => sum + e.amount, 0)
    );
    // Positive = is owed money. Negative = owes money.
    return { name, paid, balance: round2(paid - share) };
  });

  return { total, share, balances };
}
