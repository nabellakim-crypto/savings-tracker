/* PocketGoals Savings Goals Page Renderer */

import { getGoals, addFundsToGoal, deleteGoal, getFinancialSummary } from '../data.js';
import { formatCurrency } from '../components/ui.js';
import { showToast } from '../components/ui.js';

export const renderGoals = (container) => {
  const goals = getGoals();
  const summary = getFinancialSummary();
  const currencySymbol = summary.currencySymbol;

  // Build Layout
  container.innerHTML = `
    <div class="card-title-row" style="margin-bottom: 24px;">
      <div>
        <p style="font-size: 14px; color: var(--text-muted);">Track and save for your big dreams</p>
      </div>
      <button class="btn btn-primary" id="open-create-goal-btn">
        <i data-lucide="plus"></i>
        <span>Create Goal</span>
      </button>
    </div>

    <!-- Goals Grid -->
    <div class="goals-grid" id="goals-grid-container">
      
      ${goals.map(g => {
        const pct = (g.current / g.target) * 100;
        const remaining = Math.max(0, g.target - g.current);
        const isCompleted = g.current >= g.target;
        
        // Icon dictionary
        const emojiMap = { plane: '✈️', laptop: '💻', home: '🏠', 'piggy-bank': '🐷', car: '🚗', heart: '❤️', gift: '🎁' };
        const goalEmoji = emojiMap[g.icon] || '🐷';

        // Calculate milestone indicators (25%, 50%, 75%)
        const m25 = g.current >= g.target * 0.25;
        const m50 = g.current >= g.target * 0.50;
        const m75 = g.current >= g.target * 0.75;

        // Estimated Completion Date logic:
        // Let's assume user saves an average of $200/month or base it on target date
        const targetDateObj = new Date(g.date);
        const formattedDate = targetDateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

        return `
          <div class="card goal-card" data-goal-id="${g.id}">
            
            <div class="goal-header-row">
              <div class="goal-title-box">
                <div class="goal-emoji">${goalEmoji}</div>
                <div>
                  <h4 class="goal-name-text">${g.name}</h4>
                  <span style="font-size: 11px; color: var(--text-muted);">Target: ${formattedDate}</span>
                </div>
              </div>
              
              <div class="goal-actions">
                <button class="tx-action-btn edit-goal-btn" title="Edit Goal">
                  <i data-lucide="edit-3" style="width: 14px; height: 14px;"></i>
                </button>
                <button class="tx-action-btn delete-btn delete-goal-btn" title="Delete Goal">
                  <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                </button>
              </div>
            </div>

            <div class="goal-price-details">
              <div class="goal-saved-val">
                ${currencySymbol}${g.current.toLocaleString()} 
                <span>of ${currencySymbol}${g.target.toLocaleString()}</span>
              </div>
              <div class="goal-percentage">${pct.toFixed(0)}%</div>
            </div>

            <!-- Progress Bar -->
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width: ${pct}%"></div>
            </div>

            <!-- Milestones Row -->
            <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 10px; font-weight: 700; color: var(--text-muted);">
              <span style="color: ${m25 ? 'var(--color-success)' : 'inherit'}">25% ${m25 ? '✓' : '○'}</span>
              <span style="color: ${m50 ? 'var(--color-success)' : 'inherit'}">50% ${m50 ? '✓' : '○'}</span>
              <span style="color: ${m75 ? 'var(--color-success)' : 'inherit'}">75% ${m75 ? '✓' : '○'}</span>
              <span style="color: ${isCompleted ? 'var(--color-success)' : 'inherit'}">100% ${isCompleted ? '🎉' : '○'}</span>
            </div>

            <!-- Completion Progress / Action -->
            ${isCompleted ? `
              <div style="background-color: var(--color-success-light); color: var(--color-success); border-radius: var(--radius-md); padding: 12px; text-align: center; font-weight: 700; font-size: 13px;">
                🎉 Goal Fully Achieved!
              </div>
            ` : `
              <!-- Add Funds Form -->
              <div style="border-top: 1px solid var(--border-color); padding-top: 14px; display: flex; flex-direction: column; gap: 8px;">
                <label style="font-size: 11px; font-weight: 600; color: var(--text-secondary);">Allocate Money to Goal</label>
                <div style="display: flex; gap: 8px;">
                  <div class="input-amount-wrapper" style="flex-grow: 1;">
                    <span class="currency-symbol-input" style="font-size: 14px; left: 10px;">${currencySymbol}</span>
                    <input type="number" class="goal-fund-input" placeholder="0" min="1" max="${remaining}" style="padding: 6px 10px 6px 24px; font-size: 14px; height: 36px; border-radius: var(--radius-sm);">
                  </div>
                  <button class="btn btn-primary add-funds-action-btn" style="height: 36px; padding: 0 16px; border-radius: var(--radius-sm);">
                    Add
                  </button>
                </div>
                <div style="font-size: 11px; color: var(--text-muted);">
                  Need ${currencySymbol}${remaining.toLocaleString()} more
                </div>
              </div>
            `}

            <!-- Goal Card Footer Metadata -->
            <div class="goal-card-footer">
              <div>
                <span class="goal-meta-lbl">Estimated Date</span>
                <span class="goal-meta-val">${formattedDate}</span>
              </div>
              <div style="text-align: right;">
                <span class="goal-meta-lbl">Status</span>
                <span class="goal-meta-val" style="color: ${isCompleted ? 'var(--color-success)' : 'var(--color-primary)'}">
                  ${isCompleted ? 'Achieved' : 'Active'}
                </span>
              </div>
            </div>

          </div>
        `;
      }).join('')}

      <!-- Add New Goal Card Placeholder -->
      <div class="new-goal-card-placeholder" id="placeholder-create-goal">
        <div class="new-goal-icon">
          <i data-lucide="target"></i>
        </div>
        <span class="new-goal-title">Create Savings Goal</span>
        <p style="font-size: 11px; text-align: center; margin-top: 4px;">Set a new milestone budget and save up!</p>
      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook event listeners
  setupGoalListeners(container);
};

// Event Listeners for goals CRUD
const setupGoalListeners = (container) => {
  // Open Create Goal modal
  const openBtn = container.querySelector('#open-create-goal-btn');
  const placeholderBtn = container.querySelector('#placeholder-create-goal');
  const goalModal = document.getElementById('goal-modal-overlay');

  const openModal = () => {
    // Reset Goal Form fields
    document.getElementById('goal-id').value = '';
    document.getElementById('goal-form').reset();
    document.getElementById('goal-modal-title').textContent = 'Create Savings Goal';
    goalModal.classList.add('active');
  };

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (placeholderBtn) placeholderBtn.addEventListener('click', openModal);

  // Deleting Goal
  container.querySelectorAll('.delete-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.goal-card');
      const goalId = card.getAttribute('data-goal-id');
      
      if (confirm('Are you sure you want to delete this goal? Saved progress will not affect overall transaction balance.')) {
        deleteGoal(goalId);
        showToast('Savings goal deleted successfully', 'warning');
      }
    });
  });

  // Editing Goal
  container.querySelectorAll('.edit-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.goal-card');
      const goalId = card.getAttribute('data-goal-id');
      const goals = getGoals();
      const goal = goals.find(g => g.id === goalId);
      
      if (goal) {
        document.getElementById('goal-id').value = goal.id;
        document.getElementById('goal-name').value = goal.name;
        document.getElementById('goal-target').value = goal.target;
        document.getElementById('goal-current').value = goal.current;
        document.getElementById('goal-date').value = goal.date;
        document.getElementById('goal-icon').value = goal.icon;
        document.getElementById('goal-modal-title').textContent = 'Edit Savings Goal';
        
        goalModal.classList.add('active');
      }
    });
  });

  // Adding Funds
  container.querySelectorAll('.add-funds-action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.goal-card');
      const goalId = card.getAttribute('data-goal-id');
      const input = card.querySelector('.goal-fund-input');
      const amt = Number(input.value);

      if (!amt || amt <= 0) {
        showToast('Please enter a valid savings amount', 'danger');
        return;
      }

      const { goal, newlyAchieved } = addFundsToGoal(goalId, amt);
      
      if (goal) {
        showToast(`Saved ${formatCurrency(amt)} for ${goal.name}!`);
        
        if (newlyAchieved) {
          triggerCelebration(goal);
        }
      }
    });
  });
};

// Celebration Confetti and Display Modal Trigger
const triggerCelebration = (goal) => {
  const celebrationOverlay = document.getElementById('celebration-overlay');
  const goalName = document.getElementById('celebrated-goal-name');
  const goalTotal = document.getElementById('celebrated-goal-total');

  goalName.textContent = goal.name;
  goalTotal.textContent = formatCurrency(goal.target);
  
  // Show Celebration Screen
  celebrationOverlay.classList.add('active');

  // Trigger continuous confetti blasts
  const duration = 3 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 3000 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // double blast from edges
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);
};
