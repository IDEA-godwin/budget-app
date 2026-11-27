
<script lang="ts">
  import { onMount } from 'svelte';

  type Currency = 'NGN' | 'USD' | 'EUR';
  type TransactionType = 'income' | 'expense';

  type Transaction = {
    id: number;
    title: string;
    category: string;
    amount: number;
    currency: Currency;
    type: TransactionType;
    date: string;
  };

  const navItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Transactions', icon: '↔' },
    { name: 'Budgets', icon: '◫' },
    { name: 'Savings Goals', icon: '◎' },
    { name: 'Reports', icon: '▥' }
  ];

  const budgets = [
    { name: 'Food & Dining', spent: 85000, limit: 120000, color: 'green' },
    { name: 'Transportation', spent: 35000, limit: 60000, color: 'blue' },
    { name: 'Shopping', spent: 65000, limit: 100000, color: 'purple' },
    { name: 'Entertainment', spent: 18000, limit: 40000, color: 'orange' }
  ];

  const goals = [
    { name: 'New Laptop', saved: 350000, target: 600000, icon: '💻' },
    { name: 'Emergency Fund', saved: 180000, target: 500000, icon: '🛡️' },
    { name: 'Vacation', saved: 120000, target: 300000, icon: '✈️' }
  ];

  const demoTransactions: Transaction[] = [
    { id: 1, title: 'Monthly Salary', category: 'Salary', amount: 450000, currency: 'NGN', type: 'income', date: '2026-11-25' },
    { id: 2, title: 'Grocery Shopping', category: 'Food', amount: 35000, currency: 'NGN', type: 'expense', date: '2026-11-24' },
    { id: 3, title: 'Internet Subscription', category: 'Bills', amount: 18000, currency: 'NGN', type: 'expense', date: '2026-11-23' },
    { id: 4, title: 'Freelance Project', category: 'Freelance', amount: 150, currency: 'USD', type: 'income', date: '2026-11-22' },
    { id: 5, title: 'Transport', category: 'Transport', amount: 12000, currency: 'NGN', type: 'expense', date: '2026-11-21' }
  ];

  let currentPage = $state('Dashboard');
  let selectedCurrency = $state<Currency>('NGN');
  let transactions = $state<Transaction[]>(demoTransactions);
  let rates = $state<Record<Currency, number>>({ NGN: 1500, USD: 1, EUR: 0.92 });

  let showModal = $state(false);
  let showChat = $state(false);
  let showAllTransactions = $state(false);
  let searchText = $state('');
  let toast = $state('');
  let darkMode = $state(false);
  let notificationsEnabled = $state(true);

  let profileName = $state('Vincent');
  let profileEmail = $state('vincent@example.com');

  let newTitle = $state('');
  let newCategory = $state('Other');
  let newAmount = $state('');
  let newCurrency = $state<Currency>('NGN');
  let newType = $state<TransactionType>('expense');

  let chatInput = $state('');
  let chatMessages = $state([
    { from: 'assistant', text: 'Hello! Welcome to PennyWise. How can I help you manage your money today?' }
  ]);

  let chatReplies: Record<string, string> = {
    transaction: 'To add a transaction, select the Add Transaction button on your dashboard. Enter its name, amount, category and type, then save it.',
    budget: 'Your monthly budgets help you control spending. Visit Budgets to see how much you have spent and how much remains.',
    savings: 'Savings Goals help you track financial targets such as buying a laptop or building an emergency fund.',
    currency: 'You can change your display currency using the currency selector in the top navigation or in Settings.',
    profile: 'Visit User Profile to update your name and email address.',
    help: 'You can manage transactions, budgets, savings goals and your profile from the PennyWise navigation menu.'
  };

  function convertAmount(amount: number, from: Currency, to: Currency): number {
    return (amount / rates[from]) * rates[to];
  }

  function money(amount: number): string {
    const symbols: Record<Currency, string> = {
      NGN: '₦',
      USD: '$',
      EUR: '€'
    };

    return symbols[selectedCurrency] + new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  function transactionMoney(transaction: Transaction): string {
    return money(convertAmount(transaction.amount, transaction.currency, selectedCurrency));
  }

  const totalIncome = $derived(
    transactions
      .filter((transaction) => transaction.type === 'income')
      .reduce((total, transaction) => total + convertAmount(transaction.amount, transaction.currency, selectedCurrency), 0)
  );

  const totalExpense = $derived(
    transactions
      .filter((transaction) => transaction.type === 'expense')
      .reduce((total, transaction) => total + convertAmount(transaction.amount, transaction.currency, selectedCurrency), 0)
  );

  const balance = $derived(totalIncome - totalExpense);

  const savingsRate = $derived(
    totalIncome > 0 ? Math.max(0, (balance / totalIncome) * 100) : 0
  );

  const filteredTransactions = $derived(
    transactions.filter((transaction) =>
      transaction.title.toLowerCase().includes(searchText.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchText.toLowerCase())
    )
  );

  const visibleTransactions = $derived(
    showAllTransactions ? filteredTransactions : filteredTransactions.slice(0, 5)
  );

  function notify(message: string) {
    toast = message;
    setTimeout(() => {
      toast = '';
    }, 3000);
  }

  function addTransaction() {
    const amount = Number(newAmount);

    if (!newTitle.trim() || !Number.isFinite(amount) || amount <= 0) {
      notify('Please enter a valid name and amount.');
      return;
    }

    const transaction: Transaction = {
      id: Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      amount,
      currency: newCurrency,
      type: newType,
      date: new Date().toISOString().slice(0, 10)
    };

    transactions = [transaction, ...transactions];
    saveTransactions();

    newTitle = '';
    newAmount = '';
    newCategory = 'Other';
    newType = 'expense';
    showModal = false;

    notify('Transaction added successfully.');
  }

  function deleteTransaction(id: number) {
    transactions = transactions.filter((transaction) => transaction.id !== id);
    saveTransactions();
    notify('Transaction deleted.');
  }

  function saveTransactions() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('pennywise-transactions', JSON.stringify(transactions));
    }
  }

  function changePage(page: string) {
    currentPage = page;
    showAllTransactions = page === 'Transactions';
  }

  function sendChat() {
    const message = chatInput.trim();

    if (!message) return;

    chatMessages = [...chatMessages, { from: 'user', text: message }];

    const lowerMessage = message.toLowerCase();
    let reply = chatReplies.help;

    if (lowerMessage.includes('transaction') || lowerMessage.includes('add')) {
      reply = chatReplies.transaction;
    } else if (lowerMessage.includes('budget') || lowerMessage.includes('spending')) {
      reply = chatReplies.budget;
    } else if (lowerMessage.includes('saving') || lowerMessage.includes('goal')) {
      reply = chatReplies.savings;
    } else if (lowerMessage.includes('currency') || lowerMessage.includes('dollar') || lowerMessage.includes('euro')) {
      reply = chatReplies.currency;
    } else if (lowerMessage.includes('profile') || lowerMessage.includes('name') || lowerMessage.includes('email')) {
      reply = chatReplies.profile;
    }

    chatMessages = [...chatMessages, { from: 'assistant', text: reply }];
    chatInput = '';
  }

  onMount(() => {
    const savedTransactions = localStorage.getItem('pennywise-transactions');

    if (savedTransactions) {
      try {
        transactions = JSON.parse(savedTransactions) as Transaction[];
      } catch {
        transactions = demoTransactions;
      }
    }

    const savedCurrency = localStorage.getItem('pennywise-currency');

    if (savedCurrency === 'NGN' || savedCurrency === 'USD' || savedCurrency === 'EUR') {
      selectedCurrency = savedCurrency;
    }

    const savedName = localStorage.getItem('pennywise-name');
    const savedEmail = localStorage.getItem('pennywise-email');

    if (savedName) profileName = savedName;
    if (savedEmail) profileEmail = savedEmail;

    const savedTheme = localStorage.getItem('pennywise-dark');

    if (savedTheme === 'true') darkMode = true;

    fetch('https://open.er-api.com/v6/latest/USD')
      .then((response) => response.json())
      .then((data) => {
        if (data.result === 'success' && data.rates) {
          rates = {
            USD: 1,
            NGN: data.rates.NGN ?? rates.NGN,
            EUR: data.rates.EUR ?? rates.EUR
          };
        }
      })
      .catch(() => {
        // Use the built-in fallback rates when offline.
      });
  });

  function saveProfile() {
    localStorage.setItem('pennywise-name', profileName);
    localStorage.setItem('pennywise-email', profileEmail);
    notify('Profile updated successfully.');
  }

  function saveCurrency(currency: Currency) {
    selectedCurrency = currency;
    localStorage.setItem('pennywise-currency', currency);
  }

  function toggleTheme() {
    darkMode = !darkMode;
    localStorage.setItem('pennywise-dark', String(darkMode));
  }
</script>

<svelte:head>
  <title>PennyWise Nigeria | Personal Finance Dashboard</title>
  <meta name="description" content="Manage your money, transactions, budgets and savings with PennyWise." />
</svelte:head>

<div class:dark={darkMode} class="app-shell">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-icon">₦</div>
      <div>
        <h2>PennyWise</h2>
        <span>PERSONAL FINANCE</span>
      </div>
    </div>

    <div class="menu-label">MAIN MENU</div>

    <nav class="navigation">
      {#each navItems as item}
        <button
          class:active={currentPage === item.name}
          class="nav-item"
          onclick={() => changePage(item.name)}
        >
          <span class="nav-icon">{item.icon}</span>
          {item.name}
        </button>
      {/each}
    </nav>

    <div class="menu-label account-label">ACCOUNT</div>

    <nav class="navigation">
      <button
        class:active={currentPage === 'User Profile'}
        class="nav-item"
        onclick={() => changePage('User Profile')}
      >
        <span class="nav-icon">♙</span>
        User Profile
      </button>

      <button
        class:active={currentPage === 'Settings'}
        class="nav-item"
        onclick={() => changePage('Settings')}
      >
        <span class="nav-icon">⚙</span>
        Settings
      </button>

      <button
        class:active={showChat}
        class="nav-item"
        onclick={() => showChat = true}
      >
        <span class="nav-icon">☏</span>
        Help & Support
      </button>
    </nav>

    <div class="sidebar-bottom">
      <div class="sidebar-tip">
        <div class="tip-icon">✦</div>
        <strong>Smart money habits</strong>
        <p>Small steps today can create a better financial future.</p>
      </div>

      <button class="profile-card" onclick={() => changePage('User Profile')}>
        <div class="avatar">{profileName.charAt(0).toUpperCase() || 'V'}</div>
        <div class="profile-details">
          <strong>{profileName}</strong>
          <span>Personal account</span>
        </div>
        <span class="profile-arrow">›</span>
      </button>
    </div>
  </aside>

  <main class="main-content">
    <header class="topbar">
      <div>
        <div class="breadcrumb">Pages / <strong>{currentPage}</strong></div>
        <h1>{currentPage === 'Dashboard' ? 'Financial Overview' : currentPage}</h1>
      </div>

      <div class="top-actions">
        <div class="currency-control">
          <span>Currency</span>
          <select
            value={selectedCurrency}
            onchange={(event) => saveCurrency(event.currentTarget.value as Currency)}
            aria-label="Choose display currency"
          >
            <option value="NGN">₦ NGN</option>
            <option value="USD">$ USD</option>
            <option value="EUR">€ EUR</option>
          </select>
        </div>

        <button class="icon-button" aria-label="Notifications" onclick={() => notify('You are all caught up.')}>♧</button>
        <button class="top-avatar" aria-label="Open user profile" onclick={() => changePage('User Profile')}>
          {profileName.charAt(0).toUpperCase() || 'V'}
        </button>
      </div>
    </header>

    {#if currentPage === 'Dashboard'}
      <section class="welcome-row">
        <div>
          <h2>Welcome back, {profileName} 👋</h2>
          <p>Here's what's happening with your money today.</p>
        </div>
        <button class="primary-button" onclick={() => showModal = true}>＋ Add transaction</button>
      </section>

      <div class="rate-note">
        <span class="live-dot"></span>
        Exchange rates are updated when an internet connection is available.
      </div>

      <section class="summary-grid">
        <article class="summary-card balance-card">
          <div class="card-top"><span>Total balance</span><span class="card-icon">◈</span></div>
          <h2>{money(balance)}</h2>
          <div class="card-foot"><span class="positive">● Your current balance</span><span>All time</span></div>
        </article>

        <article class="summary-card">
          <div class="card-top"><span>Total income</span><span class="card-icon income-icon">↙</span></div>
          <h2>{money(totalIncome)}</h2>
          <div class="card-foot"><span class="positive">↑ Money received</span><span>All time</span></div>
        </article>

        <article class="summary-card">
          <div class="card-top"><span>Total expenses</span><span class="card-icon expense-icon">↗</span></div>
          <h2>{money(totalExpense)}</h2>
          <div class="card-foot"><span class="negative">↓ Money spent</span><span>All time</span></div>
        </article>

        <article class="summary-card">
          <div class="card-top"><span>Savings rate</span><span class="card-icon savings-icon">◎</span></div>
          <h2>{savingsRate.toFixed(1)}%</h2>
          <div class="card-foot"><span class="positive">Based on current balance</span><span>All time</span></div>
        </article>
      </section>

      <section class="content-grid">
        <article class="panel chart-panel">
          <div class="panel-heading">
            <div><h3>Income vs Expenses</h3><p>Your financial activity overview</p></div>
            <span class="panel-badge">Overview</span>
          </div>

          <div class="chart-area">
            <div class="chart-bars">
              <div class="bar-column">
                <div class="bar income-bar" style={`height: ${totalIncome + totalExpense > 0 ? Math.max(12, totalIncome / (totalIncome + totalExpense) * 100) : 12}%`}></div>
                <span>Income</span>
              </div>
              <div class="bar-column">
                <div class="bar expense-bar" style={`height: ${totalIncome + totalExpense > 0 ? Math.max(12, totalExpense / (totalIncome + totalExpense) * 100) : 12}%`}></div>
                <span>Expenses</span>
              </div>
            </div>
          </div>

          <div class="chart-legend">
            <span><i class="legend-income"></i> Income</span>
            <span><i class="legend-expense"></i> Expenses</span>
          </div>
        </article>

        <article class="panel savings-panel">
          <div class="panel-heading">
            <div><h3>Savings Goals</h3><p>Track your financial dreams</p></div>
            <button class="text-button" onclick={() => changePage('Savings Goals')}>View all →</button>
          </div>

          {#each goals.slice(0, 2) as goal}
            <div class="goal-item">
              <div class="goal-top">
                <span class="goal-emoji">{goal.icon}</span>
                <div class="goal-info"><strong>{goal.name}</strong><small>{money(convertAmount(goal.saved, 'NGN', selectedCurrency))} saved</small></div>
                <strong>{Math.round(goal.saved / goal.target * 100)}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill green-fill" style={`width: ${goal.saved / goal.target * 100}%`}></div></div>
            </div>
          {/each}
        </article>
      </section>

      <section class="panel budget-panel">
        <div class="panel-heading">
          <div><h3>Monthly Budgets</h3><p>Keep track of your spending limits</p></div>
          <button class="text-button" onclick={() => changePage('Budgets')}>View budgets →</button>
        </div>

        <div class="budget-grid">
          {#each budgets as budget}
            <div class="budget-item">
              <div class="budget-heading"><strong>{budget.name}</strong><span>{Math.round(budget.spent / budget.limit * 100)}%</span></div>
              <div class="progress-track"><div class={`progress-fill ${budget.color}-fill`} style={`width: ${Math.min(100, budget.spent / budget.limit * 100)}%`}></div></div>
              <div class="budget-amount"><strong>{money(convertAmount(budget.spent, 'NGN', selectedCurrency))}</strong><span>of {money(convertAmount(budget.limit, 'NGN', selectedCurrency))}</span></div>
            </div>
          {/each}
        </div>
      </section>

      <section class="panel transactions-panel">
        <div class="panel-heading">
          <div><h3>Recent Transactions</h3><p>Your latest financial activities</p></div>
          <button class="text-button" onclick={() => changePage('Transactions')}>View all →</button>
        </div>
        {@render transactionTable()}
      </section>

    {:else if currentPage === 'Transactions'}
      <section class="welcome-row">
        <div><h2>Manage your transactions</h2><p>View, search, add and delete your financial activities.</p></div>
        <button class="primary-button" onclick={() => showModal = true}>＋ Add transaction</button>
      </section>

      <section class="panel transactions-panel">
        <div class="panel-heading">
          <div><h3>All Transactions</h3><p>Your income and expenses</p></div>
          <input class="search-input" bind:value={searchText} placeholder="Search transactions..." aria-label="Search transactions" />
        </div>
        {@render transactionTable()}
      </section>

    {:else if currentPage === 'Budgets'}
      <section class="welcome-row"><div><h2>Your monthly budgets</h2><p>Monitor spending and stay within your limits.</p></div></section>
      <section class="budget-grid full-budget-grid">
        {#each budgets as budget}
          <article class="panel budget-item">
            <div class="budget-heading"><strong>{budget.name}</strong><span>{Math.round(budget.spent / budget.limit * 100)}% used</span></div>
            <div class="progress-track"><div class={`progress-fill ${budget.color}-fill`} style={`width: ${Math.min(100, budget.spent / budget.limit * 100)}%`}></div></div>
            <div class="budget-amount"><strong>{money(convertAmount(budget.spent, 'NGN', selectedCurrency))}</strong><span>of {money(convertAmount(budget.limit, 'NGN', selectedCurrency))}</span></div>
            <p class="muted">{money(convertAmount(budget.limit - budget.spent, 'NGN', selectedCurrency))} remaining</p>
          </article>
        {/each}
      </section>

    {:else if currentPage === 'Savings Goals'}
      <section class="welcome-row"><div><h2>Your savings goals</h2><p>Every little step brings you closer to your goals.</p></div></section>
      <section class="goal-grid">
        {#each goals as goal}
          <article class="panel goal-card">
            <div class="goal-large-icon">{goal.icon}</div>
            <h3>{goal.name}</h3>
            <h2>{money(convertAmount(goal.saved, 'NGN', selectedCurrency))}</h2>
            <p>Target: {money(convertAmount(goal.target, 'NGN', selectedCurrency))}</p>
            <div class="progress-track"><div class="progress-fill green-fill" style={`width: ${goal.saved / goal.target * 100}%`}></div></div>
            <strong>{Math.round(goal.saved / goal.target * 100)}% completed</strong>
          </article>
        {/each}
      </section>

    {:else if currentPage === 'Reports'}
      <section class="welcome-row"><div><h2>Financial Reports</h2><p>A summary of your recorded financial activity.</p></div></section>
      <section class="summary-grid">
        <article class="summary-card"><span>Total income</span><h2>{money(totalIncome)}</h2></article>
        <article class="summary-card"><span>Total expenses</span><h2>{money(totalExpense)}</h2></article>
        <article class="summary-card"><span>Net balance</span><h2>{money(balance)}</h2></article>
        <article class="summary-card"><span>Savings rate</span><h2>{savingsRate.toFixed(1)}%</h2></article>
      </section>
      <section class="panel"><h3>Financial summary</h3><p class="muted">This report is based on the transactions currently saved in PennyWise.</p><div class="report-row"><span>Income</span><strong class="positive">{money(totalIncome)}</strong></div><div class="report-row"><span>Expenses</span><strong class="negative">{money(totalExpense)}</strong></div><div class="report-row"><span>Balance</span><strong>{money(balance)}</strong></div></section>

    {:else if currentPage === 'User Profile'}
      <section class="welcome-row"><div><h2>Your account</h2><p>View and update your personal information.</p></div></section>
      <section class="panel profile-panel">
        <div class="large-avatar">{profileName.charAt(0).toUpperCase() || 'V'}</div>
        <h2>{profileName}</h2>
        <p class="muted">PennyWise personal account</p>
        <div class="profile-form">
          <label>Full name<input bind:value={profileName} placeholder="Your full name" /></label>
          <label>Email address<input type="email" bind:value={profileEmail} placeholder="Your email address" /></label>
          <button class="primary-button" onclick={saveProfile}>Save profile</button>
        </div>
      </section>

    {:else if currentPage === 'Settings'}
      <section class="welcome-row"><div><h2>Settings</h2><p>Personalise your PennyWise experience.</p></div></section>
      <section class="panel settings-panel">
        <h3>Currency preference</h3>
        <p class="muted">Choose the currency used to display your finances.</p>
        <select class="settings-select" value={selectedCurrency} onchange={(event) => saveCurrency(event.currentTarget.value as Currency)}>
          <option value="NGN">Nigerian Naira (NGN ₦)</option>
          <option value="USD">US Dollar (USD $)</option>
          <option value="EUR">Euro (EUR €)</option>
        </select>
        <div class="settings-divider"></div>
        <h3>Appearance</h3>
        <div class="setting-row"><div><strong>Dark mode</strong><p class="muted">Use a darker dashboard appearance.</p></div><button class:toggle-on={darkMode} class="toggle-button" onclick={toggleTheme}>{darkMode ? 'On' : 'Off'}</button></div>
        <div class="settings-divider"></div>
        <h3>Notifications</h3>
        <div class="setting-row"><div><strong>Dashboard notifications</strong><p class="muted">Show notifications inside PennyWise.</p></div><button class:toggle-on={notificationsEnabled} class="toggle-button" onclick={() => notificationsEnabled = !notificationsEnabled}>{notificationsEnabled ? 'On' : 'Off'}</button></div>
        <div class="settings-divider"></div>
        <h3>Account</h3>
        <button class="secondary-button" onclick={() => changePage('User Profile')}>Manage user profile →</button>
      </section>
    {/if}

    <footer class="footer">
      <span>© 2026 PennyWise Nigeria</span>
      <span>Take control of your money.</span>
    </footer>
  </main>
</div>

{#snippet transactionTable()}
  <div class="table-wrap">
    <table>
      <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th>ACTION</th></tr></thead>
      <tbody>
        {#each visibleTransactions as transaction}
          <tr>
            <td><div class="transaction-name"><span class:income-symbol={transaction.type === 'income'} class:expense-symbol={transaction.type === 'expense'} class="transaction-symbol">{transaction.type === 'income' ? '↙' : '↗'}</span><strong>{transaction.title}</strong></div></td>
            <td>{transaction.category}</td>
            <td>{transaction.date}</td>
            <td class:positive={transaction.type === 'income'} class:negative={transaction.type === 'expense'}>{transaction.type === 'income' ? '+' : '−'}{transactionMoney(transaction)}</td>
            <td><button class="delete-button" aria-label={`Delete ${transaction.title}`} onclick={() => deleteTransaction(transaction.id)}>×</button></td>
          </tr>
        {:else}
          <tr><td colspan="5" class="empty-state">No transactions found.</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
{/snippet}

{#if showModal}
  <div class="modal-backdrop">
    <section class="modal" aria-label="Add transaction">
      <div class="modal-heading"><div><h2>Add transaction</h2><p>Record money coming in or going out.</p></div><button class="close-button" onclick={() => showModal = false} aria-label="Close">×</button></div>
      <form onsubmit={(event) => { event.preventDefault(); addTransaction(); }}>
        <label>Transaction name<input bind:value={newTitle} placeholder="e.g. Monthly salary" required /></label>
        <div class="form-row">
          <label>Type<select bind:value={newType}><option value="income">Income</option><option value="expense">Expense</option></select></label>
          <label>Category<select bind:value={newCategory}><option>Other</option><option>Salary</option><option>Food</option><option>Transport</option><option>Bills</option><option>Shopping</option><option>Freelance</option><option>Entertainment</option></select></label>
        </div>
        <div class="form-row">
          <label>Amount<input type="number" min="0.01" step="0.01" bind:value={newAmount} placeholder="Enter amount" required /></label>
          <label>Currency<select bind:value={newCurrency}><option value="NGN">NGN ₦</option><option value="USD">USD $</option><option value="EUR">EUR €</option></select></label>
        </div>
        <button type="submit" class="primary-button full-button">Save transaction</button>
      </form>
    </section>
  </div>
{/if}

<button class="chat-launcher" aria-label="Open PennyWise assistant" onclick={() => showChat = !showChat}>✦</button>

{#if showChat}
  <section class="chat-window" aria-label="PennyWise assistance chat">
    <div class="chat-header">
      <div class="chat-avatar">₦</div>
      <div><strong>PennyWise Assistant</strong><span><i></i> Help & Support</span></div>
      <button class="close-button chat-close" onclick={() => showChat = false} aria-label="Close chat">×</button>
    </div>
    <div class="chat-body">
      {#each chatMessages as message}
        <div class:message-user={message.from === 'user'} class:message-assistant={message.from === 'assistant'} class="chat-message">{message.text}</div>
      {/each}
      <div class="quick-questions">
        <button onclick={() => { chatInput = 'How do I add a transaction?'; sendChat(); }}>Add a transaction</button>
        <button onclick={() => { chatInput = 'How do budgets work?'; sendChat(); }}>Manage my budget</button>
        <button onclick={() => { chatInput = 'How do I track savings?'; sendChat(); }}>Track savings</button>
      </div>
    </div>
    <form class="chat-input-row" onsubmit={(event) => { event.preventDefault(); sendChat(); }}>
      <input bind:value={chatInput} placeholder="Ask PennyWise for help..." aria-label="Chat message" />
      <button type="submit" aria-label="Send message">➤</button>
    </form>
  </section>
{/if}

{#if toast}
  <div class="toast-message">{toast}</div>
{/if}

<style>
  :global(*) { box-sizing: border-box; }
  :global(body) { margin: 0; font-family: Inter, Arial, sans-serif; background: #f5f7fb; color: #202b3c; }
  :global(button), :global(input), :global(select) { font: inherit; }
  button { cursor: pointer; }
  .app-shell { --surface: #fff; --background: #f5f7fb; --text: #202b3c; --muted: #8993a4; --border: #edf0f5; display: flex; min-height: 100vh; background: var(--background); color: var(--text); }
  .app-shell.dark { --surface: #202a3b; --background: #131c2a; --text: #f1f5f9; --muted: #a5afc0; --border: #344052; }
  .sidebar { width: 250px; flex-shrink: 0; min-height: 100vh; padding: 27px 18px 18px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 12px; padding: 0 8px 38px; }
  .brand-icon { width: 43px; height: 43px; display: grid; place-items: center; border-radius: 13px; color: white; background: #087d58; font-size: 25px; font-weight: 800; }
  .brand h2 { margin: 0; font-size: 20px; letter-spacing: -.7px; }
  .brand span { display: block; margin-top: 4px; font-size: 9px; color: var(--muted); letter-spacing: 1.2px; }
  .menu-label { padding: 0 12px 12px; color: var(--muted); font-size: 10px; font-weight: 800; letter-spacing: 1.1px; }
  .navigation { display: grid; gap: 5px; margin-bottom: 28px; }
  .nav-item { width: 100%; display: flex; align-items: center; gap: 13px; border: 0; border-radius: 9px; padding: 12px; background: transparent; color: var(--muted); text-align: left; font-size: 13px; font-weight: 600; }
  .nav-item:hover, .nav-item.active { color: #087d58; background: #eaf6f0; }
  .dark .nav-item:hover, .dark .nav-item.active { background: #254637; color: #a5e6c7; }
  .nav-icon { width: 20px; font-size: 18px; text-align: center; }
  .account-label { margin-top: 2px; }
  .sidebar-bottom { margin-top: auto; }
  .sidebar-tip { background: #eef7f2; border-radius: 12px; padding: 15px; margin: 12px 0 18px; color: #245c45; }
  .dark .sidebar-tip { background: #254637; color: #d2f5e3; }
  .tip-icon { font-size: 20px; margin-bottom: 8px; }
  .sidebar-tip strong { font-size: 12px; }
  .sidebar-tip p { font-size: 11px; line-height: 1.6; margin: 6px 0 0; }
  .profile-card { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 6px 2px; border: 0; border-top: 1px solid var(--border); background: transparent; color: var(--text); text-align: left; }
  .avatar, .top-avatar, .large-avatar { display: grid; place-items: center; border-radius: 50%; background: #d9eee4; color: #087d58; font-weight: 800; }
  .avatar { width: 37px; height: 37px; }
  .profile-details { display: grid; gap: 4px; flex: 1; }
  .profile-details strong { font-size: 12px; }
  .profile-details span { font-size: 10px; color: var(--muted); }
  .profile-arrow { font-size: 22px; color: var(--muted); }
  .main-content { width: calc(100% - 250px); min-width: 0; max-width: 1600px; padding: 28px 35px; margin: 0 auto; }
  .topbar { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 30px; }
  .breadcrumb { font-size: 11px; color: var(--muted); margin-bottom: 8px; }
  .breadcrumb strong { color: #087d58; }
  h1 { font-size: 25px; margin: 0; letter-spacing: -.7px; }
  .top-actions { display: flex; align-items: center; gap: 14px; }
  .currency-control { display: flex; align-items: center; gap: 9px; font-size: 11px; color: var(--muted); }
  select, input { background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 10px; outline: none; }
  select:focus, input:focus { border-color: #087d58; }
  .currency-control select { font-weight: 700; font-size: 12px; }
  .icon-button, .top-avatar { width: 37px; height: 37px; border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 10px; }
  .top-avatar { border: 0; font-size: 14px; }
  .welcome-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-bottom: 20px; }
  .welcome-row h2 { margin: 0 0 6px; font-size: 17px; }
  .welcome-row p { margin: 0; color: var(--muted); font-size: 12px; }
  .primary-button { border: 0; border-radius: 8px; padding: 12px 16px; color: white; background: #087d58; font-size: 12px; font-weight: 700; }
  .primary-button:hover { background: #066746; }
  .rate-note { margin-bottom: 17px; padding: 10px 13px; border-radius: 8px; background: var(--surface); color: var(--muted); font-size: 10px; }
  .live-dot { display: inline-block; width: 7px; height: 7px; background: #19a66d; border-radius: 50%; margin-right: 6px; }
  .summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 15px; margin-bottom: 20px; }
  .summary-card, .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 19px; }
  .summary-card h2 { margin: 16px 0; font-size: 23px; letter-spacing: -.8px; overflow-wrap: anywhere; }
  .card-top, .card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--muted); }
  .card-icon { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 9px; background: #eaf6f0; color: #087d58; font-size: 18px; }
  .income-icon { background: #eaf6f0; color: #087d58; }
  .expense-icon { background: #fff0ed; color: #e16c58; }
  .savings-icon { background: #f0edff; color: #7966d8; }
  .card-foot { font-size: 10px; }
  .positive { color: #0c9b67 !important; }
  .negative { color: #dc6b5c !important; }
  .content-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; margin-bottom: 18px; }
  .panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
  .panel-heading h3, .panel h3 { margin: 0 0 5px; font-size: 14px; }
  .panel-heading p { margin: 0; color: var(--muted); font-size: 10px; }
  .panel-badge { background: #eef7f2; color: #087d58; border-radius: 6px; padding: 7px 9px; font-size: 10px; }
  .chart-area { height: 155px; border-bottom: 1px solid var(--border); display: flex; justify-content: center; align-items: end; background: repeating-linear-gradient(to bottom, transparent 0, transparent 37px, var(--border) 38px); }
  .chart-bars { height: 100%; display: flex; align-items: end; gap: 65px; }
  .bar-column { height: 100%; display: flex; flex-direction: column; justify-content: end; align-items: center; gap: 8px; color: var(--muted); font-size: 10px; }
  .bar { width: 48px; min-height: 10px; border-radius: 7px 7px 0 0; }
  .income-bar { background: #13a776; }
  .expense-bar { background: #f09a7c; }
  .chart-legend { display: flex; justify-content: center; gap: 22px; margin-top: 16px; font-size: 10px; color: var(--muted); }
  .chart-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 3px; margin-right: 5px; }
  .legend-income { background: #13a776; }
  .legend-expense { background: #f09a7c; }
  .text-button { border: 0; background: transparent; color: #087d58; font-size: 10px; font-weight: 700; }
  .goal-item { margin: 17px 0; }
  .goal-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 11px; }
  .goal-emoji { width: 35px; height: 35px; display: grid; place-items: center; border-radius: 9px; background: var(--background); font-size: 18px; }
  .goal-info { display: grid; gap: 4px; flex: 1; }
  .goal-info small { color: var(--muted); font-size: 10px; }
  .progress-track { height: 7px; background: var(--background); border-radius: 10px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 10px; }
  .green-fill { background: #16a574; }
  .blue-fill { background: #568edc; }
  .purple-fill { background: #9274df; }
  .orange-fill { background: #eea15e; }
  .budget-panel { margin-bottom: 18px; }
  .budget-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
  .budget-item { min-width: 0; }
  .budget-heading, .budget-amount { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; margin-bottom: 11px; }
  .budget-heading span, .budget-amount span { color: var(--muted); }
  .budget-amount { margin: 10px 0 0; }
  .transactions-panel { margin-bottom: 20px; }
  .table-wrap { width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; white-space: nowrap; }
  th { padding: 12px 10px; color: var(--muted); font-size: 9px; letter-spacing: .5px; border-bottom: 1px solid var(--border); }
  td { padding: 14px 10px; font-size: 11px; border-bottom: 1px solid var(--border); }
  tr:last-child td { border-bottom: 0; }
  .transaction-name { display: flex; align-items: center; gap: 9px; }
  .transaction-symbol { width: 29px; height: 29px; display: grid; place-items: center; border-radius: 8px; }
  .income-symbol { background: #eaf6f0; color: #087d58; }
  .expense-symbol { background: #fff0ed; color: #dc6b5c; }
  .delete-button, .close-button { border: 0; background: transparent; color: var(--muted); font-size: 21px; }
  .delete-button:hover, .close-button:hover { color: #dc6b5c; }
  .empty-state { text-align: center; color: var(--muted); padding: 25px; }
  .search-input { width: 220px; max-width: 45%; font-size: 11px; }
  .full-budget-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .full-budget-grid .budget-item { padding: 22px; }
  .muted { color: var(--muted); font-size: 11px; }
  .goal-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .goal-card { text-align: center; }
  .goal-large-icon { font-size: 32px; margin-bottom: 13px; }
  .goal-card h3 { margin: 0 0 13px; }
  .goal-card h2 { font-size: 23px; }
  .goal-card p { color: var(--muted); font-size: 11px; margin-bottom: 18px; }
  .goal-card strong { display: block; margin-top: 12px; font-size: 11px; }
  .profile-panel { max-width: 650px; text-align: center; padding: 30px; }
  .large-avatar { width: 80px; height: 80px; margin: 0 auto 15px; font-size: 30px; }
  .profile-panel h2 { margin: 0; }
  .profile-form { max-width: 420px; margin: 28px auto 0; display: grid; gap: 17px; text-align: left; }
  label { display: grid; gap: 8px; color: var(--text); font-size: 11px; font-weight: 700; }
  label input, label select { width: 100%; }
  .settings-panel { max-width: 700px; }
  .settings-panel h3 { margin: 10px 0; }
  .settings-select { width: 100%; max-width: 350px; margin: 10px 0; }
  .settings-divider { height: 1px; background: var(--border); margin: 22px 0; }
  .setting-row { display: flex; justify-content: space-between; align-items: center; gap: 15px; }
  .setting-row p { margin: 5px 0 0; }
  .toggle-button { min-width: 55px; padding: 8px 13px; border: 1px solid var(--border); border-radius: 20px; background: var(--background); color: var(--text); font-size: 11px; }
  .toggle-button.toggle-on { background: #eaf6f0; color: #087d58; border-color: #cce9da; }
  .secondary-button { padding: 10px 14px; border: 1px solid var(--border); background: var(--surface); color: #087d58; border-radius: 8px; font-size: 11px; }
  .report-row { display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid var(--border); font-size: 12px; }
  .footer { display: flex; justify-content: space-between; gap: 10px; padding: 25px 0 5px; color: var(--muted); font-size: 10px; }
  .modal-backdrop { position: fixed; inset: 0; z-index: 20; display: grid; place-items: center; padding: 15px; background: #10182799; }
  .modal { width: 100%; max-width: 460px; background: var(--surface); color: var(--text); border-radius: 15px; padding: 25px; box-shadow: 0 20px 70px #0003; }
  .modal-heading { display: flex; justify-content: space-between; align-items: start; margin-bottom: 22px; }
  .modal-heading h2 { margin: 0 0 6px; font-size: 19px; }
  .modal-heading p { margin: 0; color: var(--muted); font-size: 11px; }
  .modal form { display: grid; gap: 17px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .full-button { width: 100%; margin-top: 5px; }
  .chat-launcher { position: fixed; z-index: 25; right: 26px; bottom: 24px; width: 55px; height: 55px; border: 0; border-radius: 50%; background: #087d58; color: white; font-size: 26px; box-shadow: 0 5px 20px #087d5855; }
  .chat-window { position: fixed; z-index: 24; right: 25px; bottom: 91px; width: 340px; max-width: calc(100vw - 30px); height: 460px; max-height: calc(100vh - 120px); display: flex; flex-direction: column; overflow: hidden; border-radius: 15px; background: var(--surface); color: var(--text); border: 1px solid var(--border); box-shadow: 0 12px 45px #0002; }
  .chat-header { display: flex; align-items: center; gap: 10px; padding: 15px; background: #087d58; color: white; }
  .chat-avatar { width: 35px; height: 35px; display: grid; place-items: center; background: #ffffff28; border-radius: 50%; font-weight: 800; }
  .chat-header strong { display: block; font-size: 12px; }
  .chat-header span { display: block; margin-top: 4px; font-size: 10px; color: #d3f4e4; }
  .chat-header span i { display: inline-block; width: 6px; height: 6px; background: #8af0b8; border-radius: 50%; margin-right: 5px; }
  .chat-close { margin-left: auto; color: white; }
  .chat-body { flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 10px; }
  .chat-message { max-width: 90%; padding: 10px 12px; border-radius: 11px; font-size: 11px; line-height: 1.6; }
  .message-assistant { align-self: flex-start; background: var(--background); }
  .message-user { align-self: flex-end; background: #e5f5ec; color: #145a3c; }
  .quick-questions { display: grid; gap: 6px; margin-top: 5px; }
  .quick-questions button { padding: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 8px; text-align: left; font-size: 10px; }
  .quick-questions button:hover { border-color: #087d58; }
  .chat-input-row { display: flex; gap: 7px; padding: 11px; border-top: 1px solid var(--border); }
  .chat-input-row input { min-width: 0; flex: 1; font-size: 10px; }
  .chat-input-row button { width: 37px; border: 0; border-radius: 8px; background: #087d58; color: white; }
  .toast-message { position: fixed; z-index: 40; left: 50%; bottom: 25px; transform: translateX(-50%); padding: 12px 18px; border-radius: 9px; background: #203b30; color: white; font-size: 12px; box-shadow: 0 5px 20px #0002; }
  @media (max-width: 1100px) {
    .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .budget-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .main-content { padding: 25px 22px; }
  }
  @media (max-width: 760px) {
    .app-shell { display: block; }
    .sidebar { width: 100%; min-height: auto; padding: 15px; border-right: 0; border-bottom: 1px solid var(--border); }
    .brand { padding: 0 5px 15px; }
    .menu-label, .sidebar-bottom { display: none; }
    .navigation { display: flex; gap: 5px; overflow-x: auto; margin: 0; padding-bottom: 3px; }
    .nav-item { width: auto; flex-shrink: 0; padding: 10px; font-size: 11px; }
    .nav-icon { display: none; }
    .main-content { width: 100%; padding: 22px 15px; }
    .topbar { align-items: flex-start; }
    h1 { font-size: 21px; }
    .currency-control { display: grid; gap: 4px; font-size: 9px; }
    .top-actions { gap: 7px; }
    .content-grid { grid-template-columns: 1fr; }
    .goal-grid { grid-template-columns: 1fr; }
    .welcome-row { align-items: flex-start; flex-direction: column; }
    .footer { font-size: 9px; }
  }
  @media (max-width: 450px) {
    .summary-grid { grid-template-columns: 1fr 1fr; gap: 9px; }
    .summary-card { padding: 13px; }
    .summary-card h2 { font-size: 17px; }
    .card-foot { flex-direction: column; align-items: flex-start; }
    .budget-grid, .full-budget-grid { grid-template-columns: 1fr; }
    .form-row { grid-template-columns: 1fr; }
    .icon-button { display: none; }
    .chat-window { right: 10px; bottom: 82px; }
    .chat-launcher { right: 15px; bottom: 15px; }
    .panel { padding: 14px; }
  }
</style>

