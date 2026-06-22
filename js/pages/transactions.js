/* PocketGoals Transactions Page Renderer */

import { getTransactions, deleteTransaction, getFinancialSummary } from '../data.js';
import { formatCurrency } from '../components/ui.js';
import { showToast } from '../components/ui.js';

// Search and Filter State
let currentSearch = '';
let currentType = 'all'; // all, income, expense
let currentCategory = 'all';
let currentSort = 'date-desc'; // date-desc, date-asc, amount-desc, amount-asc

export const renderTransactions = (container) => {
  const summary = getFinancialSummary();
  const currencySymbol = summary.currencySymbol;
  
  // Re-read and filter list
  let txs = getTransactions();

  // Search filter
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    txs = txs.filter(t => 
      t.merchant.toLowerCase().includes(q) || 
      (t.notes && t.notes.toLowerCase().includes(q)) || 
      t.category.toLowerCase().includes(q)
    );
  }

  // Type filter
  if (currentType !== 'all') {
    txs = txs.filter(t => t.type === currentType);
  }

  // Category filter
  if (currentCategory !== 'all') {
    txs = txs.filter(t => t.category === currentCategory);
  }

  // Sort logic
  if (currentSort === 'date-desc') {
    txs.sort((a, b) => b.date.localeCompare(a.date));
  } else if (currentSort === 'date-asc') {
    txs.sort((a, b) => a.date.localeCompare(b.date));
  } else if (currentSort === 'amount-desc') {
    txs.sort((a, b) => b.amount - a.amount);
  } else if (currentSort === 'amount-asc') {
    txs.sort((a, b) => a.amount - b.amount);
  }

  // Category Options List
  const categories = ['food', 'transport', 'shopping', 'rent', 'utilities', 'entertainment', 'health', 'salary', 'freelance', 'other'];

  container.innerHTML = `
    <!-- Filters Header Bar -->
    <div class="card" style="margin-bottom: 24px; padding: 20px;">
      <div class="filters-bar">
        
        <!-- Search -->
        <div class="search-input-wrapper">
          <i data-lucide="search"></i>
          <input type="text" id="tx-search-bar" placeholder="Search merchant, notes, category..." value="${currentSearch}">
        </div>

        <!-- Filter Type -->
        <select class="filter-select" id="tx-type-filter">
          <option value="all" ${currentType === 'all' ? 'selected' : ''}>All Types</option>
          <option value="income" ${currentType === 'income' ? 'selected' : ''}>Income</option>
          <option value="expense" ${currentType === 'expense' ? 'selected' : ''}>Expense</option>
        </select>

        <!-- Filter Category -->
        <select class="filter-select" id="tx-category-filter">
          <option value="all" ${currentCategory === 'all' ? 'selected' : ''}>All Categories</option>
          ${categories.map(c => `
            <option value="${c}" ${currentCategory === c ? 'selected' : ''}>${c.charAt(0).toUpperCase() + c.slice(1)}</option>
          `).join('')}
        </select>

        <!-- Sort -->
        <select class="filter-select" id="tx-sort-filter">
          <option value="date-desc" ${currentSort === 'date-desc' ? 'selected' : ''}>Newest First</option>
          <option value="date-asc" ${currentSort === 'date-asc' ? 'selected' : ''}>Oldest First</option>
          <option value="amount-desc" ${currentSort === 'amount-desc' ? 'selected' : ''}>Highest Amount</option>
          <option value="amount-asc" ${currentSort === 'amount-asc' ? 'selected' : ''}>Lowest Amount</option>
        </select>

        <!-- Add Button -->
        <button class="btn btn-primary open-add-tx-btn">
          <i data-lucide="plus"></i>
          <span>Add</span>
        </button>

      </div>
    </div>

    <!-- Table Card -->
    <div class="card" style="padding: 0; overflow: hidden;">
      
      ${txs.length === 0 ? `
        <div class="empty-state" style="padding: 60px 24px;">
          <div class="empty-state-icon">🔎</div>
          <h3>No Transactions Found</h3>
          <p>We couldn't find any results matching your filters. Try tweaking your search.</p>
        </div>
      ` : `
        <div class="tx-table-wrapper" style="margin-top: 0;">
          <table class="tx-table">
            <thead>
              <tr>
                <th style="padding-left: 24px;">Merchant / Notes</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Recurring</th>
                <th style="padding-right: 24px; text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${txs.map(t => {
                const isExpense = t.type === 'expense';
                const amountClass = isExpense ? 'expense' : 'income';
                const sign = isExpense ? '-' : '+';
                
                const emojis = {
                  food: '🍔', transport: '🚗', shopping: '🛍️', rent: '🏠',
                  utilities: '⚡', entertainment: '🎬', health: '❤️',
                  salary: '💰', freelance: '💻', other: '🏷️'
                };
                const emoji = emojis[t.category] || '🏷️';
                
                return `
                  <tr class="tx-row" data-tx-id="${t.id}">
                    <td style="padding-left: 24px;">
                      <div class="tx-entity">
                        <div class="tx-icon-circle" style="background-color: ${isExpense ? 'var(--color-danger-light)' : 'var(--color-success-light)'}">
                          ${emoji}
                        </div>
                        <div class="tx-details">
                          <span class="tx-merchant-name">${t.merchant}</span>
                          <span class="tx-notes-sub" title="${t.notes || ''}">${t.notes || 'No description'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="category-tag" style="background-color: var(--border-color); color: var(--text-secondary)">
                        ${t.category}
                      </span>
                    </td>
                    <td>
                      <span class="category-tag" style="background-color: ${isExpense ? 'var(--color-danger-light)' : 'var(--color-success-light)'}; color: ${isExpense ? 'var(--color-danger)' : 'var(--color-success)'}; text-transform: uppercase;">
                        ${t.type}
                      </span>
                    </td>
                    <td class="tx-amount-col ${amountClass}">
                      ${sign}${currencySymbol}${t.amount.toFixed(2)}
                    </td>
                    <td style="color: var(--text-secondary); font-size: 13px;">
                      ${new Date(t.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td>
                      <span style="font-size: 12px; color: var(--text-secondary);">
                        ${t.recurring ? '🔄 Monthly' : 'One-time'}
                      </span>
                    </td>
                    <td style="padding-right: 24px; text-align: right;">
                      <div class="tx-actions" style="justify-content: flex-end;">
                        <button class="tx-action-btn edit-tx-action-btn" title="Edit Transaction">
                          <i data-lucide="edit-3"></i>
                        </button>
                        <button class="tx-action-btn delete-btn delete-tx-action-btn" title="Delete Transaction">
                          <i data-lucide="trash-2"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Bind Listeners
  setupTxListListeners(container);
};

const setupTxListListeners = (container) => {
  const searchInput = container.querySelector('#tx-search-bar');
  const typeFilter = container.querySelector('#tx-type-filter');
  const categoryFilter = container.querySelector('#tx-category-filter');
  const sortFilter = container.querySelector('#tx-sort-filter');
  
  // Realtime search query keyup
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      // Re-render only the transaction data container
      renderTransactions(container);
      
      // Keep focus on search input
      const newSearch = container.querySelector('#tx-search-bar');
      if (newSearch) {
        newSearch.focus();
        newSearch.setSelectionRange(newSearch.value.length, newSearch.value.length);
      }
    });
  }

  // Filter Change triggers
  if (typeFilter) {
    typeFilter.addEventListener('change', (e) => {
      currentType = e.target.value;
      renderTransactions(container);
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', (e) => {
      currentCategory = e.target.value;
      renderTransactions(container);
    });
  }

  if (sortFilter) {
    sortFilter.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderTransactions(container);
    });
  }

  // Add Transaction Modal opens
  container.querySelectorAll('.open-add-tx-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // Form resets and titles change
      document.getElementById('tx-id').value = '';
      document.getElementById('transaction-form').reset();
      document.getElementById('tx-modal-title').textContent = 'Add Transaction';
      document.getElementById('tx-modal-overlay').classList.add('active');
    });
  });

  // Edit Transaction triggers
  container.querySelectorAll('.edit-tx-action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('.tx-row');
      const txId = row.getAttribute('data-tx-id');
      const txs = getTransactions();
      const tx = txs.find(t => t.id === txId);

      if (tx) {
        document.getElementById('tx-id').value = tx.id;
        document.getElementById('tx-amount').value = tx.amount;
        document.getElementById('tx-merchant').value = tx.merchant;
        document.getElementById('tx-category').value = tx.category;
        document.getElementById('tx-date').value = tx.date;
        document.getElementById('tx-recurring').checked = !!tx.recurring;
        document.getElementById('tx-notes').value = tx.notes || '';
        document.getElementById('tx-modal-title').textContent = 'Edit Transaction';

        // Select type active classes
        const expBtn = document.getElementById('tx-btn-expense');
        const incBtn = document.getElementById('tx-btn-income');
        if (tx.type === 'expense') {
          expBtn.classList.add('active');
          incBtn.classList.remove('active');
        } else {
          incBtn.classList.add('active');
          expBtn.classList.remove('active');
        }

        document.getElementById('tx-modal-overlay').classList.add('active');
      }
    });
  });

  // Delete Transaction triggers
  container.querySelectorAll('.delete-tx-action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('.tx-row');
      const txId = row.getAttribute('data-tx-id');
      
      if (confirm('Are you sure you want to delete this transaction? It will instantly update your balances, charts, and budget metrics.')) {
        deleteTransaction(txId);
        showToast('Transaction deleted successfully', 'warning');
      }
    });
  });
};
