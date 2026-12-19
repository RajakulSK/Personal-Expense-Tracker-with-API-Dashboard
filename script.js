
// Personal Expense Tracker

// Get HTML elements
const form = document.getElementById("expense-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");

const transactionList = document.getElementById("transaction-list");
const searchInput = document.getElementById("search");
const filterType = document.getElementById("filter-type");
const categorySummary =
    document.getElementById("category-summary");
const monthlySummary =
    document.getElementById("monthly-summary");
// Store transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
let expenseChart = null;

// Format money in Indian Rupees
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Add new transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid name and amount.");
        return;
    }

   const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: categoryInput.value,
    date: new Date().toLocaleDateString("en-IN")
};

    transactions.push(transaction);
    saveTransactions();

    // Update dashboard
    updateDashboard();

    // Clear form
    form.reset();

});

// Calculate and display totals
function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

const searchText = searchInput.value.toLowerCase();
const selectedType = filterType.value;

const filteredTransactions = transactions.filter(function(transaction) {

    const matchesSearch =
        transaction.description.toLowerCase().includes(searchText) ||
        (transaction.category || "Other").toLowerCase().includes(searchText);

    const matchesType =
        selectedType === "all" || transaction.type === selectedType;

    return matchesSearch && matchesType;

});

filteredTransactions.forEach(function(transaction) {

    const item = document.createElement("li");

    const sign = transaction.type === "income" ? "+" : "-";

    const text = document.createElement("span");

    text.textContent =
        transaction.description + " — " +
        sign + formatMoney(transaction.amount) +
        " — " + (transaction.category || "Other") +
        " — " + (transaction.date || "Old transaction");

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {

        transactions = transactions.filter(function(t) {
            return t.id !== transaction.id;
        });

        saveTransactions();
        updateDashboard();

    });

    item.appendChild(text);
    item.appendChild(deleteButton);

    transactionList.appendChild(item);

});

    const sign = transaction.type === "income" ? "+" : "-";

    const text = document.createElement("span");
text.textContent =
    transaction.description + " — " +
    sign + formatMoney(transaction.amount) +
    " — " + (transaction.category || "Other") +    " — " + (transaction.date || "Old transaction");

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {

        transactions = transactions.filter(function(t) {
            return t.id !== transaction.id;
        });

        saveTransactions();
        updateDashboard();

    });

    item.appendChild(text);
    item.appendChild(deleteButton);

    transactionList.appendChild(item);

});
updateCategorySummary();
// Load saved transactions when website opens
updateDashboard();

}
function updateCategorySummary() {
    updateMonthlySummary();

    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            const category = transaction.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + transaction.amount;
        }

    });

    categorySummary.innerHTML = "";

    for (const category in categoryTotals) {

        const item = document.createElement("li");

        item.textContent =
            category + ": " + formatMoney(categoryTotals[category]);

        categorySummary.appendChild(item);
    }

}
function updateMonthlySummary() {

    const monthlyTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            const month = transaction.month || "Older transaction";

            monthlyTotals[month] =
                (monthlyTotals[month] || 0) + transaction.amount;

        }

    });

    monthlySummary.innerHTML = "";

    for (const month in monthlyTotals) {

        const item = document.createElement("li");

        item.textContent =
            month + ": " + formatMoney(monthlyTotals[month]);

        monthlySummary.appendChild(item);

    }

}
function updateExpenseChart(totalIncome, totalExpenses) {

    const ctx = document.getElementById("expenseChart");

    if (!ctx || typeof Chart === "undefined") {
        return;
    }

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {

        type: "bar",

        data: {
            labels: ["Income", "Expenses"],

            datasets: [{
                label: "Amount (₹)",

                data: [totalIncome, totalExpenses],

                backgroundColor: [
                    "#16a34a",
                    "#ef4444"
                ]
            }]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }

    });

}