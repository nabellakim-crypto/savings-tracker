/* PocketGoals Dashboard Page Renderer */

import { getFinancialSummary, getTransactions, getGoals, getStreak, getChallenges } from '../data.js';
import { formatCurrency, formatPercent } from '../components/ui.js';

let cashFlowChartInstance = null;

export const renderDashboard = (container) => {
  const summary = getFinancialSummary();
  const txs = getTransactions().slice(0, 5); // top 5 recent
  const goals = getGoals().slice(0, 3); // top 3 goals
  const streak = getStreak();
  const challenges = getChallenges().filter(c => c.status === 'active');
  const currencySymbol = summary.currencySymbol;

  // Build the layout
  container.innerHTML = `
    <!-- Top KPI Grid -->
    <div class="grid-3">
      
      <!-- Current Balance Card -->
      <div class="card kpi-card">
        <div class="kpi-header">
          <span>Net Balance</span>
          <div class="kpi-icon-box">
            <i data-lucide="wallet"></i>
          </div>
        </div>
        <div class="kpi-value" id="dash-balance-val">${formatCurrency(summary.balance, currencySymbol)}</div>
        <div class="kpi-trend trend-up">
          <i data-lucide="trending-up"></i>
          <span>Live calculations</span>
        </div>
      </div>

      <!-- Income Card -->
      <div class="card kpi-card kpi-income">
        <div class="kpi-header">
          <span>Monthly Income</span>
          <div class="kpi-icon-box">
            <i data-lucide="arrow-down-left"></i>
          </div>
        </div>
        <div class="kpi-value">${formatCurrency(summary.income, currencySymbol)}</div>
        <div class="kpi-trend trend-up">
          <i data-lucide="plus"></i>
          <span>Active income</span>
        </div>
      </div>

      <!-- Expenses Card -->
      <div class="card kpi-card kpi-expense">
        <div class="kpi-header">
          <span>Monthly Expenses</span>
          <div class="kpi-icon-box">
            <i data-lucide="arrow-up-right"></i>
          </div>
        </div>
        <div class="kpi-value">${formatCurrency(summary.expenses, currencySymbol)}</div>
        <div class="kpi-trend ${summary.expenses > summary.income ? 'trend-down' : 'trend-neutral'}">
          <i data-lucide="wallet-cards"></i>
          <span>${formatPercent(summary.income > 0 ? (summary.expenses / summary.income) * 100 : 0)} of income</span>
        </div>
      </div>

    </div>

    <div class="grid-2-3">
      
      <!-- Left Column: Cash Flow Trend Chart & Recent Transactions -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        
        <!-- Cash Flow Line Chart -->
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">Cash Flow Tracker</h3>
            <span class="badge-pulse" style="background-color: var(--color-success-hover)">Live</span>
          </div>
          <div class="chart-container">
            <canvas id="cashFlowChart"></canvas>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="card tx-list-card">
          <div class="card-title-row">
            <h3 class="card-title">Recent Activity</h3>
            <a href="#transactions" class="btn btn-outline btn-sm nav-link-go" data-page="transactions">View All</a>
          </div>
          
          ${txs.length === 0 ? `
            <div class="empty-state">
              <div class="empty-state-icon">💸</div>
              <h3>No Transactions Yet</h3>
              <p>Add your first income or expense transaction to see it here.</p>
            </div>
          ` : `
            <div class="tx-table-wrapper">
              <table class="tx-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  ${txs.map(t => {
                    const isExpense = t.type === 'expense';
                    const amountClass = isExpense ? 'expense' : 'income';
                    const sign = isExpense ? '-' : '+';
                    
                    // Category icon emoji helper
                    const emojis = {
                      food: '🍔', transport: '🚗', shopping: '🛍️', rent: '🏠',
                      utilities: '⚡', entertainment: '🎬', health: '❤️',
                      salary: '💰', freelance: '💻', other: '🏷️'
                    };
                    const emoji = emojis[t.category] || '🏷️';
                    
                    return `
                      <tr class="tx-row">
                        <td>
                          <div class="tx-entity">
                            <div class="tx-icon-circle" style="background-color: ${isExpense ? 'var(--color-danger-light)' : 'var(--color-success-light)'}">
                              ${emoji}
                            </div>
                            <div class="tx-details">
                              <span class="tx-merchant-name">${t.merchant}</span>
                              <span class="tx-notes-sub">${t.notes || 'No description'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span class="category-tag" style="background-color: var(--border-color); color: var(--text-secondary)">
                            ${t.category}
                          </span>
                        </td>
                        <td class="tx-amount-col ${amountClass}">
                          ${sign}${currencySymbol}${t.amount.toFixed(2)}
                        </td>
                        <td style="color: var(--text-secondary); font-size: 13px;">
                          ${new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

      </div>

      <!-- Right Column: Savings Rate, Goals Summary & Gamified Elements -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        
        <!-- Savings Rate Radial Widget -->
        <div class="card" style="text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <h3 class="card-title" style="margin-bottom: 8px;">Savings Rate</h3>
          <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">Percentage of income saved this month</p>
          
          <div style="position: relative; width: 140px; height: 140px; display: flex; align-items: center; justify-content: center;">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="60" stroke="var(--border-color)" stroke-width="10" fill="none" />
              <circle cx="70" cy="70" r="60" stroke="var(--color-primary)" stroke-width="10" fill="none"
                stroke-dasharray="376.8" 
                stroke-dashoffset="${376.8 - (376.8 * Math.min(100, summary.savingsRate)) / 100}"
                stroke-linecap="round"
                transform="rotate(-90 70 70)"
                style="transition: stroke-dashoffset 0.8s ease;" />
            </svg>
            <div style="position: absolute; display: flex; flex-direction: column; align-items: center;">
              <span style="font-size: 28px; font-weight: 800; font-family: var(--font-heading); color: var(--text-primary);">
                ${summary.savingsRate.toFixed(0)}%
              </span>
              <span style="font-size: 9px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">
                Savings Rate
              </span>
            </div>
          </div>
          
          <div style="margin-top: 16px; font-size: 13px; color: var(--text-secondary);">
            ${summary.savingsRate >= 30 
              ? '🔥 <strong>Excellent!</strong> You are beating the 50/30/20 saving rule.' 
              : '💡 Try to cut down entertainment costs to hit a 20% savings target.'}
          </div>
        </div>

        <!-- Goals Progress Widget -->
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">Savings Goals</h3>
            <a href="#goals" class="btn btn-outline btn-sm nav-link-go" data-page="goals">All Goals</a>
          </div>

          <div class="dashboard-goals-summary">
            ${goals.length === 0 ? `
              <div class="empty-state" style="padding: 12px 0;">
                <p>No active goals. Set up a savings goal today!</p>
              </div>
            ` : goals.map(g => {
              const pct = (g.current / g.target) * 100;
              const emojiMap = { plane: '✈️', laptop: '💻', home: '🏠', 'piggy-bank': '🐷', car: '🚗', heart: '❤️', gift: '🎁' };
              const goalEmoji = emojiMap[g.icon] || '🐷';
              
              return `
                <div class="dashboard-goal-item">
                  <div class="goal-emoji" style="width: 32px; height: 32px; font-size: 16px;">${goalEmoji}</div>
                  <div class="dashboard-goal-info">
                    <div class="dashboard-goal-name-row">
                      <span>${g.name}</span>
                      <span>${currencySymbol}${g.current.toLocaleString()} / ${currencySymbol}${g.target.toLocaleString()}</span>
                    </div>
                    <div class="progress-bar-bg" style="height: 5px; margin-bottom: 0;">
                      <div class="progress-bar-fill" style="width: ${pct}%"></div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Gamified Streaks & Challenges Widget -->
        <div class="card" style="background: linear-gradient(135deg, var(--bg-card), var(--color-primary-light)); border-color: rgba(99,102,241,0.1)">
          <h3 class="card-title" style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">🔥</span> Gamified Savings
          </h3>
          
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px; background-color: var(--bg-card); padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color)">
            <div class="streak-icon-fire" style="width: 44px; height: 44px; font-size: 20px;">🔥</div>
            <div>
              <h4 style="font-size: 15px; margin-bottom: 2px;">${streak.count}-Day Saving Streak</h4>
              <p style="font-size: 11px; color: var(--text-secondary);">Keep logging transactions to maintain your streak!</p>
            </div>
          </div>

          <h4 style="font-size: 13px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 10px; letter-spacing: 0.05em;">Active Challenge</h4>
          ${challenges.length === 0 ? `
            <p style="font-size: 12px; color: var(--text-muted);">No active challenges.</p>
          ` : `
            <div style="background-color: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 12px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <h5 style="font-size: 13px; font-weight: 700;">${challenges[0].name}</h5>
                <p style="font-size: 11px; color: var(--text-muted);">${challenges[0].desc}</p>
              </div>
              <span class="challenge-status active" style="font-size: 9px; padding: 2px 6px;">${challenges[0].progress}</span>
            </div>
          `}
        </div>

      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Draw Cash Flow Chart
  setTimeout(() => {
    initCashFlowChart();
  }, 50);
};

// Initialize Chart.js Line Chart
const initCashFlowChart = () => {
  const canvas = document.getElementById('cashFlowChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const transactions = getTransactions();
  const summary = getFinancialSummary();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  // Group transactions by day for the current month of June 2026 (1st to 22nd)
  // Let's create an array representing dates
  const daysInMonth = 22; // June 1 to 22
  const labels = Array.from({ length: daysInMonth }, (_, i) => `Jun ${i + 1}`);
  
  // Calculate daily balances starting from June 1st
  let cumulativeBalance = 0;
  const dataPoints = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `2026-06-${d.toString().padStart(2, '0')}`;
    const dayTxs = transactions.filter(t => t.date === dateStr);
    
    let net = 0;
    dayTxs.forEach(t => {
      if (t.type === 'income') {
        net += t.amount;
      } else {
        net -= t.amount;
      }
    });

    cumulativeBalance += net;
    dataPoints.push(cumulativeBalance);
  }

  // Destroy existing chart instance
  if (cashFlowChartInstance) {
    cashFlowChartInstance.destroy();
  }

  // Grid styling based on theme
  const gridColor = isDark ? '#1f2937' : '#e2e8f0';
  const textColor = isDark ? '#9ca3af' : '#475569';

  cashFlowChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Net Cash Flow ($)',
        data: dataPoints,
        borderColor: '#4f46e5',
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(79, 70, 229, 0.2)');
          gradient.addColorStop(1, 'rgba(79, 70, 229, 0.0)');
          return gradient;
        },
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: '#4f46e5',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          titleColor: isDark ? '#f9fafb' : '#0f172a',
          bodyColor: isDark ? '#9ca3af' : '#475569',
          borderColor: gridColor,
          borderWidth: 1,
          padding: 12,
          boxPadding: 4,
          usePointStyle: true,
          callbacks: {
            label: function(context) {
              let label = context.dataset.label || '';
              if (label) {
                label = ': ';
              }
              if (context.parsed.y !== null) {
                label += formatCurrency(context.parsed.y, summary.currencySymbol);
              }
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: textColor,
            font: {
              family: 'Inter',
              size: 11
            },
            maxTicksLimit: 8
          }
        },
        y: {
          grid: {
            color: gridColor,
            borderDash: [5, 5]
          },
          ticks: {
            color: textColor,
            font: {
              family: 'Inter',
              size: 11
            },
            callback: function(value) {
              return summary.currencySymbol + value.toLocaleString();
            }
          }
        }
      }
    }
  });
};
