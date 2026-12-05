
<script lang="ts">
  import { onMount } from 'svelte';

  type Transaction = {
    name: string;
    category: string;
    amount: number;
    date?: string;
    time?: string;
  };

  let transactions = $state<Transaction[]>([]);
  let monthlyBudget = $state(350000);
  let dataLoaded = $state(false);

  onMount(() => {
    try {
      const savedTransactions = localStorage.getItem(
        'pennywise-transactions'
      );

      const savedBudget = localStorage.getItem(
        'pennywise-monthly-budget'
      );

      if (savedTransactions) {
        const parsedTransactions = JSON.parse(savedTransactions);

        if (Array.isArray(parsedTransactions)) {
          transactions = parsedTransactions;
        }
      }

      if (savedBudget) {
        const parsedBudget = Number(savedBudget);

        if (Number.isFinite(parsedBudget) && parsedBudget >= 0) {
          monthlyBudget = parsedBudget;
        }
      }
    } catch (error) {
      console.error('Unable to load budget data:', error);
    }

    dataLoaded = true;
  });

  // Keep the existing PennyWise budget storage updated.
  $effect(() => {
    if (dataLoaded) {
      localStorage.setItem(
        'pennywise-monthly-budget',
        String(monthlyBudget)
      );
    }
  });

  // Calculate financial summaries from saved transactions.
  let totalSpent = $derived(
    transactions.reduce((total, transaction) => {
      return transaction.amount < 0
        ? total + Math.abs(transaction.amount)
        : total;
    }, 0)
  );

  let totalIncome = $derived(
    transactions.reduce((total, transaction) => {
      return transaction.amount > 0
        ? total + transaction.amount
        : total;
    }, 0)
  );

  let remainingBudget = $derived(monthlyBudget - totalSpent);

  let budgetUsedPercentage = $derived(
    monthlyBudget > 0
      ? (totalSpent / monthlyBudget) * 100
      : totalSpent > 0 ? 100 : 0
  );

  let progressWidth = $derived(
    Math.min(budgetUsedPercentage, 100)
  );

  let budgetHealth = $derived(
    totalSpent > monthlyBudget
      ? 'Over Budget'
      : totalSpent >= monthlyBudget * 0.8
        ? 'Needs Attention'
        : 'Healthy'
  );

  let healthMessage = $derived(
    budgetHealth === 'Over Budget'
      ? 'You have exceeded your current budget. Review your spending.'
      : budgetHealth === 'Needs Attention'
        ? 'You are approaching your budget limit. Monitor your expenses.'
        : 'Your spending is within your budget. Keep up the good work!'
  );

  function formatCurrency(amount: number): string {
    return '₦' + Math.abs(amount).toLocaleString('en-NG', {
      maximumFractionDigits: 2
    });
  }

  const today = new Date();

  const currentDate = today.toLocaleDateString('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
</script>

<svelte:head>
  <title>Budget Overview | PennyWise</title>
  <meta
    name="description"
    content="View your PennyWise budget overview and spending progress."
  />
</svelte:head>

<main class="budget-page">
  <header class="page-header">
    <div>
      <p class="eyebrow">PENNYWISE FINANCIAL MANAGEMENT</p>
      <h1>Budget Overview</h1>
      <p class="subtitle">
        Monitor your budget and stay in control of your spending.
      </p>
    </div>

    <div class="date-card">
      <span>Today</span>
      <strong>{currentDate}</strong>
    </div>
  </header>

  <section class="summary-grid" aria-label="Budget summary">

    <article class="summary-card">
      <div class="card-heading">
        <span>Total Budget</span>
        <span class="card-icon budget-icon">₦</span>
      </div>
      <h2>{formatCurrency(monthlyBudget)}</h2>
      <p>Your current monthly budget</p>
    </article>

    <article class="summary-card">
      <div class="card-heading">
        <span>Total Spent</span>
        <span class="card-icon spent-icon">↗</span>
      </div>
      <h2>{formatCurrency(totalSpent)}</h2>
      <p>Your recorded expenses</p>
    </article>

    <article class="summary-card">
      <div class="card-heading">
        <span>Remaining Budget</span>
        <span class="card-icon remaining-icon">✓</span>
      </div>
      <h2 class:negative={remainingBudget < 0}>
        {remainingBudget < 0
          ? '-' + formatCurrency(remainingBudget)
          : formatCurrency(remainingBudget)}
      </h2>
      <p>
        {remainingBudget < 0
          ? 'Amount over your budget'
          : 'Available to spend'}
      </p>
    </article>

    <article class="summary-card">
      <div class="card-heading">
        <span>Budget Used</span>
        <span class="card-icon usage-icon">%</span>
      </div>
      <h2>{budgetUsedPercentage.toFixed(1)}%</h2>
      <p>Percentage of your budget spent</p>
    </article>

  </section>

  <section class="main-panel">
    <div class="panel-header">
      <div>
        <h2>Overall Budget Progress</h2>
        <p>Track how much of your budget has been used.</p>
      </div>

      <span
        class="status-badge"
        class:healthy={budgetHealth === 'Healthy'}
        class:warning={budgetHealth === 'Needs Attention'}
        class:over-budget={budgetHealth === 'Over Budget'}
      >
        {budgetHealth}
      </span>
    </div>

    <div class="progress-details">
      <strong>{formatCurrency(totalSpent)}</strong>
      <span>of {formatCurrency(monthlyBudget)}</span>
    </div>

    <div
      class="progress-track"
      role="progressbar"
      aria-label="Budget used"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={Math.min(budgetUsedPercentage, 100)}
    >
      <div
        class="progress-fill"
        class:progress-warning={budgetHealth === 'Needs Attention'}
        class:progress-danger={budgetHealth === 'Over Budget'}
        style={`width: ${progressWidth}%`}
      ></div>
    </div>

    <div class="progress-footer">
      <span>{budgetUsedPercentage.toFixed(1)}% used</span>
      <span>
        {remainingBudget < 0
          ? formatCurrency(Math.abs(remainingBudget)) + ' over budget'
          : formatCurrency(remainingBudget) + ' remaining'}
      </span>
    </div>
  </section>

  <section class="overview-grid">

    <article class="main-panel health-panel">
      <div class="section-heading">
        <div class="health-symbol"
          class:health-warning={budgetHealth === 'Needs Attention'}
          class:health-danger={budgetHealth === 'Over Budget'}
        >
          {budgetHealth === 'Healthy'
            ? '✓'
            : budgetHealth === 'Needs Attention' ? '!' : '×'}
        </div>

        <div>
          <h2>Budget Health</h2>
          <span
            class="health-label"
            class:healthy-text={budgetHealth === 'Healthy'}
            class:warning-text={budgetHealth === 'Needs Attention'}
            class:danger-text={budgetHealth === 'Over Budget'}
          >
            {budgetHealth}
          </span>
        </div>
      </div>

      <p class="health-message">{healthMessage}</p>
    </article>

    <article class="main-panel spending-panel">
      <h2>Spending Overview</h2>
      <p class="panel-description">
        A summary of your recorded financial activity.
      </p>

      <div class="spending-row">
        <span>Total Income</span>
        <strong class="income-value">
          +{formatCurrency(totalIncome)}
        </strong>
      </div>

      <div class="spending-row">
        <span>Total Expenses</span>
        <strong class="expense-value">
          -{formatCurrency(totalSpent)}
        </strong>
      </div>

      <div class="spending-row balance-row">
        <span>Available Balance</span>
        <strong>
          {totalIncome - totalSpent < 0 ? '-' : ''}
          {formatCurrency(totalIncome - totalSpent)}
        </strong>
      </div>
    </article>

  </section>

  <footer class="page-footer">
    <p>
      Your budget overview is calculated using the financial
      transactions currently saved in PennyWise.
    </p>
  </footer>
</main>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  .budget-page {
    min-height: 100vh;
    padding: 32px;
    background: #f5f8f6;
    color: #263b32;
    font-family: Arial, sans-serif;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
  }

  .eyebrow {
    color: #008d58;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.2px;
  }

  h1 {
    margin: 8px 0;
    color: #073d2e;
    font-size: 30px;
  }

  .subtitle,
  .panel-description {
    color: #89958e;
    font-size: 14px;
  }

  .date-card {
    display: grid;
    gap: 6px;
    padding: 14px 18px;
    background: white;
    border: 1px solid #e8eeea;
    border-radius: 12px;
    font-size: 12px;
  }

  .date-card span {
    color: #89958e;
  }

  .date-card strong {
    color: #073d2e;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
    margin-bottom: 22px;
  }

  .summary-card,
  .main-panel {
    background: white;
    border: 1px solid #edf1ee;
    border-radius: 15px;
    box-shadow: 0 3px 14px rgba(0, 0, 0, 0.035);
  }

  .summary-card {
    padding: 22px;
  }

  .card-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    color: #89958e;
    font-size: 13px;
  }

  .card-icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    font-weight: 700;
  }

  .budget-icon,
  .remaining-icon {
    color: #008d58;
    background: #e4f5ed;
  }

  .spent-icon,
  .usage-icon {
    color: #c18a35;
    background: #fff4df;
  }

  .summary-card h2 {
    margin: 19px 0 8px;
    color: #073d2e;
    font-size: 23px;
    overflow-wrap: anywhere;
  }

  .summary-card h2.negative {
    color: #dc3545;
  }

  .summary-card p {
    margin: 0;
    color: #89958e;
    font-size: 12px;
  }

  .main-panel {
    padding: 26px;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 15px;
  }

  .main-panel h2 {
    margin: 0 0 8px;
    color: #073d2e;
    font-size: 18px;
  }

  .panel-header p,
  .health-message {
    color: #89958e;
    font-size: 13px;
    line-height: 1.6;
  }

  .status-badge {
    padding: 8px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }

  .healthy {
    color: #087443;
    background: #e2f5eb;
  }

  .warning {
    color: #a66b13;
    background: #fff1d5;
  }

  .over-budget {
    color: #bd2525;
    background: #ffe5e5;
  }

  .progress-details,
  .progress-footer {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }

  .progress-details {
    margin: 25px 0 12px;
    align-items: center;
  }

  .progress-details strong {
    color: #073d2e;
    font-size: 20px;
  }

  .progress-details span,
  .progress-footer {
    color: #89958e;
    font-size: 12px;
  }

  .progress-track {
    width: 100%;
    height: 12px;
    overflow: hidden;
    background: #edf2ef;
    border-radius: 20px;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #008d58, #39bd83);
    border-radius: 20px;
    transition: width 0.4s ease;
  }

  .progress-fill.progress-warning {
    background: #e5a52e;
  }

  .progress-fill.progress-danger {
    background: #dc3545;
  }

  .progress-footer {
    margin-top: 12px;
  }

  .overview-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 22px;
  }

  .section-heading {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .health-symbol {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    color: #087443;
    background: #e2f5eb;
    font-size: 20px;
    font-weight: 700;
  }

  .health-warning {
    color: #a66b13;
    background: #fff1d5;
  }

  .health-danger {
    color: #bd2525;
    background: #ffe5e5;
  }

  .health-label {
    font-size: 13px;
    font-weight: 700;
  }

  .healthy-text,
  .income-value {
    color: #078653;
  }

  .warning-text {
    color: #c18a35;
  }

  .danger-text,
  .expense-value {
    color: #dc5555;
  }

  .health-message {
    margin: 22px 0 0;
  }

  .panel-description {
    margin-bottom: 20px;
  }

  .spending-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 15px 0;
    border-bottom: 1px solid #edf1ee;
    font-size: 13px;
  }

  .spending-row span {
    color: #89958e;
  }

  .balance-row {
    border-bottom: none;
    font-weight: 700;
  }

  .balance-row strong {
    color: #073d2e;
  }

  .page-footer {
    margin-top: 24px;
    color: #89958e;
    font-size: 12px;
    text-align: center;
  }

  @media (max-width: 1050px) {
    .summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 650px) {
    .budget-page {
      padding: 18px 12px;
    }

    .page-header {
      align-items: flex-start;
      flex-direction: column;
    }

    h1 {
      font-size: 25px;
    }

    .summary-grid,
    .overview-grid {
      grid-template-columns: 1fr;
    }

    .summary-card {
      padding: 19px;
    }

    .main-panel {
      padding: 20px 16px;
    }

    .panel-header {
      flex-direction: column;
    }

    .progress-details strong {
      font-size: 17px;
    }
  }
</style>

