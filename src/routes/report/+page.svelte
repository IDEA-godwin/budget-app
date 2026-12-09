
<script lang="ts">
  type ReportPoint = {
    label: string;
    income: number;
    expenses: number;
    savings: number;
  };

  type SpendingCategory = {
    name: string;
    amount: number;
    color: string;
  };

  let selectedPeriod = $state('December 2026');
  let selectedChart = $state('Expenses');
  let selectedRange = $state('Monthly');

  const income = 850000;
  const expenses = 320000;
  const savings = income - expenses;

  const savingsRate = Math.round((savings / income) * 100);
  const expenseRate = Math.round((expenses / income) * 100);

  const periods = [
    'December 2026',
    'November 2026',
    'October 2026',
    'September 2026'
  ];

  const spendingCategories: SpendingCategory[] = [
    { name: 'Food & Groceries', amount: 100000, color: '#16a36a' },
    { name: 'Transportation', amount: 80000, color: '#4389d8' },
    { name: 'Bills & Utilities', amount: 70000, color: '#f0a23b' },
    { name: 'Shopping', amount: 40000, color: '#9670d8' },
    { name: 'Others', amount: 30000, color: '#9ca3af' }
  ];

  const monthlyReports: ReportPoint[] = [
    { label: 'Sep', income: 650000, expenses: 420000, savings: 230000 },
    { label: 'Oct', income: 720000, expenses: 390000, savings: 330000 },
    { label: 'Nov', income: 780000, expenses: 450000, savings: 330000 },
    { label: 'Dec', income: 850000, expenses: 320000, savings: 530000 }
  ];

  const weeklyReports: ReportPoint[] = [
    { label: 'Week 1', income: 210000, expenses: 95000, savings: 115000 },
    { label: 'Week 2', income: 180000, expenses: 70000, savings: 110000 },
    { label: 'Week 3', income: 240000, expenses: 85000, savings: 155000 },
    { label: 'Week 4', income: 220000, expenses: 70000, savings: 150000 }
  ];

  const yearlyReports: ReportPoint[] = [
    { label: '2023', income: 4200000, expenses: 3100000, savings: 1100000 },
    { label: '2024', income: 5600000, expenses: 3900000, savings: 1700000 },
    { label: '2025', income: 7200000, expenses: 4800000, savings: 2400000 },
    { label: '2026', income: 8500000, expenses: 5100000, savings: 3400000 }
  ];

  const chartData = $derived(
    selectedRange === 'Weekly'
      ? weeklyReports
      : selectedRange === 'Yearly'
        ? yearlyReports
        : monthlyReports
  );

  function chartValue(item: ReportPoint): number {
    if (selectedChart === 'Income') return item.income;
    if (selectedChart === 'Savings') return item.savings;
    return item.expenses;
  }

  const chartMaximum = $derived(
    Math.max(...chartData.map((item) => chartValue(item)), 1)
  );

  const totalCategorySpending = spendingCategories.reduce(
    (total, category) => total + category.amount,
    0
  );

  const donutGradient = `conic-gradient(
    #16a36a 0% 31.25%,
    #4389d8 31.25% 56.25%,
    #f0a23b 56.25% 78.125%,
    #9670d8 78.125% 90.625%,
    #9ca3af 90.625% 100%
  )`;

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatShortCurrency(value: number): string {
    if (value >= 1000000) {
      return `₦${(value / 1000000).toFixed(1)}m`;
    }
    if (value >= 1000) {
      return `₦${Math.round(value / 1000)}k`;
    }
    return `₦${value}`;
  }

  function exportReport() {
    const rows = [
      ['PennyWise Financial Report'],
      ['Selected Period', selectedPeriod],
      [],
      ['Financial Summary'],
      ['Income', income],
      ['Expenses', expenses],
      ['Net Savings', savings],
      ['Savings Rate', `${savingsRate}%`],
      [],
      ['Spending Breakdown'],
      ['Category', 'Amount'],
      ...spendingCategories.map((category) => [
        category.name,
        category.amount
      ]),
      [],
      ['Financial Trends'],
      ['Period', 'Income', 'Expenses', 'Savings'],
      ...chartData.map((item) => [
        item.label,
        item.income,
        item.expenses,
        item.savings
      ])
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'PennyWise-Financial-Report.csv';
    link.click();

    URL.revokeObjectURL(url);
  }
</script>

<svelte:head>
  <title>Reports | PennyWise</title>
  <meta
    name="description"
    content="View your PennyWise financial reports and spending insights."
  />
</svelte:head>

<div class="app-shell">
  <aside class="sidebar">
    <a href="/dashboard" class="brand">
      <span class="brand-icon">P</span>
      <span>PennyWise</span>
    </a>

    <div class="nav-label">MENU</div>

    <nav>
      <a href="/dashboard" class="nav-link">
        <span>▦</span> Dashboard
      </a>
      <a href="/transactions" class="nav-link">
        <span>↔</span> Transactions
      </a>
      <a href="/budget" class="nav-link">
        <span>◫</span> Budget
      </a>
      <a href="/report" class="nav-link active">
        <span>▤</span> Reports
      </a>
    </nav>

    <div class="sidebar-bottom">
      <a href="/dashboard" class="nav-link">
        <span>⚙</span> Settings
      </a>
      <a href="/dashboard" class="nav-link">
        <span>?</span> Help & Support
      </a>

      <div class="profile">
        <div class="avatar">V</div>
        <div>
          <strong>Vincent</strong>
          <small>Personal Account</small>
        </div>
      </div>
    </div>
  </aside>

  <main class="main-content">
    <header class="topbar">
      <div class="mobile-brand">
        <span class="brand-icon">P</span>
        <strong>PennyWise</strong>
      </div>

      <div class="topbar-right">
        <span class="notification">♧</span>
        <div class="top-avatar">V</div>
      </div>
    </header>

    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">FINANCIAL MANAGEMENT</p>
          <h1>Reports</h1>
          <p class="subtitle">
            Track your financial performance and understand your spending habits.
          </p>
        </div>

        <button class="export-button" onclick={exportReport}>
          ↓ Export Report
        </button>
      </div>

      <section class="section">
        <div class="section-heading">
          <div>
            <h2>Financial Summary</h2>
            <p>Your financial overview for the selected period.</p>
          </div>

          <select bind:value={selectedPeriod} aria-label="Select report period">
            {#each periods as period}
              <option value={period}>{period}</option>
            {/each}
          </select>
        </div>

        <div class="summary-grid">
          <article class="summary-card">
            <div class="card-top">
              <span class="card-icon income-icon">↗</span>
              <span class="trend positive">+12.5%</span>
            </div>
            <p>Total Income</p>
            <h3>{formatCurrency(income)}</h3>
            <small>Income received</small>
          </article>

          <article class="summary-card">
            <div class="card-top">
              <span class="card-icon expense-icon">↘</span>
              <span class="trend negative">+4.2%</span>
            </div>
            <p>Total Expenses</p>
            <h3>{formatCurrency(expenses)}</h3>
            <small>Money spent</small>
          </article>

          <article class="summary-card">
            <div class="card-top">
              <span class="card-icon savings-icon">◈</span>
              <span class="trend positive">+18.3%</span>
            </div>
            <p>Net Savings</p>
            <h3>{formatCurrency(savings)}</h3>
            <small>Income minus expenses</small>
          </article>

          <article class="summary-card">
            <div class="card-top">
              <span class="card-icon rate-icon">%</span>
              <span class="trend positive">Good</span>
            </div>
            <p>Savings Rate</p>
            <h3>{savingsRate}%</h3>
            <small>Of total income</small>
          </article>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <div>
            <h2>Income vs Expenses</h2>
            <p>See how your income compares with your spending.</p>
          </div>
        </div>

        <div class="performance-card">
          <div class="performance-item">
            <div class="performance-label">
              <span><i class="dot green"></i> Income</span>
              <strong>{formatCurrency(income)}</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill income-fill" style={`width: 100%`}></div>
            </div>
          </div>

          <div class="performance-item">
            <div class="performance-label">
              <span><i class="dot orange"></i> Expenses</span>
              <strong>{formatCurrency(expenses)}</strong>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill expense-fill"
                style={`width: ${expenseRate}%`}
              ></div>
            </div>
          </div>

          <div class="performance-footer">
            <span>Remaining after expenses</span>
            <strong>{formatCurrency(savings)}</strong>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <div>
            <h2>Spending Breakdown</h2>
            <p>Understand where your money goes.</p>
          </div>
        </div>

        <div class="breakdown-grid">
          <article class="panel breakdown-panel">
            <div class="donut" style={`background: ${donutGradient}`}>
              <div class="donut-hole">
                <small>Total Spending</small>
                <strong>{formatShortCurrency(totalCategorySpending)}</strong>
              </div>
            </div>
            <div class="chart-legend">
              {#each spendingCategories as category}
                <div class="legend-item">
                  <span class="legend-name">
                    <i style={`background: ${category.color}`}></i>
                    {category.name}
                  </span>
                  <strong>{Math.round((category.amount / totalCategorySpending) * 100)}%</strong>
                </div>
              {/each}
            </div>
          </article>

          <article class="panel category-panel">
            <h3>Category Details</h3>
            <p class="panel-subtitle">Your spending by category</p>

            {#each spendingCategories as category}
              <div class="category-row">
                <div class="category-info">
                  <span class="category-dot" style={`background: ${category.color}`}></span>
                  <span>{category.name}</span>
                </div>
                <strong>{formatCurrency(category.amount)}</strong>
              </div>
            {/each}

            <div class="category-total">
              <span>Total Spending</span>
              <strong>{formatCurrency(totalCategorySpending)}</strong>
            </div>
          </article>
        </div>
      </section>

      <section class="section">
        <div class="section-heading chart-heading">
          <div>
            <h2>Financial Charts</h2>
            <p>Explore your financial trends over time.</p>
          </div>

          <div class="chart-controls">
            <div class="toggle-group">
              {#each ['Income', 'Expenses', 'Savings'] as chart}
                <button
                  class:chosen={selectedChart === chart}
                  onclick={() => (selectedChart = chart)}
                >
                  {chart}
                </button>
              {/each}
            </div>

            <select bind:value={selectedRange} aria-label="Select chart range">
              <option value="Monthly">Monthly</option>
              <option value="Weekly">Weekly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
        </div>

        <article class="panel chart-panel">
          <div class="chart-summary">
            <span>{selectedChart} · {selectedRange}</span>
            <strong>
              {formatCurrency(
                chartData.reduce((sum, item) => sum + chartValue(item), 0)
              )}
            </strong>
          </div>

          <div class="bar-chart">
            {#each chartData as item}
              <div class="bar-column">
                <div class="bar-area">
                  <div
                    class="bar"
                    class:income-bar={selectedChart === 'Income'}
                    class:expense-bar={selectedChart === 'Expenses'}
                    class:savings-bar={selectedChart === 'Savings'}
                    style={`height: ${Math.max((chartValue(item) / chartMaximum) * 100, 3)}%`}
                    title={`${item.label}: ${formatCurrency(chartValue(item))}`}
                  ></div>
                </div>
                <span>{item.label}</span>
                <small>{formatShortCurrency(chartValue(item))}</small>
              </div>
            {/each}
          </div>
        </article>
      </section>

      <section class="section">
        <div class="section-heading">
          <div>
            <h2>Report Highlights</h2>
            <p>Important insights from your financial activity.</p>
          </div>
        </div>

        <div class="highlights-grid">
          <article class="highlight-card">
            <span class="highlight-icon green-bg">↗</span>
            <h3>Strong Savings</h3>
            <p>
              You saved {formatCurrency(savings)}, which is {savingsRate}% of
              your income.
            </p>
          </article>

          <article class="highlight-card">
            <span class="highlight-icon orange-bg">◎</span>
            <h3>Spending Overview</h3>
            <p>
              Your expenses account for {expenseRate}% of your total income.
            </p>
          </article>

          <article class="highlight-card">
            <span class="highlight-icon blue-bg">✓</span>
            <h3>Positive Balance</h3>
            <p>
              Your income is higher than your expenses for this reporting period.
            </p>
          </article>
        </div>
      </section>

      <section class="section controls-section">
        <div class="section-heading">
          <div>
            <h2>Report Controls</h2>
            <p>Download a copy of your financial report.</p>
          </div>
        </div>

        <div class="panel report-controls">
          <div>
            <strong>Financial Report</strong>
            <p>Export your summary, spending breakdown and financial trends.</p>
          </div>
          <button class="export-button" onclick={exportReport}>
            ↓ Download CSV
          </button>
        </div>
      </section>

      <footer class="footer">
        PennyWise · Take control of your finances.
      </footer>
    </section>
  </main>
</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    background: #f6f8f7;
    color: #202b25;
    font-family: Arial, Helvetica, sans-serif;
  }

  :global(button),
  :global(select) {
    font: inherit;
  }

  .app-shell {
    min-height: 100vh;
  }

  .sidebar {
    width: 245px;
    background: #123d2d;
    color: white;
    position: fixed;
    inset: 0 auto 0 0;
    padding: 27px 18px;
    display: flex;
    flex-direction: column;
    z-index: 5;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
    color: white;
    text-decoration: none;
    font-size: 21px;
    font-weight: 700;
    margin: 0 0 53px 5px;
  }

  .brand-icon {
    width: 35px;
    height: 35px;
    border-radius: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #27a76c;
    color: white;
    font-weight: 800;
  }

  .nav-label {
    color: #a9c3b6;
    font-size: 10px;
    letter-spacing: 1.5px;
    margin: 0 0 14px 12px;
  }

  nav {
    display: grid;
    gap: 8px;
  }

  .nav-link {
    color: #d4e2da;
    display: flex;
    gap: 13px;
    align-items: center;
    padding: 13px 14px;
    border-radius: 8px;
    text-decoration: none;
    font-size: 14px;
  }

  .nav-link span {
    width: 18px;
    font-size: 17px;
    text-align: center;
  }

  .nav-link:hover,
  .nav-link.active {
    color: white;
    background: #236347;
  }

  .sidebar-bottom {
    margin-top: auto;
    display: grid;
    gap: 7px;
  }

  .profile {
    display: flex;
    align-items: center;
    gap: 11px;
    border-top: 1px solid #37604d;
    padding: 19px 7px 0;
    margin-top: 15px;
  }

  .avatar,
  .top-avatar {
    width: 37px;
    height: 37px;
    border-radius: 50%;
    background: #d9eee3;
    color: #17613e;
    display: grid;
    place-items: center;
    font-weight: 700;
  }

  .profile strong,
  .profile small {
    display: block;
  }

  .profile strong {
    font-size: 13px;
  }

  .profile small {
    color: #b4cbbd;
    font-size: 11px;
    margin-top: 4px;
  }

  .main-content {
    margin-left: 245px;
    min-height: 100vh;
  }

  .topbar {
    height: 75px;
    background: white;
    border-bottom: 1px solid #edf0ed;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 0 38px;
  }

  .mobile-brand {
    display: none;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 22px;
  }

  .notification {
    font-size: 22px;
    color: #52635a;
  }

  .page-content {
    max-width: 1450px;
    padding: 35px 38px;
    margin: auto;
  }

  .page-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 35px;
  }

  .eyebrow {
    color: #269365;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
    margin: 0 0 9px;
  }

  h1 {
    font-size: 29px;
    margin: 0;
  }

  .subtitle,
  .section-heading p,
  .panel-subtitle {
    color: #849088;
    font-size: 13px;
    line-height: 1.6;
  }

  .subtitle {
    margin: 9px 0 0;
  }

  .export-button {
    border: 0;
    background: #168653;
    color: white;
    padding: 12px 17px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }

  .export-button:hover {
    background: #116d43;
  }

  .section {
    margin-bottom: 34px;
  }

  .section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 17px;
  }

  h2 {
    font-size: 18px;
    margin: 0;
  }

  .section-heading p {
    margin: 6px 0 0;
  }

  select {
    background: white;
    color: #39473f;
    border: 1px solid #dfe6e1;
    border-radius: 7px;
    padding: 10px 12px;
    font-size: 12px;
    outline: none;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 15px;
  }

  .summary-card,
  .panel,
  .performance-card,
  .highlight-card {
    background: white;
    border: 1px solid #edf0ed;
    border-radius: 11px;
    box-shadow: 0 3px 12px #1d352408;
  }

  .summary-card {
    padding: 19px;
    min-width: 0;
  }

  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
  }

  .card-icon {
    width: 35px;
    height: 35px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    font-size: 19px;
    font-weight: 700;
  }

  .income-icon,
  .green-bg {
    color: #168653;
    background: #e4f5eb;
  }

  .expense-icon,
  .orange-bg {
    color: #d88926;
    background: #fff2df;
  }

  .savings-icon {
    color: #4389d8;
    background: #e9f2fc;
  }

  .rate-icon {
    color: #9670d8;
    background: #f2eafd;
  }

  .trend {
    font-size: 10px;
    font-weight: 700;
    padding: 5px 7px;
    border-radius: 20px;
  }

  .positive {
    color: #168653;
    background: #e8f6ee;
  }

  .negative {
    color: #c47c26;
    background: #fff3e3;
  }

  .summary-card p {
    color: #7c8980;
    font-size: 12px;
    margin: 0 0 8px;
  }

  .summary-card h3 {
    font-size: clamp(17px, 1.6vw, 23px);
    margin: 0 0 8px;
    overflow-wrap: anywhere;
  }

  .summary-card small {
    color: #9aa49e;
    font-size: 10px;
  }

  .performance-card {
    padding: 23px;
  }

  .performance-item {
    margin-bottom: 22px;
  }

  .performance-label,
  .performance-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    margin-bottom: 10px;
  }

  .performance-label span {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .performance-label strong,
  .performance-footer strong {
    font-size: 13px;
  }

  .dot,
  .legend-name i,
  .category-dot {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }

  .green {
    background: #16a36a;
  }

  .orange {
    background: #f0a23b;
  }

  .progress-track {
    height: 9px;
    background: #edf1ee;
    border-radius: 20px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 20px;
  }

  .income-fill {
    background: #16a36a;
  }

  .expense-fill {
    background: #f0a23b;
  }

  .performance-footer {
    border-top: 1px solid #edf0ed;
    padding-top: 16px;
    margin: 0;
    color: #69766e;
  }

  .performance-footer strong {
    color: #168653;
  }

  .breakdown-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 17px;
  }

  .panel {
    padding: 23px;
    min-width: 0;
  }

  .breakdown-panel {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 35px;
    flex-wrap: wrap;
  }

  .donut {
    width: 190px;
    height: 190px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .donut-hole {
    width: 125px;
    height: 125px;
    background: white;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  .donut-hole small {
    color: #89958d;
    font-size: 10px;
  }

  .donut-hole strong {
    margin-top: 7px;
    font-size: 19px;
  }

  .chart-legend {
    display: grid;
    gap: 14px;
    min-width: 150px;
  }

  .legend-item,
  .legend-name,
  .category-info,
  .category-row,
  .category-total {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .legend-name {
    justify-content: flex-start;
    color: #6d7971;
    font-size: 11px;
  }

  .legend-item strong {
    font-size: 11px;
  }

  .category-panel h3 {
    font-size: 15px;
    margin: 0;
  }

  .panel-subtitle {
    margin: 6px 0 20px;
    font-size: 11px;
  }

  .category-row {
    padding: 13px 0;
    border-bottom: 1px solid #f0f2f0;
    font-size: 11px;
  }

  .category-info {
    justify-content: flex-start;
    color: #69766e;
  }

  .category-row strong {
    font-size: 11px;
  }

  .category-total {
    padding-top: 17px;
    font-size: 12px;
    font-weight: 700;
  }

  .chart-heading {
    align-items: flex-end;
  }

  .chart-controls {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .toggle-group {
    display: flex;
    background: #eaf0ec;
    padding: 4px;
    border-radius: 8px;
  }

  .toggle-group button {
    border: 0;
    background: transparent;
    color: #718078;
    font-size: 11px;
    padding: 8px 11px;
    border-radius: 6px;
    cursor: pointer;
  }

  .toggle-group button.chosen {
    background: white;
    color: #168653;
    font-weight: 700;
    box-shadow: 0 1px 4px #00000012;
  }

  .chart-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #839087;
    font-size: 12px;
    margin-bottom: 20px;
  }

  .chart-summary strong {
    color: #202b25;
    font-size: 17px;
  }

  .bar-chart {
    height: 240px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    border-bottom: 1px solid #e8ede9;
    padding: 10px 10px 0;
  }

  .bar-column {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  .bar-area {
    height: 165px;
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .bar {
    width: min(55px, 70%);
    min-height: 4px;
    border-radius: 7px 7px 0 0;
    transition: height 0.25s ease;
  }

  .income-bar {
    background: #219968;
  }

  .expense-bar {
    background: #e6a044;
  }

  .savings-bar {
    background: #528ed2;
  }

  .bar-column span {
    color: #66746b;
    font-size: 11px;
  }

  .bar-column small {
    color: #98a39c;
    font-size: 10px;
    margin-bottom: 10px;
  }

  .highlights-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
  }

  .highlight-card {
    padding: 20px;
  }

  .highlight-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    font-size: 17px;
  }

  .blue-bg {
    color: #4389d8;
    background: #e9f2fc;
  }

  .highlight-card h3 {
    font-size: 13px;
    margin: 15px 0 7px;
  }

  .highlight-card p {
    color: #839087;
    font-size: 11px;
    line-height: 1.7;
    margin: 0;
  }

  .report-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
  }

  .report-controls strong {
    font-size: 13px;
  }

  .report-controls p {
    color: #839087;
    font-size: 11px;
    margin: 6px 0 0;
    line-height: 1.5;
  }

  .footer {
    text-align: center;
    color: #9aa49e;
    font-size: 10px;
    padding: 15px 0 5px;
  }

  @media (max-width: 1100px) {
    .summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .breakdown-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 700px) {
    .sidebar {
      display: none;
    }

    .main-content {
      margin-left: 0;
    }

    .topbar {
      height: 62px;
      padding: 0 18px;
      justify-content: space-between;
    }

    .mobile-brand {
      display: flex;
      align-items: center;
      gap: 9px;
      color: #174d36;
      font-size: 15px;
    }

    .mobile-brand .brand-icon {
      width: 30px;
      height: 30px;
    }

    .page-content {
      padding: 25px 17px;
    }

    .page-heading {
      align-items: flex-start;
      flex-direction: column;
      margin-bottom: 28px;
    }

    h1 {
      font-size: 25px;
    }

    .section-heading {
      align-items: flex-start;
    }

    .summary-grid {
      gap: 10px;
    }

    .summary-card {
      padding: 14px;
    }

    .card-top {
      margin-bottom: 13px;
    }

    .breakdown-panel {
      gap: 22px;
    }

    .donut {
      width: 160px;
      height: 160px;
    }

    .donut-hole {
      width: 108px;
      height: 108px;
    }

    .chart-heading {
      flex-direction: column;
      align-items: flex-start;
    }

    .chart-controls {
      width: 100%;
    }

    .toggle-group button {
      padding: 8px;
    }

    .highlights-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 390px) {
    .summary-grid {
      grid-template-columns: 1fr;
    }

    .section-heading {
      flex-direction: column;
    }

    .section-heading select {
      width: 100%;
    }

    .chart-controls {
      align-items: stretch;
      flex-direction: column;
    }

    .chart-controls select {
      width: 100%;
    }

    .report-controls {
      align-items: flex-start;
      flex-direction: column;
    }

    .bar-chart {
      gap: 8px;
    }
  }
</style>

