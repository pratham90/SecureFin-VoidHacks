// analyticsengine.test.js
const {
    getSpendingInsights,
    predictShortfall,
    checkAnomaly,
    recommendLearningModules,
} = require("../analyticsengine.js");

describe("Analytics Engine", () => {
  // A. Spending insights + budget
  describe("getSpendingInsights", () => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const sampleTx = [
      {
        timestamp: new Date(thisYear, thisMonth, 5).toISOString(),
        type: "expense",
        category: "food",
        amount: 1500,
      },
      {
        timestamp: new Date(thisYear, thisMonth, 10).toISOString(),
        type: "expense",
        category: "travel",
        amount: 1200,
      },
      {
        timestamp: new Date(thisYear, thisMonth, 15).toISOString(),
        type: "income",
        category: "salary",
        amount: 5000,
      },
    ];

    it("should calculate total expenses and group by category", () => {
      const result = getSpendingInsights(sampleTx, 5000);
      expect(result.totalExpense).toBe(2700);
      expect(result.byCategory.food).toBe(1500);
      expect(result.byCategory.travel).toBe(1200);
    });

    it("should generate insights when spending exceeds 80% of budget", () => {
      const result = getSpendingInsights(sampleTx, 3000);
      expect(result.insights.some(msg => msg.includes("You’ve already used"))).toBe(true);
    });

    it("should generate category-specific high spending insights", () => {
      const result = getSpendingInsights(sampleTx, 3000);
      expect(result.insights.some(msg => msg.includes("High spending detected in"))).toBe(true);
    });
  });

  // B. Shortfall prediction
  describe("predictShortfall", () => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const sampleTx = [
      {
        timestamp: new Date(thisYear, thisMonth, 1).toISOString(),
        type: "income",
        category: "salary",
        amount: 1000,
      },
      {
        timestamp: new Date(thisYear, thisMonth, 2).toISOString(),
        type: "expense",
        category: "food",
        amount: 2000,
      },
    ];

    it("should project end balance and give warning if negative", () => {
      const result = predictShortfall(sampleTx, 500);
      expect(typeof result.projectedEndBalance).toBe("number");
      expect(result.warning).toBe(
        "You may run out of money before month end. Try to cut some expenses."
      );
    });

    it("should not give warning if projected balance is positive", () => {
      const positiveTx = [
        {
          timestamp: new Date(thisYear, thisMonth, 1).toISOString(),
          type: "income",
          category: "salary",
          amount: 5000,
        },
      ];
      const result = predictShortfall(positiveTx, 1000);
      expect(result.warning).toBeNull();
    });
  });

  // C. Anomaly / fraud check
  describe("checkAnomaly", () => {
    const previousTx = Array.from({ length: 6 }, (_, i) => ({
      timestamp: new Date().toISOString(),
      type: "expense",
      category: "shopping",
      amount: 100 + i * 10,
    }));

    it("should return null if not enough data", () => {
      const fewTx = previousTx.slice(0, 3);
      const newTx = { type: "expense", category: "shopping", amount: 1000 };
      expect(checkAnomaly(fewTx, newTx)).toBeNull();
    });

    it("should detect anomaly when newTx amount is much larger than mean + 3*std", () => {
      const newTx = { type: "expense", category: "shopping", amount: 1000 };
      const result = checkAnomaly(previousTx, newTx);
      expect(result).toMatch(/Unusual shopping expense/);
    });

    it("should return null if newTx amount is within normal range", () => {
      const newTx = { type: "expense", category: "shopping", amount: 120 };
      expect(checkAnomaly(previousTx, newTx)).toBeNull();
    });
  });

  // D. Recommend learning modules
  describe("recommendLearningModules", () => {
    it("should recommend food saving module if foodSpent > 2000", () => {
      const tx = [
        { type: "expense", category: "food", amount: 2500 },
      ];
      const result = recommendLearningModules(tx);
      expect(result).toContain("How to save on food & snacks");
    });

    it("should recommend loan scam module if loan transaction exists", () => {
      const tx = [
        { type: "expense", category: "loan", amount: 1000 },
      ];
      const result = recommendLearningModules(tx);
      expect(result).toContain("Avoiding digital loan scams");
    });

    it("should always recommend basics of UPI module", () => {
      const tx = [];
      const result = recommendLearningModules(tx);
      expect(result).toContain("Basics of UPI & digital payments");
    });
  });
});