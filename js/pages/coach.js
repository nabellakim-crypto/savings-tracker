/* PocketGoals AI Financial Coach Page Renderer */

import { getFinancialSummary, getCategorySpending, getBudgets, getGoals, getStreak } from '../data.js';
import { formatCurrency } from '../components/ui.js';

// Pre-seeded chat messages state
let chatHistory = [
  { sender: 'bot', text: "Hello Alex! I am your PocketGoals Financial Coach. I've analyzed your June spending patterns.", time: '10:00 AM' },
  { sender: 'bot', text: "You spent 25% more on food this month compared to May, but your net savings rate is still a healthy 32%. What would you like to analyze today?", time: '10:01 AM' }
];

export const renderCoach = (container) => {
  const summary = getFinancialSummary();
  const spending = getCategorySpending();
  const budgets = getBudgets();
  const goals = getGoals();
  const streak = getStreak();
  const currencySymbol = summary.currencySymbol;

  // Render Layout
  container.innerHTML = `
    <div class="coach-container">
      
      <!-- Left sidebar panel: Smart Alerts list -->
      <div class="coach-sidebar">
        
        <div class="card" style="border-color: rgba(99, 102, 241, 0.1); background-color: var(--bg-sidebar);">
          <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
            <i data-lucide="sparkles" style="color: var(--color-primary); width: 16px; height: 16px;"></i> Active Insights
          </h4>
          
          <div style="display: flex; flex-direction: column; gap: 12px; font-size: 12px;">
            <!-- Insight 1 -->
            <div style="background-color: var(--bg-card); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color)">
              <p style="font-weight: 600; color: var(--color-danger); margin-bottom: 4px;">Food Spike</p>
              <p style="color: var(--text-secondary);">You spent 25% more on food this month compared to your 3-month average.</p>
            </div>
            <!-- Insight 2 -->
            <div style="background-color: var(--bg-card); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color)">
              <p style="font-weight: 600; color: var(--color-primary); margin-bottom: 4px;">Goal Acceleration</p>
              <p style="color: var(--text-secondary);">Saving an extra ${currencySymbol}50 weekly will help you reach your <strong>New Laptop</strong> goal 1 month earlier.</p>
            </div>
            <!-- Insight 3 -->
            <div style="background-color: var(--bg-card); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-color)">
              <p style="font-weight: 600; color: var(--color-success); margin-bottom: 4px;">Streak Multiplier</p>
              <p style="color: var(--text-secondary);">You're on an 18-day savings streak! Logging one more savings target locks the Streak Master badge.</p>
            </div>
          </div>
        </div>

        <!-- Coach bio card -->
        <div class="card" style="font-size: 12px; text-align: center; padding: 20px;">
          <div class="chat-coach-avatar" style="margin: 0 auto 12px;">🤖</div>
          <h4 style="font-weight: 700; font-size: 14px;">About Coach Smarty</h4>
          <p style="color: var(--text-muted); margin-top: 6px;">PocketGoals AI Coach analyzes transactions, categories, and calendar milestones to recommend optimal budgets.</p>
        </div>

      </div>

      <!-- Right chat window panel -->
      <div class="coach-chat-window">
        
        <!-- Header -->
        <div class="chat-header">
          <div class="chat-coach-avatar">🤖</div>
          <div class="chat-coach-info">
            <h4>Coach Smarty</h4>
            <span class="chat-coach-status">Online & Analyzing</span>
          </div>
        </div>

        <!-- Messages Box -->
        <div class="chat-messages-box" id="coach-messages-container">
          ${chatHistory.map(m => `
            <div class="chat-msg ${m.sender}">
              <div class="chat-bubble">${m.text}</div>
              <span class="chat-msg-time">${m.time}</span>
            </div>
          `).join('')}
          
          <!-- Typing indicator (hidden by default) -->
          <div class="chat-msg bot" id="coach-typing-indicator" style="display: none;">
            <div class="chat-bubble" style="padding: 10px 14px;">
              <div class="typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Suggestions Drawer -->
        <div class="chat-suggestions">
          <button class="chat-suggest-btn" data-query="Analyze my budget">📊 Analyze my budget</button>
          <button class="chat-suggest-btn" data-query="How can I buy a laptop faster?">💻 Laptop Goal advice</button>
          <button class="chat-suggest-btn" data-query="Give me a daily saving tip">💡 Daily saving tip</button>
          <button class="chat-suggest-btn" data-query="What is my financial health score?">🏆 Health score check</button>
        </div>

        <!-- Input Bar -->
        <div class="chat-input-bar">
          <input type="text" id="coach-chat-input" placeholder="Ask anything about your savings, budgets, or milestones...">
          <button class="chat-send-btn" id="coach-chat-send">
            <i data-lucide="send" style="width: 16px; height: 16px;"></i>
          </button>
        </div>

      </div>

    </div>
  `;

  // Bootstrap Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Scroll to bottom
  scrollToBottom(container);

  // Hook Chat Listeners
  setupCoachListeners(container, summary, spending, budgets, goals, streak, currencySymbol);
};

const scrollToBottom = (container) => {
  const box = container.querySelector('#coach-messages-container');
  if (box) {
    box.scrollTop = box.scrollHeight;
  }
};

const setupCoachListeners = (container, summary, spending, budgets, goals, streak, currencySymbol) => {
  const inputEl = container.querySelector('#coach-chat-input');
  const sendBtn = container.querySelector('#coach-chat-send');
  const messagesBox = container.querySelector('#coach-messages-container');
  const typingIndicator = container.querySelector('#coach-typing-indicator');

  const addMessage = (sender, text) => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    // Add to static array so state persists if user navigates tabs
    chatHistory.push({ sender, text, time: timeStr });

    // Append visually
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${sender}`;
    msgDiv.innerHTML = `
      <div class="chat-bubble">${text}</div>
      <span class="chat-msg-time">${timeStr}</span>
    `;

    // Insert before typing indicator
    messagesBox.insertBefore(msgDiv, typingIndicator);
    scrollToBottom(container);
  };

  const handleUserQuery = (query) => {
    if (!query.trim()) return;

    // Display user text
    addMessage('user', query);
    inputEl.value = '';

    // Show Typing state
    typingIndicator.style.display = 'flex';
    scrollToBottom(container);

    // Mock response calculation based on trigger keywords
    setTimeout(() => {
      typingIndicator.style.display = 'none';
      let reply = '';
      const q = query.toLowerCase();

      if (q.includes('budget') || q.includes('analyze')) {
        let totalLimit = 0;
        let totalSpent = 0;
        Object.keys(budgets).forEach(c => {
          totalLimit += budgets[c];
          totalSpent += (spending[c] || 0);
        });
        
        reply = `I ran a budget audit for you. Your total allocated limit is **${formatCurrency(totalLimit, currencySymbol)}**, and you spent **${formatCurrency(totalSpent, currencySymbol)}** so far. You are utilizing **${((totalSpent/totalLimit)*100).toFixed(0)}%** of your allowances. Your highest spending sector is fixed rent ($1,200), followed by food/groceries (${formatCurrency(spending.food || 0, currencySymbol)}).`;
      } 
      else if (q.includes('laptop') || q.includes('goal')) {
        const laptopGoal = goals.find(g => g.name.toLowerCase().includes('laptop') || g.id === 'goal-2');
        if (laptopGoal) {
          const rem = laptopGoal.target - laptopGoal.current;
          reply = `Your **New Laptop** goal stands at **${formatCurrency(laptopGoal.current, currencySymbol)}** saved out of a **${formatCurrency(laptopGoal.target, currencySymbol)}** target (${((laptopGoal.current/laptopGoal.target)*100).toFixed(0)}% reached). Since your current net cash flow balance is **${formatCurrency(summary.balance, currencySymbol)}**, you actually have enough spare balance to allocate **${formatCurrency(rem, currencySymbol)}** and complete this goal today!`;
        } else {
          reply = `You have ${goals.length} active savings goals. To accelerate your goals, consider setting up a weekly recurring savings auto-transfer of ${currencySymbol}25. It distributes cash flow cleanly.`;
        }
      } 
      else if (q.includes('tip') || q.includes('daily')) {
        const tips = [
          `**Rule of 72:** Check high-yield savings interest rates. At 4.5% APY, your compound emergency fund savings double every 16 years.`,
          `**Subscription Audit:** You logged recurring streaming bills. Do you utilize Netflix and Spotify daily? Canceling one saves ${currencySymbol}190 annually.`,
          `**5-Minute Delay Rule:** Before purchasing non-essential items online, close the window and wait 24 hours. 80% of impulse buying intent fades.`,
          `**Plan Groceries:** Variable food costs represent your highest spend. Preparing lunch at home just 3 days a week saves up to ${currencySymbol}120 a month.`,
          `**No-Spend Weekend Challenge:** Dedicate next weekend to free activities (hiking, reading, cooking at home). Average savings are ${currencySymbol}80 per weekend!`
        ];
        reply = tips[Math.floor(Math.random() * tips.length)];
      } 
      else if (q.includes('health') || q.includes('score')) {
        reply = `Your financial wellness score is calculated based on savings rate (32%), budget conformity, and streak consistency. Your score is currently in the **Good Standing** range. Increasing your savings rate by 3% will push you into the **Excellent** tier (80+)!`;
      } 
      else {
        reply = `Thanks for asking! I'm scanning your account details. You have a current balance of **${formatCurrency(summary.balance, currencySymbol)}**, a **${streak.count}-day savings streak**, and **${goals.filter(g => g.current >= g.target).length}** completed savings targets. How else can I guide your budgeting journey?`;
      }

      addMessage('bot', reply);
    }, 1200);
  };

  // Keyboard Enter Key trigger
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleUserQuery(inputEl.value);
    }
  });

  // Button send trigger
  sendBtn.addEventListener('click', () => {
    handleUserQuery(inputEl.value);
  });

  // Suggestion buttons click triggers
  container.querySelectorAll('.chat-suggest-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      handleUserQuery(btn.getAttribute('data-query'));
    });
  });
};
