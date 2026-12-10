// The page talks to the API with fetch. API_BASE comes from config.js.

const statusLine = document.getElementById("status");
const accountsList = document.getElementById("accounts");
const transactionsBody = document.getElementById("transactions");
const form = document.getElementById("new-transaction");

function showStatus(message, kind) {
  statusLine.textContent = message;
  statusLine.className = kind;
}

// Calls the API. Returns the JSON body, or null when there is none (204).
// Throws an Error with a readable message when the API answers with an error.
async function callApi(path, options = {}) {
  const response = await fetch(API_BASE + path, options);
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

// Turns an error response into a sentence for the user.
async function errorMessage(response) {
  const message = `The API answered ${response.status}`;
  let body;
  try {
    body = await response.json();
  } catch {
    return message;
  }
  if (typeof body.detail === "string") {
    // 400 and 404: the detail is a text written by the API.
    return `${message}: ${body.detail}`;
  }
  if (Array.isArray(body.detail)) {
    // 422: a list of problems, each with the place of the field and a message.
    const problems = body.detail.map(
      (problem) => `${problem.loc[problem.loc.length - 1]}: ${problem.msg}`,
    );
    return `${message}: ${problems.join("; ")}`;
  }
  return message;
}

async function loadAccounts() {
  const accounts = await callApi("/accounts");
  accountsList.replaceChildren();
  for (const account of accounts) {
    const item = document.createElement("li");
    item.textContent = `${account.name}: ${account.balance}`;
    accountsList.append(item);
  }
}

async function loadTransactions() {
  const transactions = await callApi("/transactions");
  transactionsBody.replaceChildren();
  for (const transaction of transactions) {
    const row = document.createElement("tr");
    const fields = [
      transaction.id,
      transaction.date,
      transaction.account,
      transaction.description,
      transaction.category,
      transaction.amount,
    ];
    fields.forEach((value, index) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      if (index === fields.length - 1) {
        cell.className = "amount";
      }
      row.append(cell);
    });

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Delete";
    button.addEventListener("click", () => deleteTransaction(transaction.id));
    const actions = document.createElement("td");
    actions.append(button);
    row.append(actions);

    transactionsBody.append(row);
  }
}

async function refresh() {
  await Promise.all([loadAccounts(), loadTransactions()]);
}

async function deleteTransaction(id) {
  try {
    await callApi(`/transactions/${id}`, { method: "DELETE" });
    showStatus(`Deleted transaction ${id}`, "ok");
    await refresh();
  } catch (error) {
    showStatus(error.message, "error");
  }
}

async function submit(event) {
  event.preventDefault();
  // The amount stays a string: the API reads it as a Decimal, with no rounding.
  const data = Object.fromEntries(new FormData(form));
  try {
    const created = await callApi("/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    showStatus(`Added transaction ${created.id}`, "ok");
    form.reset();
    await refresh();
  } catch (error) {
    showStatus(error.message, "error");
  }
}

form.addEventListener("submit", submit);
refresh().catch((error) => showStatus(error.message, "error"));
