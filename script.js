// ===== FORM =====
const callForm = document.getElementById("callForm");
const callerNameInput = document.getElementById("callerName");
const issueTypeSelect = document.getElementById("issueType");
const prioritySelect = document.getElementById("priority");

// ===== SEARCH =====
const searchInput = document.getElementById("search");

// ===== FILTER BUTTONS =====
const filterButtons = document.querySelectorAll(".filters button");

// ===== CALL LIST =====
const callList = document.getElementById("callList");

// ===== QUEUE COUNT =====
const queueCount = document.getElementById("queueCount");

const calls = JSON.parse(localStorage.getItem("calls")) || [
  {
    name: "Rohit Sharma",
    issue: "Technical",
    priority: "High",
    resolved: false,
  },
];

function saveToLocalStorage() {
  localStorage.setItem("calls", JSON.stringify(calls));
}

function renderCalls(arr) {
  callList.innerHTML = "";

  (arr || calls).forEach((callData) => {
    const call = document.createElement("div");
    call.classList.add("call");

    const name = document.createElement("h3");
    name.innerText = callData.name;

    const meta = document.createElement("small");
    meta.innerText = `${callData.issue} • ${callData.priority}`;

    const actions = document.createElement("div");
    actions.classList.add("call-actions");

    const resolveBtn = document.createElement("button");
    resolveBtn.innerText = "Resolve";
    resolveBtn.classList.add("resolve");
    resolveBtn.addEventListener("click", () => {
      calls.shift(); // remove first call in queue
      saveToLocalStorage(); // persist
      renderCalls(); // re-render UI
    });

    const escalateBtn = document.createElement("button");
    escalateBtn.innerText = "Escalate";
    escalateBtn.classList.add("escalate");
    escalateBtn.addEventListener("click", () => {
      const index = calls.indexOf(callData);

      if (index > 0) {
        calls.splice(index, 1); // remove from current position
        calls.unshift(callData); // move to front
      }

      saveToLocalStorage();
      renderCalls();
    });

    actions.append(resolveBtn, escalateBtn);
    call.append(name, meta, actions);
    callList.appendChild(call);
  });

  queueCount.innerText = calls.length;
}

callForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (
    !callerNameInput.value ||
    !issueTypeSelect.value ||
    !prioritySelect.value
  ) {
    alert("Please fill all the details");
    return;
  } else {
    calls.push({
      name: callerNameInput.value,
      issue: issueTypeSelect.value,
      priority: prioritySelect.value,
      resolved: false,
    });
  }
  saveToLocalStorage();
  renderCalls();
  callForm.reset();
});

renderCalls();

let currentFilter = "All";
let debounceTimer;

function applySearchAndFilter() {
  let derivedCalls = [...calls];

  // apply filter
  if (currentFilter !== "All") {
    derivedCalls = derivedCalls.filter(
      (call) => call.priority === currentFilter,
    );
  }

  // apply search
  const searchValue = searchInput.value.toLowerCase().trim();
  if (searchValue) {
    derivedCalls = derivedCalls.filter((call) =>
      call.name.toLowerCase().startsWith(searchValue),
    );
  }

  renderCalls(derivedCalls);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    applySearchAndFilter();
  });
});

searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
    applySearchAndFilter();
  }, 250);
});
