/* PocketGoals Analytics Page Renderer */

import { getFinancialSummary, getCategorySpending, getBudgets, getStreak, getGoals, getTransactions } from '../data.js';
import { formatCurrency, formatPercent } from '../components/ui.js';

let spendingDonutInstance = null;
let barChartInstance = null;
let savingsTrendInstance = null;

export const renderAnalytics = (container) => {
  const summary = getFinancialSummary();
  const spending = getCategorySpending();
  const budgets = getBudgets();
  const streak = getStreak();
  const goals = getGoals();
  const currencySymbol = summary.currencySymbol;

  // Calculate Financial Health Score
  // 1. Savings Rate weight (max 40 pts)
  const savingsRatePoints = Math.min(40, (summary.savingsRate / 35) * 40); // 35% savings rate = max points
  
  // 2. Budget conformity (max 30 pts)
  let underBudgetCategoriesCount = 0;
  const categories = Object.keys(budgets);
  categories.forEach(cat => {
    if ((spending[cat] || 0) <= budgets[cat]) {
      underBudgetCategoriesCount++;
    }
  });
  const budgetPoints = (underBudgetCategoriesCount / categories.length) * 30;

  // 3. Streak points (max 15 pts)
  const streakPoints = Math.min(15, (streak.count / 20) * 15); // 20 day streak = max points

  // 4. Savings Goals progression (max 15 pts)
  let goalsCompletedCount = 0;
  let totalProgressionPct = 0;
  goals.forEach(g => {
    totalProgressionPct += (g.current / g.target);
    if (g.current >= g.target) goalsCompletedCount++;
  });
  const goalsProgressionPoints = goals.length > 0 ? (totalProgressionPct / goals.length) * 15 : 10;

  // Total Score (out of 100)
  const totalHealthScore = Math.round(savingsRatePoints + budgetPoints + streakPoints + goalsProgressionPoints);
  
  // Dash offset calculations for SVG radial: circumference is 439.6 (r=70)
  const circumference = 439.6;
  const scoreOffset = circumference - (circumference * totalHealthScore) / 100;

  // Health feedback messages
  let scoreClass = 'trend-up';
  let scoreLabel = 'Excellent';
  let scoreTip = 'You have a healthy savings rate and are managing your budget limits like a pro. Keep maintaining your savings streak!';
  if (totalHealthScore < 50) {
    scoreClass = 'trend-down';
    scoreLabel = 'Needs Attention';
    scoreTip = 'High expense ratios are holding you back. Try to review your non-essential categories (shopping, entertainment) to free up cash flow.';
  } else if (totalHealthScore < 80) {
    scoreClass = 'trend-neutral';
    scoreLabel = 'Good Standing';
    scoreTip = 'Great progress! Solid savings rate. You can optimize your score further by checking your category overspending and saving milestones.';
  }

  container.innerHTML = `
    <!-- Top Row: Radial Score & Insights -->
    <div class="grid-2-3">
      
      <!-- Radial Score Card -->
      <div class="card health-score-card">
        <h3 class="card-title">Financial Health Score</h3>
        <p style="font-size: 12px; color: var(--text-muted);">Real-time financial status assessment</p>
        
        <div class="score-radial">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="70" class="score-bg-circle" />
            <circle cx="80" cy="80" r="70" class="score-fill-circle"
              style="stroke-dashoffset: ${scoreOffset}; stroke: ${totalHealthScore >= 80 ? 'var(--color-success)' : (totalHealthScore >= 50 ? 'var(--color-warning)' : 'var(--color-danger)')}" />
          </svg>
          <div class="score-text-center">
            <span class="score-num">${totalHealthScore}</span>
            <span class="score-lbl">${scoreLabel}</span>
          </div>
        </div>

        <p class="health-status-desc" style="padding: 0 16px;">
          ${scoreTip}
        </p>
      </div>

      <!-- Budget Performance Insights -->
      <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <h3 class="card-title" style="margin-bottom: 16px;">Smart Budget Insights</h3>
          
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <!-- Insight 1: Spending Ratio -->
            <div style="display: flex; gap: 12px; align-items: flex-start;">
              <span style="font-size: 18px; margin-top: 2px;">📊</span>
              <div>
                <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 2px;">Income vs Expense Balance</h4>
                <p style="font-size: 12px; color: var(--text-secondary);">
                  You have spent <strong>${formatPercent(summary.income > 0 ? (summary.expenses / summary.income) * 100 : 0)}</strong> of your monthly income so far.
                </p>
              </div>
            </div>

            <!-- Insight 2: Top Category -->
            <div style="display: flex; gap: 12px; align-items: flex-start; border-top: 1px solid var(--border-color); padding-top: 12px;">
              <span style="font-size: 18px; margin-top: 2px;">🍕</span>
              <div>
                <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 2px;">Highest Expense Sector</h4>
                <p style="font-size: 12px; color: var(--text-secondary);">
                  Your rent is fixed, but amongst variable expenses, 
                  <strong>Food</strong> is the largest at <strong>${formatCurrency(spending.food || 0, currencySymbol)}</strong>.
                </p>
              </div>
            </div>

            <!-- Insight 3: Goal Milestones -->
            <div style="display: flex; gap: 12px; align-items: flex-start; border-top: 1px solid var(--border-color); padding-top: 12px;">
              <span style="font-size: 18px; margin-top: 2px;">💡</span>
              <div>
                <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 2px;">Savings Progress Tip</h4>
                <p style="font-size: 12px; color: var(--text-secondary);">
                  Setting aside an extra <strong>${currencySymbol}50</strong> weekly will help you complete your <strong>New Laptop goal</strong> 3 weeks ahead of schedule.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; text-align: right;">
          <a href="#coach" class="btn btn-primary nav-link-go" data-page="coach" style="font-size: 12px; padding: 8px 14px;">
            <i data-lucide="sparkles" style="width: 14px; height: 14px;"></i>
            Ask AI Coach
          </a>
        </div>
      </div>

    </div>

    <!-- Charts Grid Row -->
    <div class="grid-3">
      
      <!-- Donut: Category Spending -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px;">Category Breakdown</h3>
        <div class="chart-container" style="height: 240px;">
          <canvas id="spendingDonutChart"></canvas>
        </div>
      </div>

      <!-- Bar: Income vs Expense comparison -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px;">Income vs Expenses</h3>
        <div class="chart-container" style="height: 240px;">
          <canvas id="incomeVsExpenseChart"></canvas>
        </div>
      </div>

      <!-- Line: Savings Growth trend -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px;">Savings Growth</h3>
        <div class="chart-container" style="height: 240px;">
          <canvas id="savingsTrendChart"></canvas>
        </div>
      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Draw Charts
  setTimeout(() => {
    drawSpendingDonut(spending, summary);
    drawIncomeVsExpense(summary);
    drawSavingsTrend(summary);
  }, 50);
};

// Spending Donut Chart
const drawSpendingDonut = (spending, summary) => {
  const canvas = document.getElementById('spendingDonutChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const categories = Object.keys(spending).filter(c => spending[c] > 0);
  const data = categories.map(c => spending[c]);
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  const chartColors = [
    '#6366f1', // food
    '#f59e0b', // transport
    '#ec4899', // shopping
    '#14b8a6', // utilities
    '#f43f5e', // rent/entertainment
    '#10b981', // health
    '#8b5cf6', // other
    '#a855f7'
  ];

  if (spendingDonutInstance) {
    spendingDonutInstance.destroy();
  }

  if (categories.length === 0) {
    // Show text when empty
    ctx.font = '14px Inter';
    ctx.fillStyle = isDark ? '#9ca3af' : '#475569';
    ctx.textAlign = 'center';
    ctx.fillText('No expenses recorded this month', canvas.width / 2, canvas.height / 2);
    return;
  }

  spendingDonutInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
      datasets: [{
        data: data,
        backgroundColor: chartColors.slice(0, categories.length),
        borderWidth: isDark ? 2 : 1,
        borderColor: isDark ? '#111827' : '#ffffff',
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            font: {
              family: 'Inter',
              size: 11
            },
            color: isDark ? '#9ca3af' : '#475569',
            padding: 8
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` ${context.label}: ${summary.currencySymbol}${context.parsed.toLocaleString()}`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
};

// Income vs Expense comparison Bar Chart (last 3 months mockup)
const drawIncomeVsExpense = (summary) => {
  const canvas = document.getElementById('incomeVsExpenseChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#1f2937' : '#e2e8f0';
  const textColor = isDark ? '#9ca3af' : '#475569';

  if (barChartInstance) {
    barChartInstance.destroy();
  }

  // Pre-load static comparative months + current month data dynamically
  const labels = ['April', 'May', 'June'];
  const incomeData = [4500, 4800, summary.income];
  const expenseData = [3100, 3400, summary.expenses];

  barChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          backgroundColor: '#10b981',
          borderRadius: 4,
          maxBarThickness: 16
        },
        {
          label: 'Expenses',
          data: expenseData,
          backgroundColor: '#f43f5e',
          borderRadius: 4,
          maxBarThickness: 16
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            boxWidth: 12,
            font: {
              family: 'Inter',
              size: 11
            },
            color: textColor
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${summary.currencySymbol}${context.parsed.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
        },
        y: {
          grid: { color: gridColor, borderDash: [5, 5] },
          ticks: {
            color: textColor,
            font: { family: 'Inter', size: 10 },
            callback: function(val) { return summary.currencySymbol + val; }
          }
        }
      }
    }
  });
};

// Savings Trend line chart over time (cumulative savings over months)
const drawSavingsTrend = (summary) => {
  const canvas = document.getElementById('savingsTrendChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#1f2937' : '#e2e8f0';
  const textColor = isDark ? '#9ca3af' : '#475569';

  if (savingsTrendInstance) {
    savingsTrendInstance.destroy();
  }

  // Pre-load static cumulative savings points over last 5 months
  const labels = ['Feb', 'Mar', 'Apr', 'May', 'Jun'];
  // Assuming user saves and currently has accumulated the following
  // Calculate final point from existing goals
  const goals = getGoals();
  let totalSavedCurrently = 0;
  goals.forEach(g => { totalSavedCurrently += g.current; });

  const data = [1200, 2400, 3800, 5200, totalSavedCurrently];

  savingsTrendInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Total Saved',
        data: data,
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.05)',
        borderWidth: 3,
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: '#a855f7'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` Accumulated: ${summary.currencySymbol}${context.parsed.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
        },
        y: {
          grid: { color: gridColor, borderDash: [5, 5] },
          ticks: {
            color: textColor,
            font: { family: 'Inter', size: 10 },
            callback: function(val) { return summary.currencySymbol + val; }
          }
        }
      }
    }
  });
};
