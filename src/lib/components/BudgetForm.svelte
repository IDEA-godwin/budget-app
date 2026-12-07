<script>
// @ts-nocheck
    import { categories, periods } from '../budgets.js';
  
    let { initial = {}, submitLabel = 'Save budget', onsave } = $props();
  
    let name = $state(initial.name ?? '');
    let category = $state(initial.category ?? categories[0]);
    let limit = $state(initial.limit ?? '');
    let period = $state(initial.period ?? 'monthly');
    let error = $state('');
  
    function handleSubmit(event) {
      event.preventDefault();
  
      if (!name.trim()) {
        error = 'Please enter a budget name.';
        return;
      }
      if (!(Number(limit) > 0)) {
        error = 'The limit must be more than 0.';
        return;
      }
  
      error = '';
      onsave({ name: name.trim(), category, limit: Number(limit), period });
    }
  </script>
  
  <form onsubmit={handleSubmit}>
    <label>
      Budget name
      <input type="text" bind:value={name} placeholder="e.g. Groceries" />
    </label>
  
    <label>
      Category
      <select bind:value={category}>
        {#each categories as c}
          <option value={c}>{c}</option>
        {/each}
      </select>
    </label>
  
    <label>
      Spending limit (&#8358)
      <input type="number" min="1" step="0.01" bind:value={limit} />
    </label>
  
    <label>
      Period
      <select bind:value={period}>
        {#each periods as p}
          <option value={p}>{p}</option>
        {/each}
      </select>
    </label>
  
    {#if error}
      <p class="error">{error}</p>
    {/if}
  
    <div class="buttons">
      <button type="submit" class="primary">{submitLabel}</button>
      <a href="/budget/management" class="cancel">Cancel</a>
    </div>
  </form>
  
  <style>
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
  
    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-weight: 600;
    }
  
    input,
    select {
      padding: 10px 12px;
      border: 1px solid #ccc;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 400;
    }
  
    .error {
      color: #d12f2f;
      margin: 0;
    }
  
    .buttons {
      display: flex;
      gap: 12px;
      align-items: center;
    }
  
    .primary {
      background: #2e7d32;
      color: white;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
    }
  
    .primary:hover {
      background: #1b5e20;
    }
  
    .cancel {
      color: #555;
    }
  </style>