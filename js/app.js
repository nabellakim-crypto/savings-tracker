/* PocketGoals Main SPA Application Coordinator */

import { 
  addTransaction, 
  updateTransaction, 
  addGoal, 
  updateGoal, 
  getSettings, 
  updateSettings, 
  getStreak,
  getFinancialSummary
} from './data.js';

import { showToast, renderSkeleton } from './components/ui.js';

// Import Page Renderers
import { renderDashboard } from './pages/dashboard.js';
import { renderGoals } from './pages/goals.js';
import { renderTransactions } from './pages/transactions.js';
import { renderAnalytics } from './pages/analytics.js';
import { renderBudget } from './pages/budget.js';
import { renderCalendar } from './pages/calendar.js';
import { renderCoach } from './pages/coach.js';
import { renderSettings } from './pages/settings.js';

// Page Registry Map
const PAGE_RENDERERS = {
  dashboard: { render: renderDashboard, title: 'Dashboard', subtitle: 'Overview of your assets and goals' },
  goals: { render: renderGoals, title: 'Savings Goals', subtitle: 'Target trackers and saving plans' },
  transactions: { render: renderTransactions, title: 'Transactions Ledger', subtitle: 'Detailed ledger of your cash flow' },
  analytics: { render: renderAnalytics, title: 'Financial Analytics', subtitle: 'Detailed spending & savings breakdown' },
  budget: { render: renderBudget, title: 'Budget Planner', subtitle: 'Category budget limits and alert meters' },
  calendar: { render: renderCalendar, title: 'Financial Calendar', subtitle: 'Upcoming bills, salary days, and milestones' },
  coach: { render: renderCoach, title: 'AI Financial Coach', subtitle: 'Simulated smart budget advisor chat' },
  settings: { render: renderSettings, title: 'Settings & Profile', subtitle: 'App customization, local backups, and resets' }
};

let currentActivePage = 'dashboard';

// DOM Elements Cache
let pagesWrapper, pageTitle, pageSubtitle;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

const initApp = () => {
  pagesWrapper = document.querySelector('.pages-wrapper');
  pageTitle = document.getElementById('current-page-title');
  pageSubtitle = document.getElementById('current-page-subtitle');

  // Load Saved Theme
  const settings = getSettings();
  setTheme(settings.theme || 'light');

  // Initialize Form Elements
  populateCategorySelects();
  
  // Set default form date to today
  const todayStr = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('tx-date');
  if (dateInput) dateInput.value = todayStr;
  const goalDateInput = document.getElementById('goal-date');
  if (goalDateInput) goalDateInput.value = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // Default +60 days

  // Route URL on boot
  handleRouting();

  // Event Listeners
  window.addEventListener('hashchange', handleRouting);
  window.addEventListener('stateChanged', handleStateChange);

  // Common UI clicks
  setupGlobalClickHandlers();

  // Modals Submit forms
  setupModalSubmitHandlers();
};

// Route controller
const handleRouting = () => {
  let page = window.location.hash.replace('#', '') || 'dashboard';
  
  if (!PAGE_RENDERERS[page]) {
    page = 'dashboard';
  }

  currentActivePage = page;
  
  // Update header text
  pageTitle.textContent = PAGE_RENDERERS[page].title;
  pageSubtitle.textContent = PAGE_RENDERERS[page].subtitle;

  // Active styles in nav bars
  updateNavSelection(page);

  // Close drawer if it was open on mobile
  closeMoreDrawer();

  // Render Page with Loading Skeleton effect
  const container = document.getElementById(`page-${page}`);
  if (container) {
    // Hide all views first
    document.querySelectorAll('.page-view').forEach(view => {
      view.classList.remove('active');
    });

    // Mark current view active
    container.classList.add('active');

    // Run custom loading skeleton
    let skeletonType = 'cards';
    if (page === 'transactions') skeletonType = 'table';
    if (page === 'analytics') skeletonType = 'chart';
    renderSkeleton(container, skeletonType, page === 'transactions' ? 6 : 3);

    // Swap loading to render after 600ms for high-fidelity native app feel!
    setTimeout(() => {
      PAGE_RENDERERS[page].render(container);
      
      // Update global header elements like streak counter and currency variables
      syncHeaderAndWidgets();
    }, 600);
  }
};

// Sync Sidebar / bottom nav active states
const updateNavSelection = (page) => {
  // Desktop items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-page') === page) {
      item.classList.add('active');
    }
  });

  // Mobile bottom items
  document.querySelectorAll('.mobile-nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-page') === page) {
      item.classList.add('active');
    }
  });
};

// Sync elements in headers & widgets that may change (e.g. streaks)
const syncHeaderAndWidgets = () => {
  const streak = getStreak();
  const summary = getFinancialSummary();
  
  // Update streak count
  document.querySelectorAll('.streak-count-val').forEach(el => {
    el.textContent = streak.count;
  });

  // Set Currency Symbol inputs
  document.querySelectorAll('.currency-symbol-input').forEach(span => {
    span.textContent = summary.currencySymbol;
  });
};

// Handle state mutations
const handleStateChange = () => {
  // Re-render current page
  const container = document.getElementById(`page-${currentActivePage}`);
  if (container && PAGE_RENDERERS[currentActivePage]) {
    PAGE_RENDERERS[currentActivePage].render(container);
  }
  syncHeaderAndWidgets();
};

// Global Nav Clicks and Theme Toggle Hookups
const setupGlobalClickHandlers = () => {
  // Links routing on standard anchors (desktop / mobile SPA links)
  document.body.addEventListener('click', (e) => {
    const link = e.target.closest('.nav-link-go, .drawer-item');
    if (link) {
      const page = link.getAttribute('data-page');
      if (page) {
        window.location.hash = `#${page}`;
      }
    }
  });

  // Notification button alert mock
  const notifBell = document.getElementById('notif-bell');
  if (notifBell) {
    notifBell.addEventListener('click', () => {
      showToast('No new unread notification logs.', 'info');
      // Hide red dot
      const dot = notifBell.querySelector('.notif-dot');
      if (dot) dot.remove();
    });
  }

  // Theme Toggler
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      setTheme(nextTheme);
      updateSettings('theme', nextTheme);
      showToast(`Switched to ${nextTheme} mode theme`, 'info');
    });
  }

  // Mobile More Drawer Slider
  const mobileMoreBtn = document.getElementById('mobile-more-btn');
  const drawerOverlay = document.getElementById('more-drawer-overlay');
  const drawer = document.getElementById('more-drawer');

  if (mobileMoreBtn) {
    mobileMoreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      drawerOverlay.classList.add('active');
      drawer.classList.add('active');
    });
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', closeMoreDrawer);
  }

  // Quick Add Transaction Trigger Modals
  document.querySelectorAll('.open-add-tx-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('tx-id').value = '';
      document.getElementById('transaction-form').reset();
      
      const expBtn = document.getElementById('tx-btn-expense');
      const incBtn = document.getElementById('tx-btn-income');
      expBtn.classList.add('active');
      incBtn.classList.remove('active');

      document.getElementById('tx-modal-title').textContent = 'Add Transaction';
      document.getElementById('tx-modal-overlay').classList.add('active');
    });
  });

  // Transaction type toggle triggers inside form modal
  const expBtn = document.getElementById('tx-btn-expense');
  const incBtn = document.getElementById('tx-btn-income');
  
  if (expBtn && incBtn) {
    expBtn.addEventListener('click', () => {
      expBtn.classList.add('active');
      incBtn.classList.remove('active');
      populateModalCategories('expense');
    });
    incBtn.addEventListener('click', () => {
      incBtn.classList.add('active');
      expBtn.classList.remove('active');
      populateModalCategories('income');
    });
  }

  // Close modals clicking Cancel or X
  document.querySelectorAll('.modal-close-btn, .btn-secondary').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.classList.remove('active');
      });
    });
  });

  // Celebration modal close
  const celebCloseBtn = document.getElementById('celebration-close-btn');
  if (celebCloseBtn) {
    celebCloseBtn.addEventListener('click', () => {
      document.getElementById('celebration-overlay').classList.remove('active');
    });
  }
};

const closeMoreDrawer = () => {
  const drawerOverlay = document.getElementById('more-drawer-overlay');
  const drawer = document.getElementById('more-drawer');
  if (drawerOverlay && drawer) {
    drawerOverlay.classList.remove('active');
    drawer.classList.remove('active');
  }
};

// Set CSS Theme variables
const setTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  const themeToggle = document.getElementById('theme-toggle');
  
  const moonIcon = themeToggle.querySelector('.theme-icon-dark');
  const sunIcon = themeToggle.querySelector('.theme-icon-light');

  if (theme === 'dark') {
    moonIcon.style.display = 'none';
    sunIcon.style.display = 'flex';
  } else {
    moonIcon.style.display = 'flex';
    sunIcon.style.display = 'none';
  }
};

// Load Transaction category options
const populateCategorySelects = () => {
  // Default to Expense categories on boot
  populateModalCategories('expense');
};

const populateModalCategories = (type) => {
  const select = document.getElementById('tx-category');
  if (!select) return;

  const expenseCategories = ['food', 'transport', 'shopping', 'rent', 'utilities', 'entertainment', 'health', 'other'];
  const incomeCategories = ['salary', 'freelance', 'other'];

  const cats = type === 'expense' ? expenseCategories : incomeCategories;

  select.innerHTML = cats.map(c => `
    <option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>
  `).join('');
};

// Modals save buttons triggers
const setupModalSubmitHandlers = () => {
  // Transaction Submit Form
  const txForm = document.getElementById('transaction-form');
  if (txForm) {
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const txId = document.getElementById('tx-id').value;
      const amount = parseFloat(document.getElementById('tx-amount').value);
      const merchant = document.getElementById('tx-merchant').value;
      const category = document.getElementById('tx-category').value;
      const date = document.getElementById('tx-date').value;
      const recurring = document.getElementById('tx-recurring').checked;
      const notes = document.getElementById('tx-notes').value;

      const type = document.getElementById('tx-btn-expense').classList.contains('active') ? 'expense' : 'income';

      if (isNaN(amount) || amount <= 0) {
        showToast('Please enter a valid positive amount', 'danger');
        return;
      }

      const txPayload = { type, amount, merchant, category, date, recurring, notes };

      if (txId) {
        updateTransaction(txId, txPayload);
        showToast('Transaction updated successfully');
      } else {
        addTransaction(txPayload);
        showToast('Transaction logged successfully');
      }

      // Close modal
      document.getElementById('tx-modal-overlay').classList.remove('active');
    });
  }

  // Goal Submit Form
  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const goalId = document.getElementById('goal-id').value;
      const name = document.getElementById('goal-name').value;
      const target = parseFloat(document.getElementById('goal-target').value);
      const current = parseFloat(document.getElementById('goal-current').value) || 0;
      const date = document.getElementById('goal-date').value;
      const icon = document.getElementById('goal-icon').value;

      if (isNaN(target) || target <= 0) {
        showToast('Goal target must be a positive number', 'danger');
        return;
      }

      const goalPayload = { name, target, current, date, icon };

      if (goalId) {
        updateGoal(goalId, goalPayload);
        showToast('Savings goal settings updated');
      } else {
        addGoal(goalPayload);
        showToast('Savings goal created successfully!');
      }

      // Close modal
      document.getElementById('goal-modal-overlay').classList.remove('active');
    });
  }
};
