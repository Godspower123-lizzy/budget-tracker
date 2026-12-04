// ---------- Settings ----------
const STORAGE_KEY = "budget-tracker-transactions";
const CATEGORIES = ["Food", "Transport", "Data and airtime", "School", "Church", "Shopping", "Salary", "Allowance", "Other"];

// ---------- State ----------
// Everything the page needs to remember lives in this one object.
const state = {
  transactions: loadTransactions(), // array of objects
  filter: "all",                    // "all" | "income" | "expense"
  category: "all"                   // "all" or one category name
};

// ---------- localStorage ----------
function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return []; // saved data was broken, start fresh
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
}

// ---------- Helpers ----------
function formatMoney(n) {
  return "₦" + n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Stops a description like <b>hi</b> from being treated as real HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function calculateTotals(list) {
  const income = list
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = list
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  return { income, expenses, balance: income - expenses };
}

function getVisibleTransactions() {
  return state.transactions.filter(t => {
    const typeMatch = state.filter === "all" || t.type === state.filter;
    const categoryMatch = state.category === "all" || t.category === state.category;
    return typeMatch && categoryMatch;
  });
}

// ---------- Components (data in, HTML out) ----------
function SummaryCards(totals) {
  const negativeClass = totals.balance < 0 ? "negative" : "";
  return `
    <div class="card balance">
      <div class="label">Balance</div>
      <div class="value ${negativeClass}">${formatMoney(totals.balance)}</div>
    </div>
    <div class="card">
      <div class="label">Income</div>
      <div class="value income">${formatMoney(totals.income)}</div>
    </div>
    <div class="card">
      <div class="label">Expenses</div>
      <div class="value expense">${formatMoney(totals.expenses)}</div>
    </div>
  `;
}

function FilterTabs(filter, category) {
  const tabs = [
    { value: "all", label: "All" },
    { value: "income", label: "Income" },
    { value: "expense", label: "Expenses" }
  ];

  const tabButtons = tabs.map(tab => `
    <button type="button" class="tab ${filter === tab.value ? "active" : ""}" data-filter="${tab.value}">
      ${tab.label}
    </button>
  `).join("");

  const options = ["all", ...CATEGORIES].map(c => `
    <option value="${c}" ${category === c ? "selected" : ""}>${c === "all" ? "All categories" : c}</option>
  `).join("");

  return `
    <div class="tabs">${tabButtons}</div>
    <label for="filter-category">Category</label>
    <select id="filter-category">${options}</select>
  `;
}

function TransactionItem(t) {
  const sign = t.type === "income" ? "+" : "-";
  return `
    <li class="item ${t.type}">
      <div class="info">
        <div class="desc">${escapeHtml(t.description)}</div>
        <div class="meta">${escapeHtml(t.category)} · ${t.date}</div>
      </div>
      <div class="amount ${t.type}">${sign}${formatMoney(t.amount)}</div>
      <button type="button" class="delete" data-id="${t.id}" aria-label="Delete ${escapeHtml(t.description)}">Delete</button>
    </li>
  `;
}

function TransactionList(list) {
  if (state.transactions.length === 0) {
    return `<div class="empty">No transactions yet. Add your first one above.</div>`;
  }
  if (list.length === 0) {
    return `<div class="empty">Nothing matches these filters.</div>`;
  }
  return `<ul class="list">${list.map(TransactionItem).join("")}</ul>`;
}

function CategoryBar(transactions) {
  const expenses = transactions.filter(t => t.type === "expense");
  const totalSpent = expenses.reduce((sum, t) => sum + t.amount, 0);

  if (totalSpent === 0) {
    return `<h2>Where the money goes</h2><p class="subtitle">Add an expense to see your spending by category.</p>`;
  }

  // Build an object like { Food: 3000, Transport: 1500 }
  const byCategory = expenses.reduce((groups, t) => {
    groups[t.category] = (groups[t.category] || 0) + t.amount;
    return groups;
  }, {});

  const rows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1]) // biggest first
    .map(([name, amount]) => {
      const percent = Math.round((amount / totalSpent) * 100);
      return `
        <div class="bar-row">
          <div class="bar-label"><span>${escapeHtml(name)}</span><span>${formatMoney(amount)} (${percent}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${percent}%"></div></div>
        </div>
      `;
    }).join("");

  return `<h2>Where the money goes</h2>${rows}`;
}

// ---------- render(): redraw the page from state ----------
function render() {
  const visible = getVisibleTransactions();

  document.getElementById("summary").innerHTML = SummaryCards(calculateTotals(state.transactions));
  document.getElementById("filters").innerHTML = FilterTabs(state.filter, state.category);
  document.getElementById("list").innerHTML = TransactionList(visible);
  document.getElementById("categories").innerHTML = CategoryBar(state.transactions);
}

// ---------- Events ----------
const form = document.getElementById("add-form");
const errorBox = document.getElementById("form-error");

// Fill the category dropdown in the form
document.getElementById("category").innerHTML = CATEGORIES
  .map(c => `<option value="${c}">${c}</option>`)
  .join("");

form.addEventListener("submit", event => {
  event.preventDefault();

  const description = document.getElementById("description").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;

  // Validation
  if (description === "") {
    errorBox.textContent = "Enter a description.";
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    errorBox.textContent = "Enter an amount greater than zero.";
    return;
  }
  errorBox.textContent = "";

  state.transactions.unshift({
    id: Date.now(),
    description,
    amount,
    type,
    category,
    date: new Date().toLocaleDateString("en-GB")
  });

  saveTransactions();
  form.reset();
  render();
});

// One listener handles tabs, the category dropdown and delete buttons.
// This is called event delegation, because these elements are re-drawn.
document.addEventListener("click", event => {
  const tab = event.target.closest("[data-filter]");
  if (tab) {
    state.filter = tab.dataset.filter;
    render();
    return;
  }

  const deleteButton = event.target.closest("[data-id]");
  if (deleteButton) {
    const id = Number(deleteButton.dataset.id);
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveTransactions();
    render();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "filter-category") {
    state.category = event.target.value;
    render();
  }
});

// ---------- Start ----------
render();
