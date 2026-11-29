const el = id => document.getElementById(id);
const login = el("login");
const form = el("new-bill");
const currency = new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR"});
let liveSession;
let pendingSubmission;
let generation = 0;
let busy = false;

function button(label, action) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "secondary";
  node.textContent = label;
  node.onclick = () => run(action);
  return node;
}

function role() {
  return el("source").value === "demo" ? el("role").value : liveSession?.role;
}

function demo() {
  return JSON.parse(localStorage.getItem("approval-lab") || '{"bills":[],"inbox":[]}');
}

function save(state, bill, kind) {
  state.inbox.unshift({bill_id: bill.id, kind, status: bill.status});
  localStorage.setItem("approval-lab", JSON.stringify(state));
}

async function request(path, options = {}, session = liveSession) {
  const headers = {"Content-Type":"application/json", ...options.headers};
  if (session.token) headers.Authorization = "Bearer " + session.token;
  const response = await fetch(session.url + "/api/" + path, {...options, headers, signal: AbortSignal.timeout(9000)});
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request failed (" + response.status + ")");
  return data;
}

function item(container, label) {
  const node = document.createElement("li");
  node.textContent = label;
  container.append(node);
  return node;
}

async function refresh() {
  const snapshot = ++generation;
  const demoMode = el("source").value === "demo";
  const viewerRole = role();
  el("mode").textContent = demoMode ? "Browser demo" : (viewerRole ? "Live · " + viewerRole : "Live · signed out");
  el("persona").hidden = !demoMode;
  login.hidden = demoMode;
  form.hidden = viewerRole !== "employee";
  el("bills").replaceChildren();
  el("inbox").replaceChildren();
  if (!viewerRole) {
    item(el("bills"), "Sign in to view requests.");
    return;
  }
  let state;
  if (demoMode) state = demo();
  else {
    const [bills, inbox] = await Promise.all([request("bills"), request("notifications")]);
    state = {bills, inbox};
  }
  if (snapshot !== generation) return;
  if (!state.bills.length) item(el("bills"), "No requests yet.");
  if (!state.inbox.length) item(el("inbox"), "No notifications yet.");
  for (const bill of state.bills) {
    const row = item(el("bills"), `${bill.title} · ${currency.format(bill.amount_paise / 100)} · ${bill.status}`);
    if (viewerRole === "admin" && bill.status === "pending") {
      const actions = document.createElement("div");
      actions.className = "actions";
      for (const [label, status] of [["Approve", "approved"], ["Reject", "rejected"]]) {
        actions.append(button(label, async () => {
          if (demoMode) {
            const latest = demo();
            const record = latest.bills.find(entry => entry.id === bill.id);
            if (record.status !== "pending") throw new Error("This request already has a decision.");
            record.status = status;
            save(latest, record, "bill.decided");
          } else await request("bills/" + bill.id, {method:"PATCH", body:JSON.stringify({status})});
          await refresh();
          el("message").textContent = "Decision saved.";
        }));
      }
      row.append(actions);
    }
  }
  for (const event of state.inbox) {
    item(el("inbox"), `#${event.bill_id.slice(0,8)} · ${event.kind === "bill.submitted" ? "Submitted" : event.status}`);
  }
}

async function run(action) {
  if (busy) return;
  busy = true;
  el("source").disabled = true;
  el("role").disabled = true;
  el("message").textContent = "";
  try {
    await action();
  } catch (error) {
    el("message").textContent = error.message;
  } finally {
    busy = false;
    el("source").disabled = false;
    el("role").disabled = false;
  }
}

form.onsubmit = event => {
  event.preventDefault();
  run(async () => {
    const input = new FormData(form);
    const title = input.get("title").trim();
    if (!title) throw new Error("Enter a description.");
    const body = {title, amount_paise: Math.round(Number(input.get("amount")) * 100)};
    if (el("source").value === "demo") {
      const state = demo();
      const bill = {...body, id:crypto.randomUUID(), status:"pending"};
      state.bills.unshift(bill);
      save(state, bill, "bill.submitted");
    } else {
      const serialized = JSON.stringify(body);
      if (pendingSubmission?.body !== serialized) pendingSubmission = {body:serialized, key:crypto.randomUUID()};
      await request("bills", {method:"POST", body:serialized, headers:{"Idempotency-Key":pendingSubmission.key}});
      pendingSubmission = undefined;
    }
    form.reset();
    await refresh();
    el("message").textContent = "Request submitted.";
  });
};

login.onsubmit = event => {
  event.preventDefault();
  run(async () => {
    const input = new FormData(login);
    const location = new URL(input.get("url"));
    if (location.username || location.password || location.search || location.hash ||
        !(location.protocol === "https:" || (location.protocol === "http:" && ["localhost","127.0.0.1"].includes(location.hostname)))) {
      throw new Error("Use an HTTPS gateway URL or HTTP localhost.");
    }
    const url = location.href.replace(/\/$/, "");
    const data = await request("login", {method:"POST", body:JSON.stringify({username:input.get("user"),password:input.get("password")})}, {url});
    liveSession = {...data, url};
    el("message").textContent = "Signed in.";
    login.elements.password.value = "";
    await refresh();
  });
};
el("source").onchange = () => {
  liveSession = undefined;
  run(refresh);
};
el("role").onchange = () => run(refresh);
el("refresh").onclick = () => run(refresh);
run(refresh);
