<script>
  import { onMount } from 'svelte';
  import './settings.css';
  import {
    currencies, monthStartDays, themes, alertOptions, categoryColors,
    defaultSettings, loadSettings, saveSettings, validateProfile,
    addCategory, initials, exportData, navLinks, shortName
  } from './settings.js';

  let s = $state(defaultSettings());
  let errors = $state({});
  let notice = $state('');

  // Load saved settings once the page opens in the browser.
  onMount(() => {
    s = loadSettings();
  });

  function say(message) {
    notice = message;
    setTimeout(() => (notice = ''), 3000);
  }

  function save() {
    errors = validateProfile(s.profile);
    if (Object.keys(errors).length > 0) return say('Please fix the highlighted fields.');
    saveSettings(s);
    say('Changes saved.');
  }

  function addCustomCategory() {
    const name = prompt('Name of the new category:');
    if (name) s.categories = addCategory(s.categories, name);
  }

  // These two are placeholders until the backend and login are ready.
  function signOut() {
    say('Sign out will be connected when login is ready.');
  }
  function deleteAccount() {
    if (confirm('Delete your account and all financial history? This cannot be undone.')) {
      say('Account deletion will be connected to the backend.');
    }
  }
</script>

<div class="st-shell">
  <!-- SIDEBAR -->
  <aside class="st-sidebar">
    <div class="st-brand">PennyWise</div>

    <nav class="st-nav" aria-label="Main">
      {#each navLinks as link}
        <a
          href={link.href}
          class="st-nav-link"
          class:active={link.label === 'Settings'}
          aria-current={link.label === 'Settings' ? 'page' : undefined}
        >
          <span class="st-nav-icon" aria-hidden="true">{link.icon}</span>
          {link.label}
        </a>
      {/each}
    </nav>

    <div class="st-user">
      <span class="st-user-avatar" aria-hidden="true">{initials(s.profile.name) || 'U'}</span>
      <span>
        <strong>{shortName(s.profile.name)}</strong>
        <small>₦ Personal</small>
      </span>
    </div>
  </aside>

  <div class="st-main">
    <!-- TOP BAR -->
    <header class="st-topbar">
      <span class="st-topbar-title">PennyWise Nigeria</span>
      <div class="st-topbar-right">
        <span class="st-badge">NDPR Secured</span>
        <span class="st-user-avatar" aria-label="Your account">{initials(s.profile.name) || 'U'}</span>
      </div>
    </header>

<div class="st-page">
  <header class="st-head">
    <div>
      <p class="st-eyebrow">Account &amp; Security <span>• Tier 2 verified</span></p>
      <h1>Settings</h1>
      <p class="st-subtitle">Manage your profile, preferences, and account security</p>
    </div>
    <button class="st-btn-primary" onclick={save}>Save changes</button>
  </header>

  {#if notice}
    <p class="st-notice" role="status">{notice}</p>
  {/if}

  <div class="st-grid">
    <!-- LEFT COLUMN -->
    <div class="st-col">
      <section class="st-card">
        <div class="st-card-head">
          <span class="st-icon" aria-hidden="true">◧</span>
          <div>
            <h2>Profile Information</h2>
            <p class="st-note">Update your personal details and contact points</p>
          </div>
          <span class="st-avatar" aria-hidden="true">{initials(s.profile.name)}</span>
        </div>

        <label class="st-field">
          <span class="st-label">Full Legal Name</span>
          <input class="st-input" class:invalid={errors.name} bind:value={s.profile.name} />
          {#if errors.name}<span class="st-error">{errors.name}</span>{/if}
        </label>

        <div class="st-row">
          <label class="st-field">
            <span class="st-label">Email Address</span>
            <input class="st-input" type="email" class:invalid={errors.email} bind:value={s.profile.email} />
            {#if errors.email}<span class="st-error">{errors.email}</span>{/if}
          </label>
          <label class="st-field">
            <span class="st-label">Phone Number</span>
            <input class="st-input" type="tel" class:invalid={errors.phone} bind:value={s.profile.phone} />
            {#if errors.phone}<span class="st-error">{errors.phone}</span>{/if}
          </label>
        </div>
      </section>

      <section class="st-card">
        <div class="st-card-head">
          <span class="st-icon" aria-hidden="true">⚙</span>
          <div>
            <h2>Regional &amp; Display Preferences</h2>
            <p class="st-note">Configure currency formatting and reporting horizons</p>
          </div>
        </div>

        <div class="st-row">
          <label class="st-field">
            <span class="st-label">Base Currency</span>
            <select class="st-input" bind:value={s.currency}>
              {#each currencies as c}<option>{c}</option>{/each}
            </select>
          </label>
          <label class="st-field">
            <span class="st-label">Month Start Day</span>
            <select class="st-input" bind:value={s.monthStart}>
              {#each monthStartDays as d}<option>{d}</option>{/each}
            </select>
          </label>
        </div>

        <div class="st-field">
          <span class="st-label">Interface Theme</span>
          <div class="st-seg" role="group" aria-label="Interface theme">
            {#each themes as t}
              <button
                type="button"
                class="st-seg-btn"
                class:active={s.theme === t}
                aria-pressed={s.theme === t}
                onclick={() => (s.theme = t)}
              >{t}</button>
            {/each}
          </div>
        </div>
      </section>

      <section class="st-card">
        <div class="st-card-head">
          <span class="st-icon" aria-hidden="true">▦</span>
          <div>
            <h2>Ledger Categories</h2>
            <p class="st-note">Classifications tagged on inward &amp; outward cashflows</p>
          </div>
          <button class="st-btn-soft" onclick={addCustomCategory}>+ Add custom category</button>
        </div>

        <ul class="st-chips">
          {#each s.categories as c}
            <li class="st-chip">
              <span class="st-dot" style="background:{categoryColors[c] ?? '#0b6b3a'}"></span>{c}
            </li>
          {/each}
        </ul>
      </section>
    </div>

    <!-- RIGHT COLUMN -->
    <div class="st-col">
      <section class="st-card">
        <div class="st-card-head">
          <span class="st-icon" aria-hidden="true">♪</span>
          <div>
            <h2>Alerts &amp; Digests</h2>
            <p class="st-note">Control real-time updates and push triggers</p>
          </div>
        </div>

        {#each alertOptions as a}
          <label class="st-alert">
            <input type="checkbox" bind:checked={s.alerts[a.key]} />
            <span>
              <strong>{a.title}</strong>
              <small>{a.note}</small>
            </span>
          </label>
        {/each}
      </section>

      <section class="st-card">
        <div class="st-card-head">
          <span class="st-icon" aria-hidden="true">⛨</span>
          <div>
            <h2>Data &amp; Access</h2>
            <p class="st-note">Download audit logs or terminate account credentials</p>
          </div>
        </div>

        <div class="st-row">
          <button class="st-btn-outline" onclick={() => exportData(s)}>Export my data</button>
          <button class="st-btn-soft st-wide" onclick={signOut}>Sign out</button>
        </div>

        <div class="st-danger">
          <h3>⚠ Danger Zone</h3>
          <p>Permanently delete your account and all financial history. This operation is immediate and irreversible.</p>
          <button class="st-btn-danger" onclick={deleteAccount}>Delete account</button>
        </div>
      </section>

      <aside class="st-vault">
        <strong>CBN-Compliant Vault</strong>
        <p>Financial assets encrypted with 256-bit AES protocols under NDPR regulatory guidelines.</p>
      </aside>
    </div>
  </div>
</div>
  </div>
</div>