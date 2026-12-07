<script>
    // @ts-nocheck
    import { budgets, deleteBudget } from '../../../lib/budgets.js';
  
    let confirmingId = $state(null);
  
    let totalLimit = $derived($budgets.reduce((sum, b) => sum + b.limit, 0));
    let totalSpent = $derived($budgets.reduce((sum, b) => sum + b.spent, 0));
  
    const money = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    });
  
    function percent(b) {
      return Math.min(100, Math.round((b.spent / b.limit) * 100));
    }
  
    function remove(id) {
      deleteBudget(id);
      confirmingId = null;
    }
  </script>
  
  <div class="page">
    <div class="header">
      <h1>Budgets</h1>
      <a class="primary" href="/budget/management/new">+ Create budget</a>
    </div>
  
    <div class="summary">
      <span>Total spent</span>
      <strong>{money.format(totalSpent)} / {money.format(totalLimit)}</strong>
    </div>
  
    {#each $budgets as b (b.id)}
      <div class="budget">
        <div class="top">
          <div>
            <h2>{b.name}</h2>
            <p class="meta">{b.category} · {b.period}</p>
          </div>
          <div class="amounts">
            <strong>{money.format(b.spent)} / {money.format(b.limit)}</strong>
            <span>{percent(b)}%</span>
          </div>
        </div>
  
        <div class="bar">
          <div class="fill" class:over={b.spent > b.limit} style="width: {percent(b)}%"></div>
        </div>
  
        <p class="remaining" class:over={b.spent > b.limit}>
          {#if b.spent > b.limit}
            {money.format(b.spent - b.limit)} over budget
          {:else}
            {money.format(b.limit - b.spent)} remaining
          {/if}
        </p>
  
        <div class="actions">
          <a href="/budget/management/{b.id}/edit">Edit</a>
  
          {#if confirmingId === b.id}
            <span>Delete this budget?</span>
            <button class="danger" onclick={() => remove(b.id)}>Yes, delete</button>
            <button onclick={() => (confirmingId = null)}>No</button>
          {:else}
            <button onclick={() => (confirmingId = b.id)}>Delete</button>
          {/if}
        </div>
      </div>
    {:else}
      <p class="empty">No budgets yet. Click "Create budget" to add one.</p>
    {/each}
  </div>
  
  <style>
    .page {
      max-width: 700px;
      margin: 0 auto;
      padding: 24px 16px;
      font-family: system-ui, sans-serif;
    }
  
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 12px;
      flex-wrap: wrap;
    }
  
    h1 {
      margin: 0;
    }
  
    .primary {
      background: #2e7d32;
      color: white;
      padding: 10px 16px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
    }
  
    .primary:hover {
      background: #1b5e20;
    }
  
    .summary {
      display: flex;
      justify-content: space-between;
      padding: 16px;
      margin-bottom: 20px;
      border: 1px solid #e5e5e5;
      border-radius: 10px;
      background: #a5d6a7;
      font-size: 18px;
    }
  
    .budget {
      padding: 16px;
      margin-bottom: 14px;
      border: 1px solid #e5e5e5;
      border-radius: 10px;
      background: #c8e6c9;
    }
  
    .top {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
  
    h2 {
      margin: 0;
      font-size: 18px;
    }
  
    .meta {
      margin: 4px 0 0;
      color: #666;
      font-size: 14px;
      text-transform: capitalize;
    }
  
    .amounts {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }
  
    .amounts span {
      color: #666;
      font-size: 14px;
    }
  
    .bar {
      height: 10px;
      margin: 12px 0 8px;
      background: #eee;
      border-radius: 999px;
      overflow: hidden;
    }
  
    .fill {
      height: 100%;
      background: #1a8f3c;
      border-radius: 999px;
    }
  
    .fill.over {
      background: #d12f2f;
    }
  
    .remaining {
      margin: 0 0 12px;
      color: #555;
      font-size: 14px;
    }
  
    .remaining.over {
      color: #d12f2f;
      font-weight: 600;
    }
  
    .actions {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }
  
    .actions button {
      padding: 6px 12px;
      border: 1px solid #ccc;
      background: white;
      border-radius: 8px;
      cursor: pointer;
    }
  
    .actions button.danger {
      background: #d12f2f;
      border-color: #d12f2f;
      color: white;
    }
  
    .empty {
      text-align: center;
      color: #888;
      padding: 32px;
    }
  </style>