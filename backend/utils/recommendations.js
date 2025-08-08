/**
 * Generates personalized recommendations based on score breakdown.
 * @param {Array} breakdown - Array of score factors and points.
 * @returns {Array} - List of recommendation strings.
 */
export function generateRecommendations(breakdown) {
  const tips = [];

  breakdown.forEach(item => {
    switch (item.factor) {
      case "Rent Payment History":
        if (item.points < 35) {
          tips.push("Increase your rent payment history to boost your score. Aim for consistent, on-time payments for at least 12 months.");
        }
        break;
      case "Utility Bills":
        if (item.points < 25) {
          tips.push("Pay your utility bills on time to improve your credit score.");
        }
        break;
      case "Income Stability":
        if (item.points < 30) {
          tips.push("Consider ways to increase your annual income or demonstrate stable income sources.");
        }
        break;
      case "Expense Management":
        if (item.points < 20) {
          tips.push("Reduce your expenses or manage your budget better to lower your expense ratio.");
        }
        break;
      case "Education":
        if (item.points < 10) {
          tips.push("Higher education levels can positively impact your score. Consider further education or certifications.");
        }
        break;
      case "Employment Status":
        if (item.points < 10) {
          tips.push("Stable, full-time employment can help improve your credit score.");
        }
        break;
      default:
        break;
    }
  });

  // General tip if score is low across the board
  if (tips.length === 0) {
    tips.push("Maintain consistent payments and stable income to improve your credit score over time.");
    }
    return tips;
    }