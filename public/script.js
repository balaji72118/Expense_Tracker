const categories = {
  expense: [
    { value: 'friends', label: 'Friends' },
    { value: 'other_expense', label: 'Other expense' },
    { value: 'sip', label: 'SIP' },
    { value: 'mobile_bill', label: 'Mobile bill' },
    { value: 'wifi', label: 'Wifi' }
  ],
  income: [
    { value: 'salary', label: 'Salary' },
    { value: 'from_friends', label: 'From friends' },
    { value: 'other_income', label: 'Other income' }
  ]
};

const categoryLabel = {};
categories.expense.concat(categories.income).forEach(c => { categoryLabel[c.value] = c.label; });

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function fmt(n) {
  return '\u20b9' + Math.round(n).toLocaleString('en-IN');
}

function updateCategoryOptions() {
  const kind = document.getElementById('tx-kind').value;
  const sel = document.getElementById('tx-category');
  sel.innerHTML = '';
  categories[kind].forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.value;
    opt.textContent = c.label;
    sel.appendChild(opt);
  });
}

async function loadSummary() {
  const res = await fetch('/api/summary');
  const data = await res.json();
  const balanceEl = document.getElementById('stat-balance');
  const friendsEl = document.getElementById('stat-friends');
  balanceEl.textContent = fmt(data.balance);
  balanceEl.style.color = data.balance < 0 ? '#a32d2d' : '#1a1a18';
  document.getElementById('stat-income').textContent = fmt(data.income);
  document.getElementById('stat-expense').textContent = fmt(data.expense);
  friendsEl.textContent = fmt(data.friendsBalance);
  friendsEl.style.color = data.friendsBalance < 0 ? '#a32d2d' : '#0f6e56';
}

async function loadTransactions() {
  const res = await fetch('/api/transactions');
  const rows = await res.json();
  const list = document.getElementById('tx-list');
  list.innerHTML = '';
  const today = todayStr();

  rows.forEach(t => {
    const future = t.date > today;
    const row = document.createElement('div');
    row.className = 'tx-row';
    row.innerHTML = `
      <div class="tx-info">
        <p class="tx-desc">${t.description}${future ? ' &middot; upcoming' : ''}</p>
        <p class="tx-meta">${categoryLabel[t.category] || t.category} &middot; ${t.date}</p>
      </div>
      <div class="tx-right">
        <p class="tx-amount" style="color:${t.kind === 'income' ? '#0f6e56' : '#a32d2d'}">
          ${t.kind === 'income' ? '+' : '-'}${fmt(t.amount)}
        </p>
        <button class="tx-delete" data-id="${t.id}" title="Delete">&times;</button>
      </div>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('.tx-delete').forEach(btn => {
    btn.addEventListener('click', async () => {
      await fetch(`/api/transactions/${btn.dataset.id}`, { method: 'DELETE' });
      refresh();
    });
  });
}

async function refresh() {
  await Promise.all([loadSummary(), loadTransactions()]);
}

async function addTransaction() {
  const date = document.getElementById('tx-date').value || todayStr();
  const kind = document.getElementById('tx-kind').value;
  const category = document.getElementById('tx-category').value;
  const description = document.getElementById('tx-desc').value || categoryLabel[category];
  const amount = Number(document.getElementById('tx-amount').value);

  if (!amount || amount <= 0) {
    alert('Enter a valid amount');
    return;
  }

  await fetch('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, kind, category, description, amount })
  });

  document.getElementById('tx-desc').value = '';
  document.getElementById('tx-amount').value = '';
  refresh();
}

document.getElementById('tx-kind').addEventListener('change', updateCategoryOptions);
document.getElementById('add-btn').addEventListener('click', addTransaction);
document.getElementById('tx-date').value = todayStr();

updateCategoryOptions();
refresh();
