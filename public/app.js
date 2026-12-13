const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });
const fmt = (cents) => euro.format(cents / 100);
const $ = (id) => document.getElementById(id);

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function loadStatus() {
  const { open } = await getJson("/api/status");
  const el = $("open-status");
  el.textContent = open ? "Open" : "Closed";
  el.className = open ? "open" : "closed";
}

async function loadBill() {
  const table = $("table-select").value;
  const bill = await getJson(`/api/tables/${table}/bill`);
  $("bill-lines").innerHTML = bill.lines
    .map((l) => `<tr><td>${l.name}</td><td>${l.qty}</td><td class="num">${fmt(l.lineCents)}</td></tr>`)
    .join("");
  $("bill-total").textContent = fmt(bill.totalCents);
  $("vat-lines").innerHTML = bill.vat
    .map((v) => `<li data-testid="vat-${Math.round(v.rate * 100)}">VAT ${Math.round(v.rate * 100)} %: ${fmt(v.vatCents)} on ${fmt(v.baseCents)}</li>`)
    .join("");
  $("split-shares").innerHTML = "";
  $("split-check").textContent = "";
}

async function split() {
  const table = $("table-select").value;
  const people = $("split-count").value;
  const result = await getJson(`/api/tables/${table}/bill/split?people=${people}`);
  $("split-shares").innerHTML = result.shares.map((s) => `<li>${fmt(s)}</li>`).join("");
  const sum = result.shares.reduce((a, b) => a + b, 0);
  $("split-check").textContent = `Shares add up to ${fmt(sum)}`;
}

function init() {
  const select = $("table-select");
  for (let t = 1; t <= 12; t++) {
    const opt = document.createElement("option");
    opt.value = String(t);
    opt.textContent = `Table ${t}`;
    select.appendChild(opt);
  }
  select.value = "7";
  select.addEventListener("change", loadBill);
  $("split-button").addEventListener("click", split);
  loadStatus();
  loadBill();
}

init();
