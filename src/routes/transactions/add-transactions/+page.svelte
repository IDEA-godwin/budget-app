<script>
  import { goto } from '$app/navigation';
  import { loadTransactions, saveTransactions } from '../../../lib/storage.js';
  import AddTransactionForm from '../../../lib/components/dashboard/AddTransactionForm.svelte';

  let newName = $state('');
  let newAmount = $state('');
  let newCategory = $state('Food');
  let newType = $state('Expense');

  // What happens when the user clicks Save
  function save(event) {
    event.preventDefault();
    const value = Math.abs(Number(newAmount));

    saveTransactions([
      {
        id: Date.now(),
        date: new Date().toISOString().slice(0, 10),
        description: newName.trim(),
        category: newCategory,
        amount: newType === 'Income' ? value : -value
      },
      ...loadTransactions()
    ]);

    goto('/transactions');
  }

  // What happens when the user clicks Cancel
  function cancel() {
    goto('/transactions');
  }
</script>

<AddTransactionForm
  bind:newName
  bind:newAmount
  bind:newCategory
  bind:newType
  onSubmit={save}
  onCancel={cancel}
/>