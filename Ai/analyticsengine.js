
// A. Spending insights + budget
function getSpendingInsights(transactions, monthlyBudget) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  const thisMonthTx = transactions.filter(tx => {
    const d = new Date(tx.timestamp);
    return d.getMonth() === month && d.getFullYear() === year && tx.type === "expense";
  });

  const totalExpense = thisMonthTx.reduce((sum, tx) => sum + tx.amount, 0);

  const byCategory = {};
  for (const tx of thisMonthTx) {
    byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
  }

  const insights = [];

  if (monthlyBudget && totalExpense > 0.8 * monthlyBudget) {
    insights.push(
      `You’ve already used ${Math.round((totalExpense / monthlyBudget) * 100)}% of your monthly budget.`
    );
  }

  for (const [cat, amt] of Object.entries(byCategory)) {
    if (monthlyBudget && amt > 0.4 * monthlyBudget) {
      insights.push(`High spending detected in ${cat}. Try to reduce it next week.`);
    }
  }

  return { totalExpense, byCategory, insights };
}

// B. Shortfall prediction
function predictShortfall(transactions, currentBalance) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const dayOfMonth = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  const thisMonthTx = transactions.filter(tx => {
    const d = new Date(tx.timestamp);
    return d >= start;
  });

  let income = 0, expense = 0;
  for (const tx of thisMonthTx) {
    if (tx.type === "income") income += tx.amount;
    else expense += tx.amount;
  }

  const netSoFar = income - expense;
  const avgNetPerDay = netSoFar / Math.max(dayOfMonth, 1);
  const projectedNet = avgNetPerDay * daysInMonth;
  const projectedEndBalance = currentBalance + projectedNet;

  const warning = projectedEndBalance < 0
    ? "You may run out of money before month end. Try to cut some expenses."
    : null;

  return { projectedEndBalance, warning };
}

// C. Anomaly / fraud check
function checkAnomaly(previousTx, newTx) {
  const sameCategory = previousTx.filter(
    tx => tx.category === newTx.category && tx.type === newTx.type
  );

  if (sameCategory.length < 5) return null; // not enough data

  const amounts = sameCategory.map(tx => tx.amount);
  const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const variance = amounts.reduce((a, b) => a + (b - mean) ** 2, 0) / amounts.length;
  const std = Math.sqrt(variance);

  if (newTx.amount > mean + 3 * std) {
    return `Unusual ${newTx.category} expense. Usual ~₹${Math.round(mean)}, this one: ₹${newTx.amount}.`;
  }

  return null;
}

// D. Recommend learning modules
function recommendLearningModules(transactions) {
  const modules = [];

  const foodSpent = transactions
    .filter(tx => tx.category === "food" && tx.type === "expense")
    .reduce((s, tx) => s + tx.amount, 0);

  const hasLoan = transactions.some(tx => tx.category === "loan");

  if (foodSpent > 2000) {
    modules.push("How to save on food & snacks");
  }
  if (hasLoan) {
    modules.push("Avoiding digital loan scams");
  }
  modules.push("Basics of UPI & digital payments");

  return modules;
}

module.exports = {
  getSpendingInsights,
  predictShortfall,
  checkAnomaly,
  recommendLearningModules,
};
