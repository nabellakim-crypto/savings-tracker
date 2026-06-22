/* PocketGoals Profile & Settings Page Renderer */

import { getSettings, updateSettings, resetToDefaults, getTransactions, getGoals } from '../data.js';
import { showToast } from '../components/ui.js';

export const renderSettings = (container) => {
  const settings = getSettings();

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      
      <!-- Section 1: User Profile Mock -->
      <div class="card" style="display: flex; align-items: center; gap: 20px;">
        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" alt="Avatar" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid var(--color-primary-light);">
        <div>
          <h2 style="font-size: 20px; font-weight: 800; margin-bottom: 4px;">Alex Rivera</h2>
          <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">alex.rivera@fintechstartup.com</p>
          <span style="font-size: 11px; font-weight: 700; background-color: var(--color-success-light); color: var(--color-success); padding: 4px 10px; border-radius: 12px; text-transform: uppercase;">
            Pro Saver Tier
          </span>
        </div>
      </div>

      <!-- Section 2: Localization Preferences -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">Localization & Currency</h3>
        
        <div class="settings-grid">
          
          <div class="form-group">
            <label for="settings-currency">Base Currency</label>
            <select id="settings-currency" style="background-color: var(--bg-card);">
              <option value="$" ${settings.currency === '$' ? 'selected' : ''}>USD ($) - US Dollar</option>
              <option value="€" ${settings.currency === '€' ? 'selected' : ''}>EUR (€) - Euro</option>
              <option value="£" ${settings.currency === '£' ? 'selected' : ''}>GBP (£) - British Pound</option>
              <option value="¥" ${settings.currency === '¥' ? 'selected' : ''}>JPY (¥) - Japanese Yen</option>
            </select>
          </div>

          <div class="form-group">
            <label for="settings-language">Language</label>
            <select id="settings-language" style="background-color: var(--bg-card);">
              <option value="en" ${settings.language === 'en' ? 'selected' : ''}>English (US)</option>
              <option value="es" ${settings.language === 'es' ? 'selected' : ''}>Español (ES)</option>
              <option value="ja" ${settings.language === 'ja' ? 'selected' : ''}>日本語 (JP)</option>
            </select>
          </div>

        </div>
      </div>

      <!-- Section 3: Notification Toggles -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">Notifications</h3>
        
        <div style="display: flex; flex-direction: column; gap: 16px;">
          
          <label class="checkbox-container">
            <input type="checkbox" id="notif-email" ${settings.notifications.email ? 'checked' : ''}>
            <span class="checkmark"></span>
            <div>
              <span style="font-weight: 600; display: block; font-size: 13px;">Email alerts</span>
              <span style="font-size: 11px; color: var(--text-muted);">Receive weekly email breakdowns and balance summaries</span>
            </div>
          </label>

          <label class="checkbox-container" style="border-top: 1px solid var(--border-color); padding-top: 16px;">
            <input type="checkbox" id="notif-push" ${settings.notifications.push ? 'checked' : ''}>
            <span class="checkmark"></span>
            <div>
              <span style="font-weight: 600; display: block; font-size: 13px;">Instant Push notifications</span>
              <span style="font-size: 11px; color: var(--text-muted);">Get notified on mobile when overspending or hitting milestone targets</span>
            </div>
          </label>

          <label class="checkbox-container" style="border-top: 1px solid var(--border-color); padding-top: 16px;">
            <input type="checkbox" id="notif-weekly" ${settings.notifications.weekly ? 'checked' : ''}>
            <span class="checkmark"></span>
            <div>
              <span style="font-weight: 600; display: block; font-size: 13px;">Weekly Goal digest</span>
              <span style="font-size: 11px; color: var(--text-muted);">A motivational progress check for active savings goals</span>
            </div>
          </label>

        </div>
      </div>

      <!-- Section 4: Data Export & Reset -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">Data Management & Reset</h3>
        
        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <button class="btn btn-outline" id="settings-export-json">
            <i data-lucide="download"></i> Export Data (JSON)
          </button>
          
          <button class="btn btn-outline" id="settings-export-csv">
            <i data-lucide="file-spreadsheet"></i> Export Transactions (CSV)
          </button>
          
          <button class="btn btn-primary" id="settings-reset-db" style="background-color: var(--color-danger); box-shadow: 0 4px 12px rgba(244, 63, 94, 0.2); margin-left: auto;">
            <i data-lucide="rotate-ccw"></i> Reset Sandbox Database
          </button>
        </div>
      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook change and click listeners
  setupSettingsListeners(container);
};

const setupSettingsListeners = (container) => {
  const currencySel = container.querySelector('#settings-currency');
  const languageSel = container.querySelector('#settings-language');
  const emailCh = container.querySelector('#notif-email');
  const pushCh = container.querySelector('#notif-push');
  const weeklyCh = container.querySelector('#notif-weekly');
  const exportJsonBtn = container.querySelector('#settings-export-json');
  const exportCsvBtn = container.querySelector('#settings-export-csv');
  const resetBtn = container.querySelector('#settings-reset-db');

  // Currency select handler
  if (currencySel) {
    currencySel.addEventListener('change', (e) => {
      updateSettings('currency', e.target.value);
      showToast(`Base currency changed to ${e.target.value}`, 'success');
      
      // Instantly update inputs in modal wrappers
      document.querySelectorAll('.currency-symbol-input').forEach(span => {
        span.textContent = e.target.value;
      });
    });
  }

  // Language select handler
  if (languageSel) {
    languageSel.addEventListener('change', (e) => {
      updateSettings('language', e.target.value);
      showToast(`Language set to ${e.target.value.toUpperCase()}`, 'success');
    });
  }

  // Checkbox handlers
  const saveNotifs = () => {
    updateSettings('notifications', {
      email: emailCh.checked,
      push: pushCh.checked,
      weekly: weeklyCh.checked
    });
  };

  [emailCh, pushCh, weeklyCh].forEach(ch => {
    if (ch) ch.addEventListener('change', saveNotifs);
  });

  // Export JSON
  if (exportJsonBtn) {
    exportJsonBtn.addEventListener('click', () => {
      const data = {
        transactions: getTransactions(),
        goals: getGoals(),
        settings: getSettings()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pocketgoals_backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('Account data exported successfully', 'success');
    });
  }

  // Export CSV
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      const txs = getTransactions();
      let csvContent = 'data:text/csv;charset=utf-8,ID,Type,Amount,Merchant,Category,Date,Notes\\r\\n';
      
      txs.forEach(t => {
        const row = `"${t.id}","${t.type}",${t.amount},"${t.merchant.replace(/"/g, '""')}","${t.category}","${t.date}","${(t.notes || '').replace(/"/g, '""')}"`;
        csvContent += row + '\\r\\n';
      });

      const encodedUri = encodeURI(csvContent);
      const a = document.createElement('a');
      a.href = encodedUri;
      a.download = 'pocketgoals_transactions.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      showToast('Transactions list CSV exported', 'success');
    });
  }

  // Reset database
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('CAUTION: This will wipe out all custom transactions, goals, and budgets and restore the default sandbox demo data. Proceed?')) {
        resetToDefaults();
        showToast('Database reset to baseline data', 'danger');
      }
    });
  }
};
