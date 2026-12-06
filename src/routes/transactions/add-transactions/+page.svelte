<script>
  // @ts-nocheck
    import { goto } from '$app/navigation';
    import './add-transactions.css';
    import {
      categories, emptyForm, validateTransaction, saveNewTransaction
    } from './add-transactions.js';
  
    let form = $state(emptyForm());
    let errors = $state({});
  
    function submit(event) {
      event.preventDefault(); // stop the browser reloading the page
      errors = validateTransaction(form);
      if (Object.keys(errors).length > 0) return; // stop if anything is wrong
      saveNewTransaction(form);
      goto('/transactions'); // go back to the list
    }
  </script>
  
  <div class="add-page">
    <a class="add-back" href="/transactions">← Back to transactions</a>
  
    <h1 class="add-title">Add transaction</h1>
    <p class="add-subtitle">Record money coming in or going out of your account</p>
  
    <form class="add-card" onsubmit={submit} novalidate>
      <label class="add-field">
        <span class="add-label">Transaction type</span>
        <select class="add-input" bind:value={form.kind}>
          <option value="expense">Expense (money going out)</option>
          <option value="income">Income (money coming in)</option>
        </select>
      </label>
  
      <label class="add-field">
        <span class="add-label">Amount</span>
        <div class="add-money" class:invalid={errors.amount}>
          <span class="add-currency">₦</span>
          <input type="number" min="0" step="0.01" placeholder="0.00" bind:value={form.amount} />
        </div>
        {#if errors.amount}<span class="add-error">{errors.amount}</span>{/if}
      </label>
  
      <label class="add-field">
        <span class="add-label">Description</span>
        <input
          class="add-input"
          class:invalid={errors.description}
          type="text"
          placeholder="e.g. Shoprite groceries"
          bind:value={form.description}
        />
        {#if errors.description}<span class="add-error">{errors.description}</span>{/if}
      </label>
  
      <div class="add-row">
        <label class="add-field">
          <span class="add-label">Category</span>
          <select class="add-input" bind:value={form.category}>
            {#each categories as c}
              <option>{c}</option>
            {/each}
          </select>
        </label>
  
        <label class="add-field">
          <span class="add-label">Date</span>
          <input class="add-input" class:invalid={errors.date} type="date" bind:value={form.date} />
          {#if errors.date}<span class="add-error">{errors.date}</span>{/if}
        </label>
      </div>
  
      <div class="add-actions">
        <button type="submit" class="add-btn-primary">Save transaction</button>
        <a class="add-cancel" href="/transactions">Cancel</a>
      </div>
    </form>
  </div>