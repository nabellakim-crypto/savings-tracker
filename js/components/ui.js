/* PocketGoals Reusable UI Components & Helpers */

// Currency Formatter
export const formatCurrency = (amount, symbol = '$') => {
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
};

// Percentage Formatter
export const formatPercent = (val) => {
  return `${Number(val).toFixed(0)}%`;
};

// Toast Notifications System
export const showToast = (message, type = 'success') => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Decide icon based on type
  let iconName = 'check-circle';
  if (type === 'danger') iconName = 'alert-triangle';
  if (type === 'warning') iconName = 'alert-circle';

  toast.innerHTML = `
    <div class="toast-icon">
      <i data-lucide="${iconName}"></i>
    </div>
    <span class="toast-msg">${message}</span>
    <button class="toast-close"><i data-lucide="x"></i></button>
  `;

  container.appendChild(toast);
  
  // Refresh Lucide Icons inside Toast
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Dismiss listeners
  const dismiss = () => {
    toast.classList.add('hide');
    setTimeout(() => {
      toast.remove();
    }, 200);
  };

  toast.querySelector('.toast-close').addEventListener('click', dismiss);

  // Auto-dismiss after 3.5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      dismiss();
    }
  }, 3500);
};

// Render Skeleton Loading Screens
export const renderSkeleton = (container, type = 'cards', count = 3) => {
  container.innerHTML = '';
  
  let html = '';
  if (type === 'cards') {
    for (let i = 0; i < count; i++) {
      html += `
        <div class="card" style="min-height: 180px; display: flex; flex-direction: column; gap: 16px;">
          <div class="skeleton-loading" style="width: 40%; height: 20px;"></div>
          <div class="skeleton-loading" style="width: 70%; height: 32px; margin-top: 8px;"></div>
          <div class="skeleton-loading" style="width: 100%; height: 8px; margin-top: 12px; border-radius: 4px;"></div>
        </div>
      `;
    }
  } else if (type === 'table') {
    html = `
      <div class="card" style="padding: 24px;">
        <div class="skeleton-loading" style="width: 25%; height: 24px; margin-bottom: 20px;"></div>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${Array(count).fill().map(() => `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 12px; width: 60%;">
                <div class="skeleton-loading" style="width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;"></div>
                <div style="display: flex; flex-direction: column; gap: 6px; width: 80%;">
                  <div class="skeleton-loading" style="width: 50%; height: 16px;"></div>
                  <div class="skeleton-loading" style="width: 30%; height: 10px;"></div>
                </div>
              </div>
              <div class="skeleton-loading" style="width: 15%; height: 18px;"></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (type === 'chart') {
    html = `
      <div class="card" style="min-height: 320px; display: flex; flex-direction: column; justify-content: space-between; padding: 24px;">
        <div class="skeleton-loading" style="width: 30%; height: 20px;"></div>
        <div style="display: flex; align-items: flex-end; gap: 20px; height: 180px; padding: 0 10px; margin-top: 20px;">
          ${Array(8).fill().map(() => `
            <div class="skeleton-loading" style="flex-grow: 1; height: ${Math.floor(Math.random() * 80) + 10}%; border-radius: 4px 4px 0 0;"></div>
          `).join('')}
        </div>
      </div>
    `;
  }
  
  container.innerHTML = html;
};

// Render Empty State Screen
export const renderEmptyState = (container, title, description, icon = 'info') => {
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">
        <i data-lucide="${icon}"></i>
      </div>
      <h3>${title}</h3>
      <p>${description}</p>
    </div>
  `;
  
  if (window.lucide) {
    window.lucide.createIcons();
  }
};
