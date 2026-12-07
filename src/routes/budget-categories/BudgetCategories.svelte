<script>
  import { onMount } from "svelte";

  const currency = "₦";

  const defaults = [
    { id: "food", name: "Food & Groceries", icon: "🛒", limit: 0, spent: 0 },
    { id: "transport", name: "Transportation", icon: "🚌", limit: 0, spent: 0 },
    { id: "entertainment", name: "Entertainment", icon: "🎬", limit: 0, spent: 0 },
    { id: "bills", name: "Bills & Utilities", icon: "💡", limit: 0, spent: 0 },
  ];

  let categories = $state(defaults.map((c) => ({ ...c })));
  let amounts = $state({});
  let loaded = $state(false);

  onMount(() => {
    try {
      const saved = localStorage.getItem("pennywise-categories");
      if (saved) categories = JSON.parse(saved);
    } catch {
      // ignore bad saved data
    }
    loaded = true;
  });

  $effect(() => {
    if (!loaded) return;
    localStorage.setItem("pennywise-categories", JSON.stringify(categories));
  });

  let totalLimit = $derived(
    categories.reduce((sum, c) => sum + (Number(c.limit) || 0), 0)
  );
  let totalSpent = $derived(categories.reduce((sum, c) => sum + c.spent, 0));
  let totalRemaining = $derived(totalLimit - totalSpent);
  let totalRatio = $derived(totalLimit > 0 ? totalSpent / totalLimit : 0);

  function money(n) {
    return (
      currency +
      Number(n).toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function statusOf(spent, limit) {
    const l = Number(limit) || 0;
    if (l <= 0) return "none";
    const r = spent / l;
    if (r > 1) return "over";
    if (r >= 0.75) return "warning";
    return "good";
  }

  function ratio(c) {
    const l = Number(c.limit) || 0;
    return l > 0 ? c.spent / l : 0;
  }

  function statusText(c) {
    const s = statusOf(c.spent, c.limit);
    if (s === "none") return "Set a limit to track progress";
    if (s === "over") return `Over budget by ${money(c.spent - c.limit)}`;
    if (s === "warning") return `Almost there: ${money(c.limit - c.spent)} left`;
    return `${money(c.limit - c.spent)} left`;
  }

  function addSpending(id) {
    const value = Number(amounts[id]);
    if (!value || value <= 0) return;
    const category = categories.find((c) => c.id === id);
    if (category) category.spent += value;
    amounts[id] = "";
  }

  function resetCategory(id) {
    const category = categories.find((c) => c.id === id);
    if (category) category.spent = 0;
  }

  function resetAll() {
    if (confirm("Reset all spending to zero? Your limits will be kept.")) {
      categories.forEach((c) => (c.spent = 0));
    }
  }
</script>

<div class="page">
  <div class="container">
    <h1>Budget Categories</h1>

    <div class="card summary">
      <div class="summary-numbers">
        <div>
          <span class="label">Total budget</span>
          <strong>{money(totalLimit)}</strong>
        </div>
        <div>
          <span class="label">Total spent</span>
          <strong>{money(totalSpent)}</strong>
        </div>
        <div>
          <span class="label">Remaining</span>
          <strong class:negative={totalRemaining < 0}>{money(totalRemaining)}</strong>
        </div>
      </div>

      <div class="bar">
        <div
          class="fill {statusOf(totalSpent, totalLimit)}"
          style="width: {Math.min(100, totalRatio * 100)}%"
        ></div>
      </div>

      <button class="link" onclick={resetAll}>Reset all spending</button>
    </div>

    <div class="grid">
      {#each categories as category (category.id)}
        {@const status = statusOf(category.spent, category.limit)}
        <div class="card">
          <div class="top">
            <span class="icon">{category.icon}</span>
            <h3>{category.name}</h3>
          </div>

          <label class="limit">
            Spending limit
            <div class="input-wrap">
              <span class="prefix">{currency}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                bind:value={category.limit}
              />
            </div>
          </label>

          <div class="progress-info">
            <span>{money(category.spent)} spent</span>
            <span>{Math.round(ratio(category) * 100)}%</span>
          </div>

          <div class="bar">
            <div
              class="fill {status}"
              style="width: {Math.min(100, ratio(category) * 100)}%"
            ></div>
          </div>

          <p class="status-text {status}">{statusText(category)}</p>

          <form
            class="add"
            onsubmit={(e) => {
              e.preventDefault();
              addSpending(category.id);
            }}
          >
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Add spending"
              bind:value={amounts[category.id]}
            />
            <button type="submit">Add</button>
          </form>

          <button class="link" onclick={() => resetCategory(category.id)}>
            Reset this category
          </button>
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .page {
    min-height: 100vh;
    padding: 2rem 1rem;
    background: #e3f4ea;
    color: #0b3d2e;
    font-family: "Segoe UI", Arial, sans-serif;
    box-sizing: border-box;
  }
  .container {
    max-width: 800px;
    margin: 0 auto;
  }
  h1 {
    margin: 0 0 1rem;
    color: #0b3d2e;
  }

  .card {
    background: #ffffff;
    border-radius: 14px;
    padding: 1.1rem;
    box-shadow: 0 2px 8px rgba(11, 61, 46, 0.08);
  }
  .summary {
    margin-bottom: 1rem;
  }
  .summary-numbers {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.8rem;
    margin-bottom: 0.8rem;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: #5d7468;
  }
  .summary-numbers strong {
    font-size: 1.25rem;
    color: #15803d;
  }
  .summary-numbers strong.negative {
    color: #dc2626;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1rem;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 0.9rem;
  }
  .icon {
    font-size: 1.6rem;
  }
  h3 {
    margin: 0;
    font-size: 1.05rem;
  }

  .limit {
    display: block;
    font-size: 0.85rem;
    color: #5d7468;
    margin-bottom: 0.9rem;
  }
  .input-wrap {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.3rem;
  }
  .prefix {
    font-weight: 700;
    color: #15803d;
  }
  input {
    width: 100%;
    padding: 0.55rem 0.7rem;
    font-size: 0.95rem;
    border: 1px solid #cfe3d7;
    border-radius: 8px;
    background: #f8fcf9;
    color: #0b3d2e;
    box-sizing: border-box;
  }

  .progress-info {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    margin-bottom: 0.4rem;
  }
  .bar {
    height: 10px;
    background: #e1eae5;
    border-radius: 999px;
    overflow: hidden;
  }
  .fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.3s;
  }
  .fill.good,
  .fill.none {
    background: #22a45d;
  }
  .fill.warning {
    background: #f59e0b;
  }
  .fill.over {
    background: #dc2626;
  }

  .status-text {
    font-size: 0.85rem;
    margin: 0.5rem 0 0.9rem;
    color: #5d7468;
  }
  .status-text.warning {
    color: #b45309;
  }
  .status-text.over {
    color: #dc2626;
    font-weight: 600;
  }

  .add {
    display: flex;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
  }
  button {
    cursor: pointer;
    font-family: inherit;
  }
  .add button {
    padding: 0.5rem 1rem;
    background: #15803d;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
  }
  .add button:hover {
    background: #116c33;
  }
  .link {
    background: none;
    border: none;
    color: #5d7468;
    font-size: 0.8rem;
    padding: 0;
    text-decoration: underline;
  }
</style>