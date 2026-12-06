<script>
    // @ts-nocheck
      import { onMount } from 'svelte';
      import './transactions.css';
      import { loadTransactions, saveTransactions } from '#lib/storage.js';
      import {
        PAGE_SIZE, categories, dotColors, naira, prettyDate,
        getTotals, filterTransactions, paginate
      } from './transactions.js';
    
      let transactions = $state([]);
    
      // What the user has chosen.
      let search = $state('');
      let type = $state('all');
      let category = $state('all');
      let min = $state(0);
      let max = $state(500000);
      let page = $state(1);
    
      // Load the saved transactions once the page opens in the browser.
      onMount(() => {
        transactions = loadTransactions();
      });
    
      // These recalculate by themselves whenever something above changes.
      let totals = $derived(getTotals(transactions));
      let filtered = $derived(filterTransactions(transactions, { search, type, category, min, max }));
      let paged = $derived(paginate(filtered, page, PAGE_SIZE));
    
      function setType(value) {
        type = value;
        page = 1;
      }
    
      function remove(id) {
        if (!confirm('Delete this transaction? This cannot be undone.')) return;
        transactions = transactions.filter((t) => t.id !== id);
        saveTransactions(transactions);
      }
    
      function edit(t) {
        const name = prompt('Change the description:', t.description);
        if (!name || !name.trim()) return;
        transactions = transactions.map((x) =>
          x.id === t.id ? { ...x, description: name.trim() } : x
        );
        saveTransactions(transactions);
      }
    </script>
    
    
    
    
    
    
    
    
    
    
    
    <div class="sb-shell">
      <aside class="sb-sidebar">
        <a href="/dashboard" class="sb-brand">PennyWise</a>
    
        <nav class="sb-nav">
          <a href="/dashboard" class="sb-link">Dashboard</a>
          <a href="/transactions" class="sb-link sb-active" aria-current="page">Transactions</a>
          <a href="/budgets" class="sb-link">Budgets</a>
          <a href="/savings-goals" class="sb-link">Savings goals</a>
          <a href="/reports" class="sb-link">Reports</a>
          <a href="/settings" class="sb-link">Settings</a>
        </nav>
    
    
      </aside>
    
      <main class="sb-main">
    
    
    
    
    
    
    <div class="tx-page">
      <div class="tx-head">
        <div>
          <h1>Transactions</h1>
          <p class="tx-subtitle">Track, filter and manage all your Naira inflows and outflows</p>
        </div>
        <a class="tx-btn-primary" href="/transactions/add-transactions">+ Add transaction</a>
      </div>
    
      <section class="tx-cards">
        <div class="tx-card">
          <span class="tx-label">Total inflow (Oct)</span>
          <div class="tx-big tx-green">+{naira(totals.totalIn)}</div>
          <small>{totals.inCount} deposit records</small>
        </div>
        <div class="tx-card">
          <span class="tx-label">Total outflow (Oct)</span>
          <div class="tx-big tx-red">−{naira(totals.totalOut)}</div>
          <small>{totals.outCount} expenditure items</small>
        </div>
        <div class="tx-card">
          <span class="tx-label">Net position</span>
          <div class="tx-big">{totals.net >= 0 ? '+' : '−'}{naira(totals.net)}</div>
        </div>
      </section>
    
      <section class="tx-panel">
        <div class="tx-filter-top">
          <input
            class="tx-input"
            type="search"
            placeholder="Search transactions by description..."
            bind:value={search}
            oninput={() => (page = 1)}
          />
          <div class="tx-tabs">
            <button class="tx-tab" class:active={type === 'all'} onclick={() => setType('all')}>All</button>
            <button class="tx-tab" class:active={type === 'expense'} onclick={() => setType('expense')}>Expenses</button>
            <button class="tx-tab" class:active={type === 'income'} onclick={() => setType('income')}>Income</button>
          </div>
        </div>
    
        <div class="tx-filter-row">
          <label class="tx-field">Category
            <select class="tx-input" bind:value={category} onchange={() => (page = 1)}>
              <option value="all">All Categories</option>
              {#each categories as c}
                <option>{c}</option>
              {/each}
            </select>
          </label>
          <label class="tx-field">Min Amount
            <input class="tx-input" type="number" min="0" bind:value={min} oninput={() => (page = 1)} />
          </label>
          <label class="tx-field">Max Amount
            <input class="tx-input" type="number" min="0" bind:value={max} oninput={() => (page = 1)} />
          </label>
        </div>
      </section>
    
      <section class="tx-panel tx-table-panel">
        <table class="tx-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th class="tx-right">Amount</th>
              <th class="tx-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {#each paged.visible as t (t.id)}
              <tr>
                <td>{prettyDate(t.date)}</td>
                <td>{t.description}</td>
                <td>
                  <span class="tx-pill">
                    <span class="tx-dot" style="background:{dotColors[t.category] ?? '#6b7280'}"></span>
                    {t.category}
                  </span>
                </td>
                <td class="tx-right tx-amount {t.amount > 0 ? 'tx-green' : 'tx-red'}">
                  {t.amount > 0 ? '+' : '−'}{naira(t.amount)}
                </td>
                <td class="tx-right">
                  <button class="tx-link" onclick={() => edit(t)}>Edit</button>
                  <button class="tx-link tx-danger" onclick={() => remove(t.id)}>Delete</button>
                </td>
              </tr>
            {:else}
              <tr>
                <td colspan="5" class="tx-empty">
                  {transactions.length === 0
                    ? 'No transactions yet. Add your first one to get started.'
                    : 'No transactions match your filters.'}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
    
        <div class="tx-foot">
          <span>
            {filtered.length
              ? `Showing ${paged.start + 1}–${paged.start + paged.visible.length} of ${filtered.length} transactions`
              : 'Showing 0 transactions'}
          </span>
    
          <div class="tx-pager">
            <button disabled={paged.current === 1} onclick={() => (page = paged.current - 1)}>Previous</button>
            {#each Array(paged.pages) as _, i}
              <button class:active={paged.current === i + 1} onclick={() => (page = i + 1)}>{i + 1}</button>
            {/each}
            <button disabled={paged.current === paged.pages} onclick={() => (page = paged.current + 1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
    
    
      </main>
    </div>