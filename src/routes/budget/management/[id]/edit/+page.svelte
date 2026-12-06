<script>
    // @ts-nocheck
    import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import BudgetForm from '../../../../../lib/components/BudgetForm.svelte';
    import { budgets, updateBudget } from '../../../../../lib/budgets.js';
  
    const id = Number(page.params.id);
    let budget = $derived($budgets.find((b) => b.id === id));
  
    function save(data) {
      updateBudget(id, data);
      goto('/budget/management');
    }
  </script>
  
  <div class="page">
    {#if budget}
      <h1>Edit budget</h1>
      <BudgetForm initial={budget} submitLabel="Update budget" onsave={save} />
    {:else}
      <h1>Budget not found</h1>
      <a href="/budget/management">← Back to budgets</a>
    {/if}
  </div>
  
  <style>
    .page {
      max-width: 500px;
      margin: 0 auto;
      padding: 24px 16px;
      font-family: system-ui, sans-serif;
    }
  </style>