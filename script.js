/* ==================================================
   INITIAL DATA
================================================== */

const defaultExpenses = [
  {
    id: 1,
    name: "Lunch",
    amount: 450,
    category: "Food",
    date: "2026-08-18",
  },

  {
    id: 2,
    name: "Uber Ride",
    amount: 280,
    category: "Transport",
    date: "2026-08-17",
  },

  {
    id: 3,
    name: "Wireless Keyboard",
    amount: 1200,
    category: "Shopping",
    date: "2026-08-16",
  },

  {
    id: 4,
    name: "Electricity Bill",
    amount: 1850,
    category: "Bills",
    date: "2026-08-15",
  },

  {
    id: 5,
    name: "Movie Tickets",
    amount: 600,
    category: "Entertainment",
    date: "2026-08-14",
  },
];

/* ==================================================
   STATE
================================================== */

let expenses =
  JSON.parse(localStorage.getItem("spend-expenses")) || defaultExpenses;

let editingId = null;

/* ==================================================
   DOM ELEMENTS
================================================== */

const expenseList = document.getElementById("expenseList");

const categoryList = document.getElementById("categoryList");

const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");

const categoryFilter = document.getElementById("categoryFilter");

const totalSpent = document.getElementById("totalSpent");

const monthlySpent = document.getElementById("monthlySpent");

const totalEntries = document.getElementById("totalEntries");

const resultCount = document.getElementById("resultCount");

const modalOverlay = document.getElementById("modalOverlay");

const expenseForm = document.getElementById("expenseForm");

const modalTitle = document.getElementById("modalTitle");

const expenseName = document.getElementById("expenseName");

const expenseAmount = document.getElementById("expenseAmount");

const expenseCategory = document.getElementById("expenseCategory");

const expenseDate = document.getElementById("expenseDate");

const currentDate = document.getElementById("currentDate");

/* ==================================================
   CATEGORY STYLES
================================================== */

const categoryStyles = {
  Food: {
    letter: "F",
    color: "#b84d2e",
    background: "#f1ddd5",
  },

  Transport: {
    letter: "T",
    color: "#536b82",
    background: "#e1e7ed",
  },

  Shopping: {
    letter: "S",
    color: "#8b6730",
    background: "#eee5ce",
  },

  Bills: {
    letter: "B",
    color: "#47715b",
    background: "#e1ebe4",
  },

  Entertainment: {
    letter: "E",
    color: "#765477",
    background: "#eadfea",
  },

  Health: {
    letter: "H",
    color: "#a34c47",
    background: "#f0dddd",
  },

  Education: {
    letter: "D",
    color: "#536b82",
    background: "#e1e7ed",
  },

  Other: {
    letter: "O",
    color: "#79766e",
    background: "#e7e4dc",
  },
};

/* ==================================================
   CURRENCY
================================================== */

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/* ==================================================
   DATE
================================================== */

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* ==================================================
   TODAY
================================================== */

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();

  const month = String(today.getMonth() + 1).padStart(2, "0");

  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* ==================================================
   SAVE
================================================== */

function saveExpenses() {
  localStorage.setItem("spend-expenses", JSON.stringify(expenses));
}

/* ==================================================
   CURRENT DATE DISPLAY
================================================== */

function renderCurrentDate() {
  const today = new Date();

  currentDate.textContent = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ==================================================
   FILTER EXPENSES
================================================== */

function getFilteredExpenses() {
  const search = searchInput.value.toLowerCase().trim();

  const category = categoryFilter.value;

  return expenses.filter((expense) => {
    const matchesSearch = expense.name.toLowerCase().includes(search);

    const matchesCategory = category === "all" || expense.category === category;

    return matchesSearch && matchesCategory;
  });
}

/* ==================================================
   RENDER EXPENSES
================================================== */

function renderExpenses() {
  const filteredExpenses = getFilteredExpenses();

  expenseList.innerHTML = "";

  resultCount.textContent = `${filteredExpenses.length} ${
    filteredExpenses.length === 1 ? "entry" : "entries"
  }`;

  if (filteredExpenses.length === 0) {
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
  }

  filteredExpenses.forEach((expense) => {
    const style = categoryStyles[expense.category] || categoryStyles.Other;

    const item = document.createElement("article");

    item.className = "expense-item";

    item.innerHTML = `

      <div
        class="category-dot"
        style="
          --category-color: ${style.color};
          --category-bg: ${style.background};
        "
      >
        ${style.letter}
      </div>


      <div>

        <div class="expense-name">
          ${escapeHTML(expense.name)}
        </div>

        <div class="expense-meta">

          <span
            class="expense-category"
            style="--category-color:${style.color}"
          >
            ${escapeHTML(expense.category)}
          </span>

          <span class="expense-date">
            ${formatDate(expense.date)}
          </span>

        </div>

      </div>


      <div class="expense-amount">
        ${formatCurrency(expense.amount)}
      </div>


      <div class="expense-actions">

        <button
          class="action-btn"
          data-action="edit"
          data-id="${expense.id}"
          aria-label="Edit ${escapeHTML(expense.name)}"
        >
          Edit
        </button>

        <button
          class="action-btn delete"
          data-action="delete"
          data-id="${expense.id}"
          aria-label="Delete ${escapeHTML(expense.name)}"
        >
          ×
        </button>

      </div>

    `;

    expenseList.appendChild(item);
  });

  updateSummary();

  renderCategories();
}

/* ==================================================
   SUMMARY
================================================== */

function updateSummary() {
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const today = new Date();

  const currentMonth = today.getMonth();

  const currentYear = today.getFullYear();

  const monthly = expenses
    .filter((expense) => {
      const date = new Date(`${expense.date}T00:00:00`);

      return (
        date.getMonth() === currentMonth && date.getFullYear() === currentYear
      );
    })
    .reduce((sum, expense) => sum + Number(expense.amount), 0);

  totalSpent.textContent = formatCurrency(total);

  monthlySpent.textContent = formatCurrency(monthly);

  totalEntries.textContent = expenses.length;
}

/* ==================================================
   CATEGORY TOTALS
================================================== */

function renderCategories() {
  categoryList.innerHTML = "";

  const totals = {};

  expenses.forEach((expense) => {
    if (!totals[expense.category]) {
      totals[expense.category] = 0;
    }

    totals[expense.category] += Number(expense.amount);
  });

  const sortedCategories = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  if (sortedCategories.length === 0) {
    categoryList.innerHTML = `
      <p class="category-note">
        No category data yet.
      </p>
    `;

    return;
  }

  sortedCategories.forEach(([category, amount]) => {
    const style = categoryStyles[category] || categoryStyles.Other;

    const percentage = total > 0 ? (amount / total) * 100 : 0;

    const row = document.createElement("div");

    row.className = "category-row";

    row.innerHTML = `

        <div class="category-row-top">

          <span class="category-name">

            <span
              class="category-small-dot"
              style="
                --category-color:
                ${style.color};
              "
            ></span>

            ${escapeHTML(category)}

          </span>

          <span class="category-value">
            ${formatCurrency(amount)}
          </span>

        </div>


        <div class="category-track">

          <div
            class="category-progress"
            style="
              --width: ${percentage}%;
              --category-color:
              ${style.color};
            "
          ></div>

        </div>

      `;

    categoryList.appendChild(row);
  });
}

/* ==================================================
   OPEN ADD MODAL
================================================== */

function openModal() {
  editingId = null;

  modalTitle.textContent = "Add expense";

  expenseForm.reset();

  expenseCategory.value = "Food";

  expenseDate.value = getTodayDate();

  modalOverlay.classList.add("show");

  modalOverlay.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    expenseName.focus();
  }, 50);
}

/* ==================================================
   OPEN EDIT MODAL
================================================== */

function editExpense(id) {
  const expense = expenses.find((item) => item.id === id);

  if (!expense) return;

  editingId = id;

  modalTitle.textContent = "Edit expense";

  expenseName.value = expense.name;

  expenseAmount.value = expense.amount;

  expenseCategory.value = expense.category;

  expenseDate.value = expense.date;

  modalOverlay.classList.add("show");

  modalOverlay.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    expenseName.focus();
  }, 50);
}

/* ==================================================
   CLOSE MODAL
================================================== */

function closeModal() {
  modalOverlay.classList.remove("show");

  modalOverlay.setAttribute("aria-hidden", "true");

  editingId = null;
}

/* ==================================================
   DELETE
================================================== */

function deleteExpense(id) {
  const expense = expenses.find((item) => item.id === id);

  if (!expense) return;

  const confirmed = window.confirm(`Delete "${expense.name}"?`);

  if (!confirmed) return;

  expenses = expenses.filter((item) => item.id !== id);

  saveExpenses();

  renderExpenses();
}

/* ==================================================
   FORM SUBMIT
================================================== */

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = expenseName.value.trim();

  const amount = Number(expenseAmount.value);

  const category = expenseCategory.value;

  const date = expenseDate.value;

  if (!name || amount <= 0 || !date) {
    return;
  }

  /* EDIT */

  if (editingId !== null) {
    const expense = expenses.find((item) => item.id === editingId);

    if (expense) {
      expense.name = name;

      expense.amount = amount;

      expense.category = category;

      expense.date = date;
    }
  } else {

  /* ADD */
    expenses.unshift({
      id: Date.now(),

      name,

      amount,

      category,

      date,
    });
  }

  saveExpenses();

  closeModal();

  renderExpenses();
});

/* ==================================================
   EXPENSE ACTIONS
   Event delegation instead of inline onclick
================================================== */

expenseList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);

  const action = button.dataset.action;

  if (action === "edit") {
    editExpense(id);
  }

  if (action === "delete") {
    deleteExpense(id);
  }
});

/* ==================================================
   SEARCH
================================================== */

searchInput.addEventListener("input", renderExpenses);

/* ==================================================
   CATEGORY FILTER
================================================== */

categoryFilter.addEventListener("change", renderExpenses);

/* ==================================================
   OPEN / CLOSE BUTTONS
================================================== */

document.getElementById("openModalBtn").addEventListener("click", openModal);

document.getElementById("emptyAddBtn").addEventListener("click", openModal);

document.getElementById("closeModalBtn").addEventListener("click", closeModal);

document.getElementById("cancelBtn").addEventListener("click", closeModal);

/* ==================================================
   CLICK OUTSIDE MODAL
================================================== */

modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

/* ==================================================
   ESCAPE
================================================== */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalOverlay.classList.contains("show")) {
    closeModal();
  }
});

/* ==================================================
   ESCAPE HTML
================================================== */

function escapeHTML(value) {
  const div = document.createElement("div");

  div.textContent = value;

  return div.innerHTML;
}

/* ==================================================
   INITIALIZE
================================================== */

renderCurrentDate();

renderExpenses();
