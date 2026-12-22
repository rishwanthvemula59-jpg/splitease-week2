import { calculateTotals } from "./utils.js";

// Example from the Week 1 brief.
const people = ["Aman", "Riya", "Karan"];
const expenses = [
  { id: 1, description: "Dinner", amount: 900, paidBy: "Aman" },
  { id: 2, description: "Snacks", amount: 300, paidBy: "Riya" },
];

const { total, share, balances } = calculateTotals(people, expenses);
const get = (name) => balances.find((b) => b.name === name).balance;

const checks = [
  ["total is 1200", total === 1200],
  ["share is 400", share === 400],
  ["Aman is owed 500", get("Aman") === 500],
  ["Riya owes 100", get("Riya") === -100],
  ["Karan owes 400", get("Karan") === -400],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log((ok ? "PASS  " : "FAIL  ") + label);
  if (!ok) failed++;
}
process.exit(failed ? 1 : 0);
