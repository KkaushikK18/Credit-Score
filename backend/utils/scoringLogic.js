/**
 * Computes a credit score based on alternative data.
 * @param {Object} data - User data containing rent, utilities, income, expenses, education, employment, etc.
 * @returns {Object} - Score breakdown and summary.
 */
export function computeCreditScore(data) {
  let score = 300; // Base score
  const breakdown = [];

  // Rent payment history (0-35 points)
  let rentPoints = 0;
  if (data.rentPaymentMonths >= 12) {
    rentPoints = 35;
  } else if (data.rentPaymentMonths > 0) {
    rentPoints = data.rentPaymentMonths * 2;
    if (rentPoints > 35) rentPoints = 35;
  }
  score += rentPoints;
  breakdown.push({
    factor: "Rent Payment History",
    points: rentPoints,
    description: `${data.rentPaymentMonths || 0} months of rent payments`,
  });

  // Utility bills (0-25 points)
  let utilityPoints = 0;
  if (data.utilityBillsOnTime) {
    utilityPoints = 25;
    score += utilityPoints;
    breakdown.push({
      factor: "Utility Bills",
      points: utilityPoints,
      description: "Consistent utility bill payments",
    });
  } else {
    breakdown.push({
      factor: "Utility Bills",
      points: 0,
      description: "No consistent utility payment history",
    });
  }

  // Income stability (0-30 points)
  let incomePoints = 0;
  if (data.income && data.income > 0) {
    if (data.income >= 50000) {
      incomePoints = 30;
    } else if (data.income >= 30000) {
      incomePoints = 20;
    } else {
      incomePoints = 10;
    }
    score += incomePoints;
    breakdown.push({
      factor: "Income Stability",
      points: incomePoints,
      description: `Annual income: $${data.income}`,
    });
  } else {
    breakdown.push({
      factor: "Income Stability",
      points: 0,
      description: "No income reported",
    });
  }

  // Expense management (0-20 points)
  let expensePoints = 0;
  if (data.expenses && data.income) {
    const expenseRatio = data.expenses / data.income;
    if (expenseRatio < 0.5) {
      expensePoints = 20;
    } else if (expenseRatio < 0.7) {
      expensePoints = 10;
    } else {
      expensePoints = 5;
    }
    score += expensePoints;
    breakdown.push({
      factor: "Expense Management",
      points: expensePoints,
      description: `Expense ratio: ${(expenseRatio * 100).toFixed(1)}%`,
    });
  } else {
    breakdown.push({
      factor: "Expense Management",
      points: 0,
      description: "No expense data",
    });
  }

  // Education (0-10 points)
  let educationPoints = 0;
  if (data.education) {
    switch (data.education.toLowerCase()) {
      case "phd":
      case "doctorate":
        educationPoints = 10;
        break;
      case "masters":
        educationPoints = 8;
        break;
      case "bachelors":
        educationPoints = 6;
        break;
      case "highschool":
        educationPoints = 4;
        break;
      default:
        educationPoints = 2;
    }
    score += educationPoints;
    breakdown.push({
      factor: "Education",
      points: educationPoints,
      description: `Education level: ${data.education}`,
    });
  } else {
    breakdown.push({
      factor: "Education",
      points: 0,
      description: "No education data",
    });
  }

  // Employment status (0-10 points)
  let employmentPoints = 0;
  if (data.employmentStatus) {
    switch (data.employmentStatus.toLowerCase()) {
      case "full-time":
        employmentPoints = 10;
        break;
      case "part-time":
        employmentPoints = 6;
        break;
      case "self-employed":
        employmentPoints = 8;
        break;
      case "unemployed":
        employmentPoints = 0;
        break;
      default:
        employmentPoints = 2;
    }
    score += employmentPoints;
    breakdown.push({
      factor: "Employment Status",
      points: employmentPoints,
      description: `Employment: ${data.employmentStatus}`,
    });
  } else {
    breakdown.push({
      factor: "Employment Status",
      points: 0,
      description: "No employment data",
    });
  }

  // Risk level and approval
  let riskLevel = "High";
  let approval = "Denied";
  if (score >= 650) {
    riskLevel = "Low";
    approval = "Approved";
  } else if (score >= 550) {
    riskLevel = "Medium";
    approval = "Conditional";
  }

  return {
    score,
    breakdown,
    riskLevel,
    approval,
    };
}