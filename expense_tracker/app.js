'use strict';

const STORAGE_KEY = 'expenses';

const CATEGORY_COLORS = {
  Food:          '#f59e0b',
  Transport:     '#3b82f6',
  Housing:       '#8b5cf6',
  Entertainment: '#ec4899',
  Healthcare:    '#10b981',
  Shopping:      '#f97316',
  Utilities:     '#06b6d4',
  Other:         '#6b7280',
};

/* ── Storage ── */

function loadExpenses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveExpenses(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

/* ── Formatting ── */

function fmtMoney(n) {
  return '₹' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/* ── Category badge ── */

function categoryBadge(cat) {
  const color = CATEGORY_COLORS[cat] || '#6b7280';
  return `<span class="badge" style="background:${color}18;color:${color}">
    <span class="badge-dot" style="background:${color}"></span>${cat}
  </span>`;
}

/* ── Sort state ── */

let sortKey = 'date';
let sortDir = 'desc';

/* ── Render Expenses Table ── */

function renderExpenseTable() {
  const expenses = loadExpenses();
  const month    = document.getElementById('filter-month').value;
  const category = document.getElementById('filter-category').value;

  let filtered = expenses.slice();
  if (month)    filtered = filtered.filter(e => e.date.startsWith(month));
  if (category) filtered = filtered.filter(e => e.category === category);

  filtered.sort((a, b) => {
    let av = a[sortKey], bv = b[sortKey];
    if (sortKey === 'amount') { av = Number(av); bv = Number(bv); }
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const tbody     = document.getElementById('expense-tbody');
  const empty     = document.getElementById('empty-state');
  const footer    = document.getElementById('table-footer');
  const countEl   = document.getElementById('expense-count');
  const totalEl   = document.getElementById('expense-total');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    footer.classList.add('hidden');
    return;
  }

  empty.classList.add('hidden');
  footer.classList.remove('hidden');

  const total = filtered.reduce((s, e) => s + e.amount, 0);
  countEl.textContent = `${filtered.length} expense${filtered.length !== 1 ? 's' : ''}`;
  totalEl.textContent = fmtMoney(total);

  tbody.innerHTML = filtered.map(e => `
    <tr>
      <td>${fmtDate(e.date)}</td>
      <td>${categoryBadge(e.category)}</td>
      <td class="td-amount">${fmtMoney(e.amount)}</td>
      <td class="td-desc" title="${escHtml(e.description)}">${escHtml(e.description) || '<span style="color:var(--text-light)">—</span>'}</td>
      <td class="td-actions">
        <button class="btn-icon edit" data-id="${e.id}" title="Edit" aria-label="Edit expense">✏️</button>
        <button class="btn-icon delete" data-id="${e.id}" title="Delete" aria-label="Delete expense">🗑️</button>
      </td>
    </tr>
  `).join('');

  updateSortIndicators();
}

function escHtml(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function updateSortIndicators() {
  document.querySelectorAll('th[data-sort]').forEach(th => {
    th.classList.remove('sorted-asc', 'sorted-desc');
    if (th.dataset.sort === sortKey) th.classList.add(`sorted-${sortDir}`);
  });
}

/* ── Render Summary ── */

function renderSummary() {
  const month = document.getElementById('summary-month').value || currentMonth();
  const all   = loadExpenses().filter(e => e.date.startsWith(month));

  document.getElementById('stat-total').textContent = fmtMoney(all.reduce((s, e) => s + e.amount, 0));
  document.getElementById('stat-count').textContent = all.length;
  document.getElementById('stat-avg').textContent   = all.length ? fmtMoney(all.reduce((s,e)=>s+e.amount,0)/all.length) : '$0.00';

  const byCategory = {};
  all.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });

  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const max    = sorted.length ? sorted[0][1] : 1;
  const total  = sorted.reduce((s, [, v]) => s + v, 0);

  document.getElementById('stat-top').textContent = sorted.length ? sorted[0][0] : '—';

  const chart = document.getElementById('category-chart');
  const summaryEmpty = document.getElementById('summary-empty');

  if (sorted.length === 0) {
    chart.innerHTML = '';
    summaryEmpty.classList.remove('hidden');
    return;
  }

  summaryEmpty.classList.add('hidden');
  chart.innerHTML = sorted.map(([cat, amt]) => {
    const pct   = (amt / total * 100).toFixed(1);
    const width  = (amt / max * 100).toFixed(1);
    const color  = CATEGORY_COLORS[cat] || '#6b7280';
    return `
      <div class="chart-row">
        <div class="chart-label">
          <span class="badge-dot" style="background:${color}; width:9px; height:9px; border-radius:50%; flex-shrink:0"></span>
          ${escHtml(cat)}
        </div>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width:${width}%; background:${color}"></div>
        </div>
        <div>
          <div class="chart-value">${fmtMoney(amt)}</div>
          <div class="chart-pct">${pct}%</div>
        </div>
      </div>`;
  }).join('');
}

/* ── Modal ── */

let editingId = null;

function openModal(expense) {
  editingId = expense ? expense.id : null;
  document.getElementById('modal-title').textContent = expense ? 'Edit Expense' : 'Add Expense';
  document.getElementById('form-date').value        = expense ? expense.date : todayISO();
  document.getElementById('form-amount').value      = expense ? expense.amount : '';
  document.getElementById('form-category').value    = expense ? expense.category : '';
  document.getElementById('form-description').value = expense ? expense.description : '';
  clearFormErrors();
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('form-amount').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  editingId = null;
}

function clearFormErrors() {
  ['date', 'amount', 'category'].forEach(f => {
    document.getElementById(`err-${f}`).textContent = '';
    document.getElementById(`form-${f}`).classList.remove('invalid');
  });
}

function validateForm() {
  let ok = true;
  const date     = document.getElementById('form-date').value.trim();
  const amount   = document.getElementById('form-amount').value.trim();
  const category = document.getElementById('form-category').value;

  if (!date) {
    setError('date', 'Date is required.');
    ok = false;
  }
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    setError('amount', 'Enter a valid amount greater than 0.');
    ok = false;
  }
  if (!category) {
    setError('category', 'Please select a category.');
    ok = false;
  }
  return ok;
}

function setError(field, msg) {
  document.getElementById(`err-${field}`).textContent = msg;
  document.getElementById(`form-${field}`).classList.add('invalid');
}

function handleSave(e) {
  e.preventDefault();
  clearFormErrors();
  if (!validateForm()) return;

  const expenses = loadExpenses();
  const entry = {
    date:        document.getElementById('form-date').value,
    amount:      Math.round(parseFloat(document.getElementById('form-amount').value) * 100) / 100,
    category:    document.getElementById('form-category').value,
    description: document.getElementById('form-description').value.trim(),
  };

  if (editingId) {
    const idx = expenses.findIndex(ex => ex.id === editingId);
    if (idx !== -1) expenses[idx] = { ...expenses[idx], ...entry };
  } else {
    entry.id = crypto.randomUUID();
    entry.createdAt = Date.now();
    expenses.push(entry);
  }

  saveExpenses(expenses);
  closeModal();
  renderExpenseTable();
  showToast(editingId ? 'Expense updated.' : 'Expense added.');
}

/* ── Delete ── */

function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  const expenses = loadExpenses().filter(e => e.id !== id);
  saveExpenses(expenses);
  renderExpenseTable();
  if (document.getElementById('tab-summary').classList.contains('active-tab')) renderSummary();
  showToast('Expense deleted.');
}

/* ── Toast ── */

let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

/* ── Tabs ── */

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.getElementById('tab-expenses').classList.toggle('hidden', name !== 'expenses');
  document.getElementById('tab-summary').classList.toggle('hidden', name !== 'summary');
  if (name === 'summary') renderSummary();
}

/* ── Init ── */

function init() {
  // Set default month filters to current month
  const cm = currentMonth();
  document.getElementById('filter-month').value  = cm;
  document.getElementById('summary-month').value = cm;

  renderExpenseTable();

  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  // Open modal
  document.getElementById('btn-add-expense').addEventListener('click', () => openModal(null));

  // Close modal
  document.getElementById('btn-modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-modal-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });

  // Form save
  document.getElementById('expense-form').addEventListener('submit', handleSave);

  // Filters
  document.getElementById('filter-month').addEventListener('change', renderExpenseTable);
  document.getElementById('filter-category').addEventListener('change', renderExpenseTable);
  document.getElementById('btn-clear-filters').addEventListener('click', () => {
    document.getElementById('filter-month').value    = '';
    document.getElementById('filter-category').value = '';
    renderExpenseTable();
  });

  // Summary month
  document.getElementById('summary-month').addEventListener('change', renderSummary);

  // Table sort
  document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (sortKey === key) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortKey = key;
        sortDir = key === 'date' ? 'desc' : 'asc';
      }
      renderExpenseTable();
    });
  });

  // Table actions (edit / delete) — event delegation
  document.getElementById('expense-tbody').addEventListener('click', e => {
    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.classList.contains('edit')) {
      const expense = loadExpenses().find(ex => ex.id === id);
      if (expense) openModal(expense);
    } else if (btn.classList.contains('delete')) {
      deleteExpense(id);
    }
  });

  // Keyboard: close modal on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

document.addEventListener('DOMContentLoaded', init);
