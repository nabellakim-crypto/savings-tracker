/* PocketGoals Budget Planner Page Renderer */

import { getBudgets, getCategorySpending, updateBudget, getFinancialSummary } from '../data.js';
import { formatCurrency, formatPercent } from '../components/ui.js';
import { showToast } from '../components/ui.js';

export const renderBudget = (container) => {
  const budgets = getBudgets();
  const spending = getCategorySpending();
  const summary = getFinancialSummary();
  const currencySymbol = summary.currencySymbol;

  const categories = Object.keys(budgets);

  // Calculate overall budget statistics
  let totalBudgetLimit = 0;
  let totalBudgetSpent = 0;

  categories.forEach(cat => {
    totalBudgetLimit += budgets[cat];
    totalBudgetSpent += spending[cat] || 0;
  });

  const overallPct = totalBudgetLimit > 0 ? (totalBudgetSpent / totalBudgetLimit) * 100 : 0;
  const overallRemaining = Math.max(0, totalBudgetLimit - totalBudgetSpent);

  container.innerHTML = `
    <!-- Top Stats Row -->
    <div class="grid-3" style="margin-bottom: 24px;">
      
      <!-- Total Budget Limit -->
      <div class="card">
        <div style="font-size: 13px; color: var(--text-muted); font-weight: 500;">Total Allocated Budget</div>
        <div style="font-size: 28px; font-weight: 800; margin-top: 8px;">${formatCurrency(totalBudgetLimit, currencySymbol)}</div>
        <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Sum of all category limits</p>
      </div>

      <!-- Spent from Budget -->
      <div class="card">
        <div style="font-size: 13px; color: var(--text-muted); font-weight: 500;">Total Budget Spent</div>
        <div style="font-size: 28px; font-weight: 800; margin-top: 8px; color: ${totalBudgetSpent > totalBudgetLimit ? 'var(--color-danger)' : 'var(--text-primary)'}">
          ${formatCurrency(totalBudgetSpent, currencySymbol)}
        </div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">
          ${overallPct.toFixed(0)}% of limit consumed
        </div>
      </div>

      <!-- Remaining Budget -->
      <div class="card">
        <div style="font-size: 13px; color: var(--text-muted); font-weight: 500;">Total Budget Remaining</div>
        <div style="font-size: 28px; font-weight: 800; margin-top: 8px; color: var(--color-success);">
          ${formatCurrency(overallRemaining, currencySymbol)}
        </div>
        <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Funds remaining for variable spend</p>
      </div>

    </div>

    <!-- Overall Budget Bar -->
    <div class="card" style="margin-bottom: 32px; padding: 20px 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-weight: 700; font-size: 14px;">
        <span>Overall Budget Tracker</span>
        <span style="color: ${totalBudgetSpent > totalBudgetLimit ? 'var(--color-danger)' : 'var(--color-primary)'}">
          ${overallPct.toFixed(0)}% Utilized
        </span>
      </div>
      <div class="budget-bar-bg" style="height: 10px; margin-bottom: 0;">
        <div class="budget-bar-fill ${overallPct >= 100 ? 'danger' : (overallPct >= 80 ? 'warning' : '')}" style="width: ${Math.min(100, overallPct)}%"></div>
      </div>
    </div>

    <!-- Category Budgets Grid -->
    <div class="budget-grid">
      
      ${categories.map(cat => {
        const limit = budgets[cat];
        const spent = spending[cat] || 0;
        const pct = limit > 0 ? (spent / limit) * 100 : 0;
        const remaining = limit - spent;
        const isOverspent = spent > limit;
        
        let barColorClass = '';
        if (pct >= 100) {
          barColorClass = 'danger';
        } else if (pct >= 75) {
          barColorClass = 'warning';
        }

        const emojis = {
          food: '🍔', transport: '🚗', shopping: '🛍️', rent: '🏠',
          utilities: '⚡', entertainment: '🎬', health: '❤️', other: '🏷️'
        };
        const catEmoji = emojis[cat] || '🏷️';

        return `
          <div class="card budget-card" data-category="${cat}">
            
            <div class="budget-header">
              <div class="budget-title">
                <span>${catEmoji}</span>
                <span style="text-transform: capitalize;">${cat}</span>
              </div>
              <button class="tx-action-btn edit-budget-limit-btn" title="Adjust Limit" style="padding: 4px 8px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 4px; border: 1px solid var(--border-color); border-radius: var(--radius-sm);">
                <i data-lucide="sliders" style="width: 12px; height: 12px;"></i> Adjust
              </button>
            </div>

            <!-- Limit Info -->
            <div class="budget-limit-vals">
              <span class="budget-amount-spent ${isOverspent ? 'limit-exceeded' : ''}">
                ${currencySymbol}${spent.toLocaleString()}
              </span>
              <span style="color: var(--text-muted);">
                of ${currencySymbol}${limit.toLocaleString()}
              </span>
            </div>

            <!-- Custom Budget Bar -->
            <div class="budget-bar-bg">
              <div class="budget-bar-fill ${barColorClass}" style="width: ${Math.min(100, pct)}%"></div>
            </div>

            <div class="budget-meta-row">
              <span>${pct.toFixed(0)}% Used</span>
              <span>
                ${isOverspent 
                  ? `<span style="color: var(--color-danger); font-weight: 700;">Over by ${currencySymbol}${Math.abs(remaining).toLocaleString()}</span>` 
                  : `Left: ${currencySymbol}${remaining.toLocaleString()}`}
              </span>
            </div>

            <!-- Inline Edit Input Drawer (Initially hidden) -->
            <div class="inline-budget-edit-drawer" style="display: none; border-top: 1px solid var(--border-color); margin-top: 14px; padding-top: 12px;">
              <div style="display: flex; gap: 8px; align-items: center;">
                <div class="input-amount-wrapper" style="flex-grow: 1;">
                  <span class="currency-symbol-input" style="font-size: 12px; left: 8px;">${currencySymbol}</span>
                  <input type="number" class="budget-limit-input-val" value="${limit}" min="0" style="padding: 4px 8px 4px 20px; font-size: 12px; height: 30px; border-radius: 4px; width: 100%;">
                </div>
                <button class="btn btn-primary budget-limit-save-btn" style="height: 30px; padding: 0 10px; font-size: 11px; border-radius: 4px;">
                  Save
                </button>
                <button class="btn btn-secondary budget-limit-cancel-btn" style="height: 30px; padding: 0 8px; font-size: 11px; border-radius: 4px;">
                  Cancel
                </button>
              </div>
            </div>

            <!-- Overspending Warning Alert Banner -->
            ${isOverspent ? `
              <div class="budget-over-alert">
                <i data-lucide="alert-triangle" style="width: 14px; height: 14px;"></i>
                <span>Overspent in ${cat.charAt(0).toUpperCase() + cat.slice(1)}!</span>
              </div>
            ` : ''}

          </div>
        `;
      }).join('')}

    </div>

    <!-- AI Budget Planner Advice -->
    <div class="card" style="margin-top: 32px; border-color: rgba(99, 102, 241, 0.2); background: linear-gradient(135deg, var(--bg-card), var(--color-primary-light));">
      <h3 class="card-title" style="margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <i data-lucide="sparkles" style="color: var(--color-primary);"></i>
        AI Budget Optimizer Recommendations
      </h3>
      <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px;">
        Our automated coach analyzed your past transactions and compiled dynamic suggestions to stretch your dollar:
      </p>
      
      <div style="display: flex; flex-direction: column; gap: 12px; font-size: 13px;">
        <div style="display: flex; gap: 8px; align-items: center;">
          <span>🎯</span>
          <span><strong>Transport optimization:</strong> Your car gas cost went down 15% this week. Consider reducing your transport budget by $20 to allocate to your <strong>Laptop</strong> goal.</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center; border-top: 1px solid var(--border-color); padding-top: 12px;">
          <span>⚠️</span>
          <span><strong>Entertainment warnings:</strong> You spent $64.99 on entertainment recently. You only have $22.50 left in this budget with 8 days remaining in the month. Avoid non-essential tickets.</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center; border-top: 1px solid var(--border-color); padding-top: 12px;">
          <span>🔥</span>
          <span><strong>Rent Stability:</strong> Your rent matches 24% of your income. This is a very safe ratio (recommended target is below 30%). Great work securing your lease!</span>
        </div>
      </div>
    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook Adjust listeners
  setupBudgetListeners(container);
};

const setupBudgetListeners = (container) => {
  // Toggle inline drawer
  container.querySelectorAll('.edit-budget-limit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.budget-card');
      const drawer = card.querySelector('.inline-budget-edit-drawer');
      
      // Close other open drawers
      container.querySelectorAll('.inline-budget-edit-drawer').forEach(d => {
        if (d !== drawer) d.style.display = 'none';
      });

      // Toggle current
      drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    });
  });

  // Cancel action
  container.querySelectorAll('.budget-limit-cancel-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.budget-card');
      const drawer = card.querySelector('.inline-budget-edit-drawer');
      drawer.style.display = 'none';
    });
  });

  // Save new budget limit
  container.querySelectorAll('.budget-limit-save-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.budget-card');
      const cat = card.getAttribute('data-category');
      const input = card.querySelector('.budget-limit-input-val');
      const limit = Number(input.value);

      if (isNaN(limit) || limit < 0) {
        showToast('Please enter a valid positive number', 'danger');
        return;
      }

      updateBudget(cat, limit);
      showToast(`Updated budget limit for ${cat.charAt(0).toUpperCase() + cat.slice(1)} to ${formatCurrency(limit)}`);
    });
  });
};
