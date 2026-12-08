/* =====================================================
   Adopt-It - script.js (shared by all pages)
   Sections: 1 Data | 2 Storage helpers | 3 Header badge
             4 Habits page | 5 Dashboard page | 6 Focus room page
   Each page is picked by <body data-page="...">.
   ===================================================== */

/* 1. Data ------------------------------------------------ */
const STORAGE_KEY = "adoptit-user";

const HABITS = [
  { id: "code-1hr", name: "Code 1 Hour Daily", detail: "60 mins a day", waiting: 14 },
  { id: "wake-6am", name: "Wake Up at 6:00 AM", detail: "Check in at 6:00 AM", waiting: 8 },
  { id: "study-45", name: "45-Min Deep Study", detail: "45 mins a day", waiting: 11 }
];

const TIMEZONES = [
  { id: "IST", label: "IST (UTC+5:30)" },
  { id: "GMT", label: "GMT (UTC+0)" },
  { id: "EST", label: "EST (UTC-5)" },
  { id: "PST", label: "PST (UTC-8)" }
];

/* There is no server, so partners come from this sample pool. */
const PARTNER_POOL = [
  { name: "Rohan K.", habit: "code-1hr", timezone: "IST", goal: "Solve 3 array problems", doneAt: "6:40 PM" },
  { name: "Meera S.", habit: "wake-6am", timezone: "IST", goal: "Walk before breakfast", doneAt: "6:05 AM" },
  { name: "Aarav P.", habit: "study-45", timezone: "IST", goal: "Revise thermodynamics notes", doneAt: "5:15 PM" },
  { name: "Liam T.", habit: "code-1hr", timezone: "GMT", goal: "Build a to-do app", doneAt: "7:10 PM" },
  { name: "Sofia R.", habit: "study-45", timezone: "EST", goal: "Read two paper abstracts", doneAt: "8:30 AM" },
  { name: "Noah B.", habit: "wake-6am", timezone: "PST", goal: "Stretch and journal", doneAt: "6:20 AM" }
];

/* 2. Storage helpers ------------------------------------- */
function loadUser() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

function saveUser(user) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error("Could not save progress:", error);
  }
}

function clearUser() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear progress:", error);
  }
}

function getHabit(id) {
  return HABITS.find(function (habit) { return habit.id === id; });
}

/* Pairing: same habit AND same timezone, otherwise no partner yet. */
function findPartner(habitId, timezone) {
  return PARTNER_POOL.find(function (partner) {
    return partner.habit === habitId && partner.timezone === timezone;
  }) || null;
}

/* Which day of the 30 is it today? (1 to 30) */
function dayNumber(user) {
  const start = new Date(user.startDate);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((today - start) / 86400000);
  return Math.min(Math.max(days + 1, 1), 30);
}

function markTodayDone(user) {
  const today = dayNumber(user);
  if (user.checkins.indexOf(today) === -1) {
    user.checkins.push(today);
    saveUser(user);
  }
}

/* 3. Header badge ---------------------------------------- */
function initHeader() {
  const badge = document.getElementById("tz-badge");
  const user = loadUser();
  badge.textContent = "Timezone: " + (user ? user.timezone : "not set");
}

/* 4. Habits page ----------------------------------------- */
function initHabitsPage() {
  const cardBox = document.getElementById("habit-cards");
  const form = document.getElementById("adopt-form");
  const habitSelect = document.getElementById("habit");
  const timezoneSelect = document.getElementById("timezone");
  const message = document.getElementById("form-message");

  // Fill the dropdowns
  HABITS.forEach(function (habit) {
    habitSelect.add(new Option(habit.name, habit.id));
  });
  TIMEZONES.forEach(function (zone) {
    timezoneSelect.add(new Option(zone.label, zone.id));
  });

  // Build the three habit cards
  HABITS.forEach(function (habit) {
    const card = document.createElement("article");
    card.className = "card habit-card";
    card.innerHTML =
      "<h3>" + habit.name + "</h3>" +
      "<p>" + habit.detail + "</p>" +
      "<p>" + habit.waiting + " people waiting</p>" +
      '<button type="button" class="button secondary" data-habit="' + habit.id + '">Select</button>';
    cardBox.appendChild(card);
  });

  // Clicking Select fills the dropdown and highlights the card
  cardBox.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-habit]");
    if (!button) { return; }
    habitSelect.value = button.dataset.habit;
    cardBox.querySelectorAll(".habit-card").forEach(function (card) {
      card.classList.remove("selected");
    });
    button.closest(".habit-card").classList.add("selected");
    document.getElementById("name").focus();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    message.hidden = true;
    if (!validateForm()) { return; }

    const habitId = habitSelect.value;
    const timezone = timezoneSelect.value;
    const partner = findPartner(habitId, timezone);

    saveUser({
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      timezone: timezone,
      habit: habitId,
      goal: document.getElementById("goal").value.trim(),
      partner: partner,
      startDate: new Date().toISOString(),
      checkins: []
    });

    if (partner) {
      window.location.href = "dashboard.html";
    } else {
      message.className = "message warn";
      message.hidden = false;
      message.innerHTML = "No partner with this habit and timezone is waiting yet, so you are on the waiting list. " +
        '<a href="dashboard.html">Open your dashboard</a> or try another timezone.';
    }
  });
}

/* Show an error under a field, or clear it */
function setError(fieldId, text) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById("error-" + fieldId);
  error.textContent = text;
  field.setAttribute("aria-invalid", text ? "true" : "false");
  return text === "";
}

function validateForm() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const goal = document.getElementById("goal").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const results = [
    setError("name", name.length >= 2 ? "" : "Enter your full name."),
    setError("email", emailPattern.test(email) ? "" : "Enter a valid email address."),
    setError("timezone", document.getElementById("timezone").value ? "" : "Choose your timezone."),
    setError("habit", document.getElementById("habit").value ? "" : "Choose a habit."),
    setError("goal", goal.length >= 3 ? "" : "Write today's goal, for example: Solve 2 DSA problems.")
  ];
  if (results.indexOf(false) !== -1) {
    document.querySelector('[aria-invalid="true"]').focus();
    return false;
  }
  return true;
}

/* 5. Dashboard page -------------------------------------- */
function initDashboardPage() {
  const user = loadUser();
  const empty = document.getElementById("empty-state");
  const content = document.getElementById("dashboard-content");
  if (!user) {
    empty.hidden = false;
    return;
  }
  content.hidden = false;

  document.getElementById("habit-title").textContent = "Active habit: " + getHabit(user.habit).name;
  document.getElementById("your-goal").textContent = "Goal: " + user.goal;

  const doneButton = document.getElementById("done-button");
  const nudgeButton = document.getElementById("nudge-button");
  doneButton.addEventListener("click", function () {
    markTodayDone(user);
    renderDashboard(user);
  });
  nudgeButton.addEventListener("click", function () {
    document.getElementById("nudge-message").textContent = "Nudge sent to " + user.partner.name + ".";
    nudgeButton.disabled = true;
  });
  document.getElementById("next-day-button").addEventListener("click", function () {
    // Demo tool: pretend one more day has passed
    const start = new Date(user.startDate);
    start.setDate(start.getDate() - 1);
    user.startDate = start.toISOString();
    saveUser(user);
    renderDashboard(user);
  });
  document.getElementById("reset-button").addEventListener("click", function () {
    clearUser();
    window.location.href = "habits.html";
  });

  renderDashboard(user);
}

function renderDashboard(user) {
  const today = dayNumber(user);
  const doneCount = user.checkins.length;
  const percent = Math.round((doneCount / 30) * 100);
  const doneToday = user.checkins.indexOf(today) !== -1;

  document.getElementById("streak-text").textContent =
    "Day " + today + " of 30 | " + doneCount + " days done (" + percent + "%)";
  document.querySelector(".progress span").style.width = percent + "%";
  document.getElementById("your-status").textContent =
    "Status: " + (doneToday ? "Completed today" : "Pending today");
  document.getElementById("done-button").disabled = doneToday;
  document.getElementById("reminder-status").textContent = reminderText(doneToday);

  const partnerName = document.getElementById("partner-name");
  const partnerStatus = document.getElementById("partner-status");
  const nudgeButton = document.getElementById("nudge-button");
  if (user.partner) {
    partnerName.textContent = "Partner: " + user.partner.name + " (" + user.partner.timezone + ")";
    partnerStatus.textContent = "Status: Completed " + user.partner.doneAt + " (sample partner)";
  } else {
    partnerName.textContent = "Partner: waiting for a match";
    partnerStatus.textContent = "No partner has your habit and timezone yet.";
    nudgeButton.disabled = true;
  }

  // Build the 30-day calendar
  const calendar = document.getElementById("calendar");
  calendar.innerHTML = "";
  for (let day = 1; day <= 30; day++) {
    const item = document.createElement("li");
    item.textContent = "D" + day;
    if (user.checkins.indexOf(day) !== -1) {
      item.className = "done";
    } else if (day === today) {
      item.className = "today";
    } else if (day < today) {
      item.className = "missed";
    }
    calendar.appendChild(item);
  }
}

function reminderText(doneToday) {
  if (doneToday) { return "8:00 PM reminder: not needed, you checked in today."; }
  const hour = new Date().getHours();
  return hour >= 20
    ? "8:00 PM reminder: it is past 8:00 PM, check in now to protect your streak."
    : "8:00 PM reminder: active, due tonight at 8:00 PM.";
}

/* 6. Focus room page ------------------------------------- */
function initFocusRoomPage() {
  const user = loadUser();
  if (user) {
    document.getElementById("your-goal").textContent = "Goal: " + user.goal;
    if (user.partner) {
      document.getElementById("partner-name").textContent = "Partner: " + user.partner.name + " (sample partner)";
      document.getElementById("partner-goal").textContent = "Goal: " + user.partner.goal;
    }
  }

  const display = document.getElementById("timer-display");
  const startButton = document.getElementById("start-button");
  const lengthButtons = document.querySelectorAll("[data-minutes]");
  let totalSeconds = 50 * 60;
  let secondsLeft = totalSeconds;
  let intervalId = null;

  function showTime() {
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const seconds = String(secondsLeft % 60).padStart(2, "0");
    display.textContent = minutes + ":" + seconds;
  }

  function stopTimer() {
    clearInterval(intervalId);
    intervalId = null;
    startButton.textContent = "Start";
  }

  startButton.addEventListener("click", function () {
    if (intervalId) { return stopTimer(); }   // second click pauses
    if (secondsLeft === 0) { secondsLeft = totalSeconds; }
    startButton.textContent = "Pause";
    intervalId = setInterval(function () {
      secondsLeft--;
      showTime();
      if (secondsLeft === 0) {
        stopTimer();
        document.getElementById("session-message").textContent = "Session finished. Log your check-in below.";
      }
    }, 1000);
  });

  document.getElementById("reset-timer-button").addEventListener("click", function () {
    stopTimer();
    secondsLeft = totalSeconds;
    showTime();
  });

  lengthButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      stopTimer();
      totalSeconds = Number(button.dataset.minutes) * 60;
      secondsLeft = totalSeconds;
      lengthButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      showTime();
    });
  });

  // Mic and camera buttons only change their label for now
  toggleLabel("mic-button", "Mute Mic", "Unmute Mic");
  toggleLabel("cam-button", "Turn Off Cam", "Turn On Cam");

  document.getElementById("log-button").addEventListener("click", function () {
    const message = document.getElementById("session-message");
    if (!user) {
      message.textContent = "Adopt a habit first, then you can log your check-in.";
      return;
    }
    markTodayDone(user);
    message.textContent = "Check-in logged for today. See it on your dashboard.";
  });

  showTime();
}

function toggleLabel(buttonId, onText, offText) {
  const button = document.getElementById(buttonId);
  button.addEventListener("click", function () {
    button.textContent = button.textContent === onText ? offText : onText;
  });
}

/* Start the right code for the current page */
document.addEventListener("DOMContentLoaded", function () {
  initHeader();
  const page = document.body.dataset.page;
  if (page === "habits") { initHabitsPage(); }
  if (page === "dashboard") { initDashboardPage(); }
  if (page === "focus-room") { initFocusRoomPage(); }
});
