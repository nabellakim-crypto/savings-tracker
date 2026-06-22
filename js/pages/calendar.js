/* PocketGoals Financial Calendar Page Renderer */

import { getCalendarEvents, getFinancialSummary } from '../data.js';
import { formatCurrency } from '../components/ui.js';
import { showToast } from '../components/ui.js';

export const renderCalendar = (container) => {
  const summary = getFinancialSummary();
  const currencySymbol = summary.currencySymbol;
  const events = getCalendarEvents();

  // June 2026 Details
  // June 1st, 2026 is a Monday. June has 30 days.
  const daysInMonth = 30;
  const year = 2026;
  const monthName = 'June';
  const startDayOffset = 0; // Monday starts on index 0

  // Standard Week Days (Mon - Sun)
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Current day mockup for styling: Jun 22, 2026
  const mockupToday = 22;

  // Group events by day for quick retrieval
  const eventsByDay = {};
  for (let i = 1; i <= daysInMonth; i++) {
    eventsByDay[i] = events.filter(e => e.day === i);
  }

  // Count bills and salary milestones
  const upcomingBills = events.filter(e => e.type === 'bill' && e.day >= mockupToday);
  const totalBillsVal = upcomingBills.reduce((acc, curr) => {
    // extract amount
    const amtMatch = curr.label.match(/\d+(\.\d+)?/);
    return acc + (amtMatch ? parseFloat(amtMatch[0]) : 0);
  }, 0);

  container.innerHTML = `
    <!-- Top Calendar Split -->
    <div class="grid-2-3" style="margin-bottom: 24px;">
      
      <!-- Calendar View Main -->
      <div class="card calendar-card" style="padding: 24px;">
        <div class="calendar-header">
          <div class="calendar-month-year">${monthName} ${year}</div>
          <div class="calendar-nav-btns">
            <button class="btn btn-outline btn-sm prev-month-mock-btn" style="padding: 6px 12px;"><i data-lucide="chevron-left" style="width: 16px; height: 16px;"></i></button>
            <button class="btn btn-outline btn-sm next-month-mock-btn" style="padding: 6px 12px;"><i data-lucide="chevron-right" style="width: 16px; height: 16px;"></i></button>
          </div>
        </div>

        <div class="calendar-days-grid">
          <!-- Day Name Headers -->
          ${weekDays.map(d => `<div class="calendar-day-name">${d}</div>`).join('')}

          <!-- Empty offset cells -->
          ${Array(startDayOffset).fill().map(() => `<div class="calendar-cell other-month"></div>`).join('')}

          <!-- Actual June Days -->
          ${Array.from({ length: daysInMonth }, (_, index) => {
            const dayNum = index + 1;
            const isToday = dayNum === mockupToday;
            const dayEvents = eventsByDay[dayNum] || [];

            return `
              <div class="calendar-cell ${isToday ? 'today' : ''}" data-day="${dayNum}">
                <span class="calendar-cell-num">${dayNum}</span>
                <div class="calendar-events-container">
                  ${dayEvents.map(e => `
                    <div class="calendar-event ${e.type}" title="${e.label}">
                      ${e.type === 'salary' ? '💰' : (e.type === 'bill' ? '🔌' : '🎯')} ${e.label.split(' (')[0]}
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Upcoming Bills Sidebar -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        
        <!-- Summary Alert box -->
        <div class="card" style="background: linear-gradient(135deg, var(--bg-card), var(--color-danger-light)); border-color: rgba(244,63,94,0.1)">
          <h3 class="card-title" style="margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
            <i data-lucide="info" style="color: var(--color-danger);"></i> Upcoming Obligations
          </h3>
          <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
            You have <strong>${upcomingBills.length}</strong> bills scheduled for the remainder of June.
          </p>
          <div style="font-size: 24px; font-weight: 800; color: var(--color-danger);">
            ${formatCurrency(totalBillsVal, currencySymbol)}
          </div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 4px;">Total due before next pay cycle</p>
        </div>

        <!-- Schedule list items -->
        <div class="card" style="flex-grow: 1;">
          <h3 class="card-title" style="margin-bottom: 16px;">Scheduled Ledger</h3>
          
          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${events.length === 0 ? `
              <p style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px 0;">No events listed</p>
            ` : events.map(e => {
              const dateObj = new Date(`2026-06-${e.day.toString().padStart(2, '0')}`);
              const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              
              let typeLabel = 'Milestone';
              let badgeStyle = 'background-color: var(--color-primary-light); color: var(--color-primary);';
              
              if (e.type === 'bill') {
                typeLabel = 'Recurring Bill';
                badgeStyle = 'background-color: var(--color-danger-light); color: var(--color-danger);';
              } else if (e.type === 'salary') {
                typeLabel = 'Salary Date';
                badgeStyle = 'background-color: var(--color-success-light); color: var(--color-success);';
              }

              return `
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
                  <div>
                    <h4 style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${e.label}</h4>
                    <span style="font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 4px; ${badgeStyle}">${typeLabel}</span>
                  </div>
                  <div style="font-size: 12px; font-weight: 600; color: var(--text-secondary); text-align: right;">
                    ${formattedDate}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook button clicks
  setupCalendarListeners(container);
};

const setupCalendarListeners = (container) => {
  const prevBtn = container.querySelector('.prev-month-mock-btn');
  const nextBtn = container.querySelector('.next-month-mock-btn');

  const alertMock = () => {
    showToast('Mock Calendar limited to June 2026 core sandbox', 'warning');
  };

  if (prevBtn) prevBtn.addEventListener('click', alertMock);
  if (nextBtn) nextBtn.addEventListener('click', alertMock);

  // Cell clicks
  container.querySelectorAll('.calendar-cell').forEach(cell => {
    cell.addEventListener('click', (e) => {
      const day = cell.getAttribute('data-day');
      if (day) {
        showToast(`June ${day}, 2026 calendar view selected`, 'success');
      }
    });
  });
};
