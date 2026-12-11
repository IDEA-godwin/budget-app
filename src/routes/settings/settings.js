const STORAGE_KEY = 'pennywise_settings';

export const currencies = ['Nigerian Naira (₦)', 'US Dollar ($)', 'British Pound (£)'];
export const monthStartDays = ['1st of the month (salary day)', '25th of the month', '28th of the month', 'Last working day'];
export const themes = ['Light', 'Dark', 'System'];

// The sidebar links. Icons are simple placeholders.
export const navLinks = [
  { label: 'Dashboard', href: '/', },
  { label: 'Transactions', href: '/transactions',  },
  { label: 'Budgets', href: '/budgets',  },
  { label: 'Savings goals', href: '/savings-goals', },
  { label: 'Reports', href: '/reports',  },
  { label: 'Settings', href: '/settings',  }
];

// Colours for the dot beside each category. Custom categories get a default green.
export const categoryColors = {
  Food: '#d97706', Transport: '#2563eb', Rent: '#0b6b3a', Utilities: '#7c3aed',
  Shopping: '#e11d48', Others: '#6b7280', Education: '#0284c7', Healthcare: '#059669'
};

export const alertOptions = [
  { key: 'budget', title: 'Budget warning threshold', note: 'Instant push notification when spending crosses 80% of any allocated budget envelope.' },
  { key: 'weekly', title: 'Weekly spending summary', note: 'Automated digest sent via email every Monday morning with net outflow analytics.' },
  { key: 'milestone', title: 'Milestone celebrations', note: 'Celebration banner and SMS prompt when savings target reaches 25%, 50%, 75%, and 100%.' }
];

// A fresh copy of the starting settings (sample data until the backend is ready).
export function defaultSettings() {
  return {
    profile: { name: 'Tunde Adebayo', email: 'tunde.adebayo@gmail.com', phone: '+234 803 123 4567' },
    currency: currencies[0],
    monthStart: monthStartDays[0],
    theme: 'Light',
    alerts: { budget: true, weekly: true, milestone: true },
    categories: ['Food', 'Transport', 'Rent', 'Utilities', 'Shopping', 'Others', 'Education', 'Healthcare']
  };
}

// Loads saved settings from the browser. Falls back to the defaults.
export function loadSettings() {
  try {
    const saved = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...defaultSettings(), ...JSON.parse(saved) };
  } catch (e) {
    // broken saved data: ignore it
  }
  return defaultSettings();
}

export function saveSettings(settings) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// Returns an object of error messages. An empty object {} means all is fine.
export function validateProfile(p) {
  const errors = {};
  if (!p.name.trim()) errors.name = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) errors.email = 'Enter a valid email address.';
  if (p.phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a valid phone number.';
  return errors;
}

// Returns a new list with the category added (no blanks, no duplicates).
export function addCategory(list, name) {
  const clean = name.trim();
  if (!clean || list.some((c) => c.toLowerCase() === clean.toLowerCase())) return list;
  return [...list, clean];
}

// 'Tunde Adebayo' becomes 'TA'
export function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

// Downloads the settings as a file.
export function exportData(settings) {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pennywise-data.json';
  link.click();
  URL.revokeObjectURL(url);
}



// 'Tunde Adebayo' becomes 'Tunde A.'
export function shortName(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'User';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}