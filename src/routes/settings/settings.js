const STORAGE_KEY = 'pennywise-settings';

const defaultSettings = {
  profile: { fullName: '', email: '', phone: '' },
  currency: 'NGN',
  monthStart: '1',
  theme: 'system',
  alerts: {
    budgetWarning: true,
    weeklySummary: true,
    milestones: true
  },
  categories: ['Food', 'Transport', 'Rent', 'Utilities', 'Shopping', 'Others', 'Education', 'Healthcare']
};

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return saved ? { ...defaultSettings, ...saved, profile: { ...defaultSettings.profile, ...saved.profile }, alerts: { ...defaultSettings.alerts, ...saved.alerts } } : structuredClone(defaultSettings);
  } catch {
    return structuredClone(defaultSettings);
  }
}

function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

export function initSettings(root = document) {
  let settings = readSettings();
  const form = root.querySelector('[data-settings-form]');
  const status = root.querySelector('[data-settings-status]');
  const say = (text) => { if (status) status.textContent = text; };

  root.querySelectorAll('[data-settings-field]').forEach((field) => {
    const key = field.dataset.settingsField;
    const value = key.split('.').reduce((obj, part) => obj?.[part], settings);
    if (value !== undefined) {
      if (field.type === 'checkbox') field.checked = Boolean(value);
      else field.value = value;
    }
  });
  root.querySelectorAll('[data-settings-theme]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.settingsTheme === settings.theme));
  });
  applyTheme(settings.theme);

  root.querySelector('[data-settings-categories]')?.replaceChildren(...settings.categories.map((name) => {
    const chip = document.createElement('span');
    chip.className = 'category-chip';
    chip.textContent = name;
    return chip;
  }));

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    root.querySelectorAll('[data-settings-field]').forEach((field) => {
      const key = field.dataset.settingsField.split('.');
      const value = field.type === 'checkbox' ? field.checked : field.value;
      let target = settings;
      for (const part of key.slice(0, -1)) target = target[part];
      target[key.at(-1)] = value;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    applyTheme(settings.theme);
    say('Settings saved on this device.');
  });

  root.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('[data-settings-theme]')) {
      settings.theme = button.dataset.settingsTheme;
      root.querySelectorAll('[data-settings-theme]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      applyTheme(settings.theme);
      say(`Theme set to ${settings.theme}. Save changes to keep it.`);
    }
    if (button.matches('[data-settings-add-category]')) {
      const name = window.prompt('Enter a category name:')?.trim();
      if (!name) return;
      if (settings.categories.some((item) => item.toLowerCase() === name.toLowerCase())) return say('That category already exists.');
      settings.categories.push(name);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      const list = root.querySelector('[data-settings-categories]');
      if (list) {
        const chip = document.createElement('span'); chip.className = 'category-chip'; chip.textContent = name; list.append(chip);
      }
      say(`Added ${name}.`);
    }
    if (button.matches('[data-settings-export]')) {
      const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a');
      link.href = url; link.download = 'pennywise-settings.json'; link.click(); URL.revokeObjectURL(url);
      say('Settings export downloaded.');
    }
    if (button.matches('[data-settings-signout]')) {
      if (window.confirm('Sign out of Pennywise?')) window.location.assign('/login');
    }
    if (button.matches('[data-settings-delete]')) {
      say('Account deletion needs a secure server-side account service; no account data was deleted.');
    }
  });
}
