/* PocketGoals Core Data Model & State Management */

// State Change Dispatcher
export const dispatchStateChange = (reason) => {
  window.dispatchEvent(new CustomEvent('stateChanged', { detail: { reason } }));
};

// Initial Sample Data (Active date range: June 2026)
const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', type: 'income', amount: 5000, merchant: 'TechCorp Salary', category: 'salary', date: '2026-06-01', recurring: true, notes: 'Monthly base salary' },
  { id: 'tx-2', type: 'income', amount: 650, merchant: 'Fiverr Web Dev', category: 'freelance', date: '2026-06-15', recurring: false, notes: 'Landing page design milestone' },
  { id: 'tx-3', type: 'expense', amount: 1200, merchant: 'Greenwood Apartments', category: 'rent', date: '2026-06-01', recurring: true, notes: 'Rent payment' },
  { id: 'tx-4', type: 'expense', amount: 120, merchant: 'Spark Electric', category: 'utilities', date: '2026-06-03', recurring: true, notes: 'Electricity bill' },
  { id: 'tx-5', type: 'expense', amount: 84.50, merchant: 'Whole Foods Market', category: 'food', date: '2026-06-02', recurring: false, notes: 'Weekly grocery restock' },
  { id: 'tx-6', type: 'expense', amount: 12.80, merchant: 'Uber Trip', category: 'transport', date: '2026-06-04', recurring: false, notes: 'Ride to office' },
  { id: 'tx-7', type: 'expense', amount: 15.99, merchant: 'Netflix Premium', category: 'entertainment', date: '2026-06-05', recurring: true, notes: 'Monthly streaming plan' },
  { id: 'tx-8', type: 'expense', amount: 45.20, merchant: 'Starbucks Coffee', category: 'food', date: '2026-06-07', recurring: false, notes: 'Coffee and snacks' },
  { id: 'tx-9', type: 'expense', amount: 180, merchant: 'Nike Online Store', category: 'shopping', date: '2026-06-09', recurring: false, notes: 'Running shoes' },
  { id: 'tx-10', type: 'expense', amount: 95, merchant: 'Apothecary Health', category: 'health', date: '2026-06-10', recurring: false, notes: 'Vitamin supplements' },
  { id: 'tx-11', type: 'expense', amount: 72.30, merchant: 'Whole Foods Market', category: 'food', date: '2026-06-11', recurring: false, notes: 'Weekly groceries' },
  { id: 'tx-12', type: 'expense', amount: 55, merchant: 'Shell Gas Station', category: 'transport', date: '2026-06-12', recurring: false, notes: 'Car fuel refill' },
  { id: 'tx-13', type: 'expense', amount: 25, merchant: 'Planet Fitness', category: 'health', date: '2026-06-01', recurring: true, notes: 'Gym membership' },
  { id: 'tx-14', type: 'expense', amount: 110, merchant: 'Target Store', category: 'shopping', date: '2026-06-14', recurring: false, notes: 'Household essentials' },
  { id: 'tx-15', type: 'expense', amount: 62.50, merchant: 'Olive Garden Dinner', category: 'entertainment', date: '2026-06-16', recurring: false, notes: 'Team dinner' },
  { id: 'tx-16', type: 'expense', amount: 78.40, merchant: 'Whole Foods Market', category: 'food', date: '2026-06-18', recurring: false, notes: 'Groceries' },
  { id: 'tx-17', type: 'expense', amount: 14.50, merchant: 'Uber Trip', category: 'transport', date: '2026-06-19', recurring: false, notes: 'Ride home in rain' },
  { id: 'tx-18', type: 'expense', amount: 18.50, merchant: 'Starbucks Coffee', category: 'food', date: '2026-06-20', recurring: false, notes: 'Mocha & croissant' },
  { id: 'tx-19', type: 'expense', amount: 64.99, merchant: 'Nintendo eShop', category: 'entertainment', date: '2026-06-21', recurring: false, notes: 'Zelda game purchase' },
  { id: 'tx-20', type: 'expense', amount: 220, merchant: 'Apple Store Repair', category: 'other', date: '2026-06-22', recurring: false, notes: 'Phone battery replacement' }
];

const INITIAL_GOALS = [
  { id: 'goal-1', name: 'Japan Emergency Fund', target: 5000, current: 3750, date: '2026-12-31', icon: 'heart' },
  { id: 'goal-2', name: 'New Laptop', target: 2000, current: 1800, date: '2026-08-15', icon: 'laptop' },
  { id: 'goal-3', name: 'Vacation Fund', target: 3000, current: 900, date: '2026-09-30', icon: 'plane' },
  { id: 'goal-4', name: 'Apartment Deposit', target: 4000, current: 4000, date: '2026-06-10', icon: 'home' } // Already Completed for demonstration!
];

const INITIAL_BUDGETS = {
  food: 500,
  transport: 200,
  shopping: 400,
  rent: 1200,
  utilities: 200,
  entertainment: 300,
  health: 150,
  other: 250
};

const INITIAL_CHALLENGES = [
  { id: 'ch-1', name: '52-Week Savings Challenge', desc: 'Save $1 incrementally each week', progress: 'Week 25/52', status: 'active' },
  { id: 'ch-2', name: 'No-Spend Weekend', desc: 'Do not spend money on weekends', progress: '2/2 days completed', status: 'completed' },
  { id: 'ch-3', name: 'Coffee Swap Challenge', desc: 'Make coffee at home instead of buying', progress: '12/15 days completed', status: 'active' }
];

const INITIAL_BADGES = [
  { id: 'badge-1', name: 'First Goal Reached', icon: '🏆', desc: 'Saved 100% of your first goal', unlocked: true },
  { id: 'badge-2', name: 'Super Saver', icon: '⚡', desc: 'Achieved a savings rate over 30%', unlocked: true },
  { id: 'badge-3', name: 'Budget Boss', icon: '🎯', desc: 'Stayed within all budget categories for a month', unlocked: false },
  { id: 'badge-4', name: 'Streak Master', icon: '🔥', desc: 'Maintained a savings streak of 15+ days', unlocked: true },
  { id: 'badge-5', name: 'Frugal Guru', icon: '🧘', desc: 'Completed 3 savings challenges', unlocked: false }
];

// Core Storage API
export const storage = {
  get: (key, defaultVal) => {
    const data = localStorage.getItem(`pocketgoals_${key}`);
    return data ? JSON.parse(data) : defaultVal;
  },
  set: (key, val) => {
    localStorage.setItem(`pocketgoals_${key}`, JSON.stringify(val));
  }
};

// Initialize State
let state = {
  transactions: storage.get('transactions', INITIAL_TRANSACTIONS),
  goals: storage.get('goals', INITIAL_GOALS),
  budgets: storage.get('budgets', INITIAL_BUDGETS),
  challenges: storage.get('challenges', INITIAL_CHALLENGES),
  badges: storage.get('badges', INITIAL_BADGES),
  settings: storage.get('settings', {
    currency: '$',
    language: 'en',
    theme: 'light',
    notifications: { email: true, push: true, weekly: false }
  }),
  streak: storage.get('streak', {
    count: 18,
    lastActive: '2026-06-22'
  })
};

// Save state back to local storage
const saveState = () => {
  storage.set('transactions', state.transactions);
  storage.set('goals', state.goals);
  storage.set('budgets', state.budgets);
  storage.set('challenges', state.challenges);
  storage.set('badges', state.badges);
  storage.set('settings', state.settings);
  storage.set('streak', state.streak);
};

// Transaction Data Helpers
export const getTransactions = () => [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));

export const addTransaction = (tx) => {
  const newTx = { ...tx, id: `tx-${Date.now()}` };
  state.transactions.push(newTx);
  saveState();
  
  // Calculate if this action affects milestones, streaks, or budgets
  checkMilestones();
  dispatchStateChange('addTransaction');
  return newTx;
};

export const updateTransaction = (id, updatedTx) => {
  const idx = state.transactions.findIndex(t => t.id === id);
  if (idx !== -1) {
    state.transactions[idx] = { ...state.transactions[idx], ...updatedTx };
    saveState();
    checkMilestones();
    dispatchStateChange('updateTransaction');
    return state.transactions[idx];
  }
  return null;
};

export const deleteTransaction = (id) => {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveState();
  checkMilestones();
  dispatchStateChange('deleteTransaction');
};

// Savings Goal Helpers
export const getGoals = () => [...state.goals];

export const addGoal = (goal) => {
  const newGoal = { ...goal, id: `goal-${Date.now()}`, current: Number(goal.current) || 0 };
  state.goals.push(newGoal);
  saveState();
  dispatchStateChange('addGoal');
  return newGoal;
};

export const updateGoal = (id, updatedGoal) => {
  const idx = state.goals.findIndex(g => g.id === id);
  if (idx !== -1) {
    state.goals[idx] = { ...state.goals[idx], ...updatedGoal };
    saveState();
    dispatchStateChange('updateGoal');
    return state.goals[idx];
  }
  return null;
};

export const deleteGoal = (id) => {
  state.goals = state.goals.filter(g => g.id !== id);
  saveState();
  dispatchStateChange('deleteGoal');
};

export const addFundsToGoal = (id, amount) => {
  const goal = state.goals.find(g => g.id === id);
  if (goal) {
    const originalCurrent = goal.current;
    goal.current = Math.min(goal.target, goal.current + Number(amount));
    saveState();
    
    // Check if goal was newly achieved
    let newlyAchieved = false;
    if (goal.current >= goal.target && originalCurrent < goal.target) {
      newlyAchieved = true;
      unlockBadge('badge-1'); // Unlock first goal badge
      // Add a virtual mock transaction representing the transfer to savings
      addTransaction({
        type: 'expense',
        amount: Number(amount),
        merchant: `Transfer to: ${goal.name}`,
        category: 'other',
        date: new Date().toISOString().split('T')[0],
        recurring: false,
        notes: `Savings allocation for ${goal.name}`
      });
    } else {
      // Regular transfer transaction
      addTransaction({
        type: 'expense',
        amount: Number(amount),
        merchant: `Saved for: ${goal.name}`,
        category: 'other',
        date: new Date().toISOString().split('T')[0],
        recurring: false,
        notes: `Added funds to ${goal.name}`
      });
    }
    
    dispatchStateChange('addFundsToGoal');
    return { goal, newlyAchieved };
  }
  return { goal: null, newlyAchieved: false };
};

// Budget Helpers
export const getBudgets = () => ({ ...state.budgets });

export const updateBudget = (category, limit) => {
  state.budgets[category] = Number(limit);
  saveState();
  dispatchStateChange('updateBudget');
};

// Streak & Gamification Helpers
export const getStreak = () => state.streak;

export const incrementStreak = () => {
  state.streak.count += 1;
  state.streak.lastActive = new Date().toISOString().split('T')[0];
  saveState();
  
  if (state.streak.count >= 15) {
    unlockBadge('badge-4'); // Unlock Streak Master
  }
  dispatchStateChange('incrementStreak');
};

export const getBadges = () => [...state.badges];

export const unlockBadge = (id) => {
  const badge = state.badges.find(b => b.id === id);
  if (badge && !badge.unlocked) {
    badge.unlocked = true;
    saveState();
    dispatchStateChange('unlockBadge');
    return true;
  }
  return false;
};

export const getChallenges = () => [...state.challenges];

// Profile & Setting Helpers
export const getSettings = () => ({ ...state.settings });

export const updateSettings = (key, value) => {
  if (typeof key === 'object') {
    state.settings = { ...state.settings, ...key };
  } else {
    state.settings[key] = value;
  }
  saveState();
  dispatchStateChange('updateSettings');
};

// Financial Calculators
export const getFinancialSummary = () => {
  const txs = state.transactions;
  const currencySymbol = state.settings.currency;
  
  // Balance calculations (Income minus Expenses)
  let income = 0;
  let expenses = 0;
  
  txs.forEach(t => {
    if (t.type === 'income') {
      income += t.amount;
    } else {
      expenses += t.amount;
    }
  });

  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.max(0, ((income - expenses) / income) * 100) : 0;
  
  return {
    balance,
    income,
    expenses,
    savingsRate,
    currencySymbol
  };
};

export const getCategorySpending = () => {
  const spending = {};
  // Initialize with all expense categories
  Object.keys(state.budgets).forEach(c => {
    spending[c] = 0;
  });

  state.transactions.forEach(t => {
    if (t.type === 'expense') {
      const cat = t.category || 'other';
      spending[cat] = (spending[cat] || 0) + t.amount;
    }
  });

  return spending;
};

// Auto check for badges
const checkMilestones = () => {
  const summary = getFinancialSummary();
  if (summary.savingsRate > 30) {
    unlockBadge('badge-2'); // Unlock Super Saver
  }
  
  // Check if all budgets are complied with
  const spending = getCategorySpending();
  let isBudgetBoss = true;
  Object.keys(state.budgets).forEach(cat => {
    if (spending[cat] > state.budgets[cat]) {
      isBudgetBoss = false;
    }
  });
  if (isBudgetBoss && state.transactions.length > 5) {
    unlockBadge('badge-3'); // Unlock Budget Boss
  }
};

// Calendar Event Generator
export const getCalendarEvents = () => {
  const events = [];
  
  // Recurring items from transactions
  state.transactions.forEach(tx => {
    if (tx.recurring) {
      // Map to monthly occurrence on the calendar date (match day of the month)
      const day = Number(tx.date.split('-')[2]);
      events.push({
        day,
        type: tx.type === 'income' ? 'salary' : 'bill',
        label: `${tx.merchant} (${state.settings.currency}${tx.amount})`
      });
    }
  });

  // Goal target deadlines
  state.goals.forEach(goal => {
    const [year, month, day] = goal.date.split('-');
    // Show only goals due in current display month (e.g. 2026-06 or any)
    if (month === '06') {
      events.push({
        day: Number(day),
        type: 'milestone',
        label: `🎯 Target: ${goal.name}`
      });
    }
  });

  return events;
};

// Reset State to defaults
export const resetToDefaults = () => {
  state = {
    transactions: INITIAL_TRANSACTIONS,
    goals: INITIAL_GOALS,
    budgets: INITIAL_BUDGETS,
    challenges: INITIAL_CHALLENGES,
    badges: INITIAL_BADGES,
    settings: {
      currency: '$',
      language: 'en',
      theme: 'light',
      notifications: { email: true, push: true, weekly: false }
    },
    streak: {
      count: 18,
      lastActive: '2026-06-22'
    }
  };
  saveState();
  dispatchStateChange('reset');
};
