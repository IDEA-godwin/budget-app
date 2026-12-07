<script>
    // @ts-nocheck
    import { goto } from '$app/navigation';
    import BudgetForm from '../../../../lib/components/BudgetForm.svelte';
    import { addBudget } from '../../../../lib/budgets.js';
  
    function save(data) {
      addBudget(data);
      goto('/budget/management');
    }
  </script>
  
  <div class="page">
    <h1>Create budget</h1>
    <BudgetForm submitLabel="Create budget" onsave={save} />
  </div>
  
  <style>
    .page {
      max-width: 500px;
      margin: 0 auto;
      padding: 24px 16px;
      font-family: system-ui, sans-serif;
    }
  </style>