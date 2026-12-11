<script>
  import { onMount } from 'svelte';
  import { initSettings } from './settings.js';
  import './settings.css';

  onMount(() => initSettings());
</script>

<svelte:head>
  <title>Settings | Pennywise</title>
  <meta name="description" content="Manage your Pennywise account settings." />
</svelte:head>

<div class="settings-app">
  <aside class="sidebar">
    <a class="side-brand" href="/dashboard"><span class="brand-mark">P</span><span>Pennywise</span></a>
    <nav aria-label="Main navigation">
      <a href="/dashboard">? <span>Dashboard</span></a>
      <a href="/transactions">? <span>Transactions</span></a>
      <a href="/dashboard">? <span>Budgets</span></a>
      <a href="/dashboard">? <span>Savings goals</span></a>
      <a href="/dashboard">? <span>Reports</span></a>
      <a class="active" href="/settings" aria-current="page">? <span>Settings</span></a>
    </nav>
    <div class="user-mini"><span class="avatar">U</span><span><strong>My account</strong><small>Pennywise user</small></span></div>
  </aside>

  <main class="content">
    <header class="topbar"><a class="mobile-brand" href="/dashboard">Pennywise</a><span class="secure">? Secure account</span></header>
    <section class="heading-row">
      <div><p class="kicker">ACCOUNT &amp; SECURITY · SETTINGS</p><h1>Settings</h1><p class="subtitle">Manage your profile, preferences, and account security</p></div>
      <button class="primary-button" type="submit" form="settings-form">? Save changes</button>
    </section>
    <p class="status" data-settings-status role="status" aria-live="polite"></p>

    <form id="settings-form" data-settings-form>
      <div class="columns">
        <div class="left-column">
          <section class="card">
            <div class="card-heading"><span class="icon">?</span><div><h2>Profile Information</h2><p>Update your personal details and contact points</p></div><span class="profile-avatar">U</span></div>
            <label>Full legal name<input data-settings-field="profile.fullName" autocomplete="name" placeholder="Your full name" /></label>
            <div class="field-pair">
              <label>Email address<input data-settings-field="profile.email" type="email" autocomplete="email" placeholder="you@example.com" /></label>
              <label>Phone number<input data-settings-field="profile.phone" type="tel" autocomplete="tel" placeholder="+234 800 000 0000" /></label>
            </div>
          </section>

          <section class="card">
            <div class="card-heading"><span class="icon">?</span><div><h2>Regional &amp; Display Preferences</h2><p>Configure currency formatting and reporting horizons</p></div></div>
            <div class="field-pair">
              <label>Base currency<select data-settings-field="currency"><option value="NGN">Nigerian Naira (?)</option><option value="USD">US Dollar ($)</option><option value="GBP">British Pound (£)</option><option value="EUR">Euro (€)</option></select></label>
              <label>Month start day<select data-settings-field="monthStart"><option value="1">1st of the month</option><option value="salary">Salary day</option><option value="15">15th of the month</option></select></label>
            </div>
            <fieldset><legend>Interface theme</legend><div class="theme-options"><button type="button" data-settings-theme="light">¤ Light</button><button type="button" data-settings-theme="dark">? Dark</button><button type="button" data-settings-theme="system">? System</button></div></fieldset>
          </section>

          <section class="card">
            <div class="card-heading category-heading"><span class="icon">?</span><div><h2>Ledger Categories</h2><p>Classifications tagged on inward and outward cashflows</p></div><button class="secondary-button" type="button" data-settings-add-category>+ Add custom category</button></div>
            <div class="categories" data-settings-categories></div>
          </section>
        </div>

        <div class="right-column">
          <section class="card">
            <div class="card-heading"><span class="icon">?</span><div><h2>Alerts &amp; Digests</h2><p>Control real-time updates and push triggers</p></div></div>
            <label class="toggle-row"><input type="checkbox" data-settings-field="alerts.budgetWarning" /><span><strong>Budget warning threshold</strong><small>Notify when spending crosses 80% of a budget.</small></span></label>
            <label class="toggle-row"><input type="checkbox" data-settings-field="alerts.weeklySummary" /><span><strong>Weekly spending summary</strong><small>Get a weekly summary of your spending.</small></span></label>
            <label class="toggle-row"><input type="checkbox" data-settings-field="alerts.milestones" /><span><strong>Milestone celebrations</strong><small>Celebrate progress toward savings goals.</small></span></label>
          </section>

          <section class="card">
            <div class="card-heading"><span class="icon">?</span><div><h2>Data &amp; Access</h2><p>Export your settings or manage your session</p></div></div>
            <div class="action-row"><button class="text-button" type="button" data-settings-export>? Export my data</button><button class="soft-button" type="button" data-settings-signout>? Sign out</button></div>
            <div class="danger-box"><h3>? Danger zone</h3><p>Account deletion is permanent and requires account service support.</p><button class="danger-button" type="button" data-settings-delete>Delete account</button></div>
          </section>
          <aside class="vault-note"><strong>? &nbsp;Secure settings</strong><span>Your preferences are stored in this browser on this demo.</span></aside>
        </div>
      </div>
    </form>
  </main>
</div>
