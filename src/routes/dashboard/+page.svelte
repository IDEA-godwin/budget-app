
<script lang="ts">
import { onMount } from 'svelte';
import { loadTransactions, saveTransactions } from '../../lib/storage.js';
import SummaryCards from '../../lib/components/dashboard/SummaryCards.svelte';
import BudgetProgress from '../../lib/components/dashboard/BudgetProgress.svelte';
import BudgetHealth from '../../lib/components/dashboard/BudgetHealth.svelte';
import SpendingByCategory from '../../lib/components/dashboard/SpendingByCategory.svelte';
import IncomeExpense from '../../lib/components/dashboard/IncomeExpense.svelte';
import KeyBudgets from '../../lib/components/dashboard/KeyBudgets.svelte';
import RecentTransactions from '../../lib/components/dashboard/RecentTransactions.svelte';
import SavingsGoals from '../../lib/components/dashboard/SavingsGoals.svelte';
import AddTransactionForm from '../../lib/components/dashboard/AddTransactionForm.svelte';
  let activePage = $state('Dashboard');
  let currentHour = new Date().getHours();
  let greeting = currentHour < 12
  ? 'Good morning!'
  : currentHour < 17
    ? 'Good afternoon!'
    : 'Good evening!';
  let showForm = $state(false);
  let showBudgetForm = $state(false);
  let newBudget = $state(350000);
  let mobileMenu = $state(false);

 let transactions = $state<{
   id?: number;
  name: string;
  category: string;
  amount: number;
  date?: string;
  time?: string;
}[]>([
  { name: 'Salary', category: 'Income', amount: 450000 },
  { name: 'Groceries', category: 'Food', amount: -18400 },
  { name: 'Miscellaneous', category: 'Others', amount: -6000 },
  { name: 'Freelance design', category: 'Income', amount: 85000 }
]);

onMount(() => {
  transactions = loadTransactions().map((transaction) => ({
    ...transaction,
    name: transaction.description
  }));

  const savedBudget = localStorage.getItem('pennywise-monthly-budget');

  if (savedBudget) {
    monthlyBudget = Number(savedBudget);
  }
});

  let availableBalance = $derived(
  transactions.reduce((total, transaction) => total + transaction.amount, 0)
);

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
let monthlySavings = $derived(totalIncome - totalSpent);
let monthlyBudget = $state(350000);
$effect(() => {
  localStorage.setItem(
    'pennywise-monthly-budget',
    String(monthlyBudget)
  );
});
let leftToSpend = $derived(monthlyBudget - totalSpent);
let budgetUsedPercentage = $derived(
  monthlyBudget > 0
    ? Math.min((totalSpent / monthlyBudget) * 100, 100)
    : 0
);
let budgetWarning = $derived(totalSpent >= monthlyBudget * 0.8);
let budgetExceeded = $derived(totalSpent > monthlyBudget);
let budgetHealth = $derived(
  budgetExceeded
    ? 'Over Budget'
    : budgetWarning
      ? 'Needs Attention'
      : 'Healthy'
);
const budgetLimits = [
  { name: 'Rent', limit: 100000 },
  { name: 'Food', limit: 50000 },
  { name: 'Transport', limit: 30000 }
];

let budgetCategories = $derived(
  budgetLimits.map((budget) => {
    const spent = transactions.reduce((total, transaction) => {
      if (
        transaction.category === budget.name &&
        transaction.amount < 0
      ) {
        return total + Math.abs(transaction.amount);
      }

      return total;
    }, 0);

    return {
      ...budget,
      spent,
      percentage: Math.min((spent / budget.limit) * 100, 100)
    };
  })
);

let spendingCategories = $derived(
  ['Food', 'Rent', 'Transport', 'Utilities', 'Others'].map((category) => {
    const spent = transactions.reduce((total, transaction) => {
      if (
        transaction.category === category &&
        transaction.amount < 0
      ) {
        return total + Math.abs(transaction.amount);
      }

      return total;
    }, 0);

    return {
      name: category,
      spent
    };
  })
);

let filteredTransactions = $derived(
  transactions.filter((transaction) => {
    const matchesSearch = transaction.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesFilter =
      transactionFilter === 'All' ||
      (transactionFilter === 'Income' && transaction.amount > 0) ||
      (transactionFilter === 'Expense' && transaction.amount < 0);

    return matchesSearch && matchesFilter;
  })
);

let newName = $state('');
let newAmount = $state('');
let newCategory = $state('Food');
let newType = $state('Expense');

let searchTerm = $state('');
let transactionFilter = $state('All');

  const pages = [
    'Dashboard',
    'Transactions',
    'Budgets',
    'Savings Goals',
    'Reports',
    'Settings'
  ];
function addTransaction(event: SubmitEvent) {
  event.preventDefault();

  if (!newName.trim() || !newAmount || Number(newAmount) <= 0) {
    return;
  }

  const amount = Number(newAmount);

  const signedAmount = newType === 'Income' ? amount : -amount;

  const newTransaction = {
    id: Date.now(),
    name: newName.trim(),
    category: newCategory,
    amount: signedAmount,
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toLocaleTimeString()
  };

  transactions = [newTransaction, ...transactions];

  saveTransactions(
    transactions.map((transaction) => ({
     id: transaction.id ?? Date.now(),
      date: transaction.date || new Date().toISOString().slice(0, 10),
      description: transaction.name,
      category: transaction.category,
      amount: transaction.amount
    }))
  );

  newName = '';
  newAmount = '';
  newCategory = 'Food';
  newType = 'Expense';
  showForm = false;
}

function deleteTransaction(index: number) {
  transactions = transactions.filter((_, i) => i !== index);

  saveTransactions(
    transactions.map((transaction) => ({
     id: transaction.id ?? Date.now(),
      date: transaction.date || new Date().toISOString().slice(0, 10),
      description: transaction.name,
      category: transaction.category,
      amount: transaction.amount
    }))
  );
}
</script>

<div class="app">
  <aside class:open={mobileMenu} class="sidebar">
    <h2>PennyWise</h2>

    {#each pages as page}
      <button
        class:active={activePage === page}
        onclick={() => {
          activePage = page;
          mobileMenu = false;
        }}
      >
        {page}
      </button>
    {/each}
  </aside>

  <main class="main">
    <header>
      <button class="menu" onclick={() => mobileMenu = !mobileMenu}>
        ☰
      </button>

      <h2>{activePage}</h2>

      <button class="add" onclick={() => showForm = true}>
        + Add Transaction
      </button>
    </header>

    {#if activePage === 'Dashboard'}
    <section class="welcome">
  <div>
    <h1>{greeting}</h1>
    <p>Here's what's happening with your money today.</p>
  </div>

  <div class="welcome-date">
    {new Date().toLocaleDateString('en-NG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })}
  </div>
</section>
    
  <SummaryCards
  availableBalance={availableBalance}
  totalIncome={totalIncome}
  totalSpent={totalSpent}
  leftToSpend={leftToSpend}
  budgetUsedPercentage={budgetUsedPercentage}
  budgetWarning={budgetWarning}
  budgetExceeded={budgetExceeded}
  monthlySavings={monthlySavings}
/>

<BudgetProgress
  budgetUsedPercentage={budgetUsedPercentage}
  totalSpent={totalSpent}
  bind:monthlyBudget
  bind:newBudget
  bind:showBudgetForm
  budgetWarning={budgetWarning}
  budgetExceeded={budgetExceeded}
/>
 <BudgetHealth budgetHealth={budgetHealth} />

      <section class="content">
       <SpendingByCategory spendingCategories={spendingCategories} /> 
    
<IncomeExpense
  totalIncome={totalIncome}
  totalSpent={totalSpent}
  availableBalance={availableBalance}
/>
  <KeyBudgets budgetCategories={budgetCategories} />
      </section>

      <section class="bottom">
       <RecentTransactions
  transactions={transactions}
  onDelete={deleteTransaction}
/>
        <SavingsGoals />
      </section>

    {:else if activePage === 'Transactions'}
      <section class="other-page">
        <h2>All Transactions</h2>
<div class="transaction-tools">
  <input
    type="search"
    bind:value={searchTerm}
    placeholder="Search transactions..."
  />

  <select bind:value={transactionFilter}>
    <option value="All">All Transactions</option>
    <option value="Income">Income Only</option>
    <option value="Expense">Expenses Only</option>
  </select>
</div>
        {#each filteredTransactions as transaction, index}
          <div class="transaction">
            <span>
       {transaction.name}
  <small>
  {transaction.category}
  • {transaction.date || 'Previous transaction'}
  • {transaction.time || 'Time unavailable'}
</small>
     </span>

            <strong class:income={transaction.amount > 0}>
              {transaction.amount < 0 ? '-' : '+'}
              ₦{Math.abs(transaction.amount).toLocaleString()}
            </strong>

            <button
              class="delete"
              onclick={() => deleteTransaction(transactions.indexOf(transaction))}
            >
              Delete
            </button>
          </div>
        {/each}
      </section>
    {:else}
      <section class="other-page">
        <h2>{activePage}</h2>
        <p>You are now viewing the {activePage} section.</p>
        <button class="add" onclick={() => activePage = 'Dashboard'}>
          Back to Dashboard
        </button>
      </section>
    {/if}
  </main>
</div>

{#if showForm}
  <AddTransactionForm
    bind:newName
    bind:newAmount
    bind:newCategory
    bind:newType
    onSubmit={addTransaction}
    onCancel={() => showForm = false}
  />
{/if}

<style>
  * {
    box-sizing: border-box;
  }

  .app {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    background: #073d2e;
    color: white;
    width: 220px;
    padding: 25px 15px;
    flex-shrink: 0;
  }

  .sidebar h2 {
    margin-bottom: 35px;
  }

  .sidebar button {
    display: block;
    width: 100%;
    padding: 14px;
    margin: 8px 0;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: white;
    text-align: left;
    cursor: pointer;
  }

  .sidebar button.active {
    background: #008d58;
  }

  .main {
    flex: 1;
    min-width: 0;
    padding: 25px;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 25px;
  }

  .content {
    display: grid;
    grid-template-columns: 1fr 1.3fr 1fr;
    gap: 18px;
    margin-top: 25px;
  }

  .bottom {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 18px;
    margin-top: 25px;
  }
.transaction {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  padding: 20px 16px;
  border-bottom: 1px solid #edf1ee;
  border-radius: 10px;
  transition: background 0.2s ease;
}

.transaction:hover {
  background: #f7faf8;
}

.transaction span {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: #263b32;
}

.transaction small {
  display: block;
  color: #89968f;
  font-size: 12px;
  font-weight: 400;
  margin-top: 7px;
  line-height: 1.6;
}

.transaction strong {
  font-size: 14px;
  font-weight: 700;
  color: #dc5555;
  white-space: nowrap;
}

.transaction strong.income {
  color: #078653;
}

.transaction .delete {
  background: transparent;
  color: #d9534f;
  border: 1px solid #f0cccc;
  padding: 7px 12px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.transaction .delete:hover {
  background: #d9534f;
  color: white;
  border-color: #d9534f;
}

  .income {
    color: green;
  }

  .add {
  background: #008d58;
  color: white;
  padding: 12px 18px;
  border: none;
  border-radius: 9px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
}

.add:hover {
  background: #006b43;
  transform: translateY(-1px);
}

.delete {
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}

  button {
    cursor: pointer;
  }

  .overlay {
    position: fixed;
    inset: 0;
    background: #0008;
    display: grid;
    place-items: center;
    padding: 15px;
  }

  form {
    background: white;
    padding: 25px;
    border-radius: 15px;
    width: 100%;
    max-width: 400px;
    display: grid;
    gap: 12px;
  }

  input, select {
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 7px;
    width: 100%;
  }

  .menu {
    display: none;
  }

/* Tablet responsiveness */
@media (max-width: 1000px) {
  .sidebar {
    width: 190px;
  }

  .content {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content article:last-child {
    grid-column: span 2;
  }
}

/* Mobile responsiveness */
@media (max-width: 650px) {
  .sidebar {
    display: none;
  }

  .sidebar.open {
    display: block;
    position: fixed;
    z-index: 100;
    inset: 0 auto 0 0;
    width: 250px;
    height: 100vh;
  }

  .menu {
    display: block;
  }

  .main {
    width: 100%;
    padding: 12px;
  }

  header {
    flex-wrap: wrap;
    gap: 10px;
  }

  header h2 {
    font-size: 22px;
  }

  .content article:last-child {
    grid-column: auto;
  }

  article {
    padding: 16px;
  }

  .transaction {
    flex-wrap: wrap;
  }

  .transaction strong {
    margin-left: auto;
  }

  .overlay form {
    max-height: 90vh;
    overflow-y: auto;
  }
}

/* Small mobile screens */
@media (max-width: 380px) {
  .main {
    padding: 8px;
  }

  .add {
    padding: 10px;
    font-size: 13px;
  }

  .transaction {
    font-size: 13px;
  }
}
 
 .type-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 10px;
}

.type-options button {
  padding: 13px;
  border: 1px solid #ddd;
  border-radius: 9px;
  background: #f5f5f5;
  font-weight: 600;
  cursor: pointer;
}

.type-options .chosen-income {
  background: #d9f5e7;
  color: #087443;
  border: 2px solid #008d58;
}

.type-options .chosen-expense {
  background: #ffe2e2;
  color: #bd2525;
  border: 2px solid #dc3545;
}

form h2 {
  margin-top: 0;
  color: #073d2e;
}

form label {
  font-weight: 600;
  color: #34443d;
}

input:focus,
select:focus {
  outline: none;
  border-color: #008d58;
  box-shadow: 0 0 0 3px #008d5820;
}

article {
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.04);
}

.transaction-tools {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 12px;
  margin: 20px 0;
}

.transaction-tools input,
.transaction-tools select {
  padding: 13px;
  border: 1px solid #ddd;
  border-radius: 9px;
  background: white;
  font-size: 14px;
  outline: none;
}

.transaction-tools input:focus,
.transaction-tools select:focus {
  border-color: #16a36a;
  box-shadow: 0 0 0 3px rgba(22, 163, 106, 0.1);
}

@media (max-width: 600px) {
  .transaction-tools {
    grid-template-columns: 1fr;
  }
}
.welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
  padding: 30px;
  background: linear-gradient(120deg, #073d2e, #008d58);
  color: white;
  border-radius: 18px;
  box-shadow: 0 6px 18px rgba(7, 61, 46, 0.15);
}

.welcome h1 {
  margin: 0 0 10px;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.welcome p {
  margin: 0;
  color: #e0f3e9;
  font-size: 15px;
}

.welcome-date {
  font-size: 14px;
  color: white;
  text-align: right;
  background: rgba(255, 255, 255, 0.12);
  padding: 12px 16px;
  border-radius: 10px;
  font-weight: 500;
}

@media (max-width: 650px) {
  .welcome {
    align-items: flex-start;
    flex-direction: column;
    padding: 22px;
  }

  .welcome h1 {
    font-size: 25px;
  }

  .welcome-date {
    text-align: left;
  }
}

@media (max-width: 650px) {
  .welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .welcome-date {
    text-align: left;
  }
}

.section-subtitle {
  color: #89958e;
  font-size: 13px;
  margin-bottom: 25px;
}

.progress-track {
  height: 9px;
  background: #edf2ef;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
}
.budget-card h3 {
  margin-top: 0;
  color: #073d2e;
}

.budget-item {
  margin-bottom: 23px;
}

.budget-info {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 12px;
}

.budget-info span {
  color: #58665e;
}

.budget-info strong {
  color: #073d2e;
}

.budget-item small {
  display: block;
  margin-top: 7px;
  color: #89958e;
  font-size: 11px;
}
.progress-fill.over-budget {
  background: #dc3545;
}
.overlay form {
  max-height: calc(100vh - 30px);
  overflow-y: auto;
}
/* Save and Cancel buttons */
.form-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 10px;
}

.form-actions button {
  padding: 13px;
  border-radius: 9px;
  font-weight: 600;
  cursor: pointer;
  border: none;
}

.form-actions .save-button {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.form-actions .save-button:active {
  background: #008d58;
  color: white;
  border: 2px solid #008d58;
}

.form-actions .cancel-button {
  background: #ffe2e2;
  color: #bd2525;
  border: 2px solid #dc3545;
}







.progress-track {
  width: 100%;
  height: 12px;
  background: #e8eeeb;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #008d58, #39bd83);
  border-radius: 20px;
  transition: width 0.4s ease;
}

@media (max-width: 500px) {
  .transaction {
    gap: 8px;
    padding: 16px 8px;
    flex-wrap: wrap;
  }

  .transaction span {
    min-width: 120px;
  }

  .transaction small {
    font-size: 11px;
  }

  .transaction .delete {
    padding: 6px 9px;
  }
}
</style>