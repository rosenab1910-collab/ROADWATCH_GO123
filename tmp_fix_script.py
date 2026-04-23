from pathlib import Path

path = Path("script.js")
text = path.read_text(encoding="utf-8")

start = text.index('  if (hasAny(normalized, ["compare", "difference", "versus", "vs"])) {')
tail = '''  if (hasAny(normalized, ["compare", "difference", "versus", "vs"])) {
    const nearbyRoad = resolveContextRoad(message);
    if (nearbyRoad) {
      return `${nearbyRoad.name} is at ${nearbyRoad.condition_score}/5. If you send another road name or ID, I can compare them directly.`;
    }
  }

  if (followUp && chatbotState.lastTopic === "road" && chatbotState.lastRoadId) {
    const rememberedRoad = (store.roads || []).find((item) => item.id === chatbotState.lastRoadId);
    if (rememberedRoad) {
      chatbotState.lastTopic = "road";
      return formatRoadDeepDive(rememberedRoad, message);
    }
  }

  if (followUp && chatbotState.lastTopic === "complaint" && chatbotState.lastComplaintId) {
    const rememberedComplaint = (store.complaints || []).find((item) => item.id === chatbotState.lastComplaintId);
    if (rememberedComplaint) {
      chatbotState.lastTopic = "complaint";
      return formatComplaintDeepDive(rememberedComplaint, message);
    }
  }

  if (followUp && chatbotState.lastTopic === "budget" && chatbotState.lastBudgetState) {
    const rememberedBudget = (store.budgets || []).find((item) => item.state === chatbotState.lastBudgetState);
    if (rememberedBudget) {
      chatbotState.lastTopic = "budget";
      return formatBudgetDeepDive(rememberedBudget, message);
    }
  }

  chatbotState.lastTopic = "general";

  if (hasAny(normalized, ["what can you do", "help me", "help", "capabilities"])) {
    return formatGeneralHelp();
  }

  return nextVariant("clarify", [
    "I can answer that, but I need one more detail. Send a road name, road ID, district, or complaint number and I’ll pull the exact record.",
    "I’m close, but not enough to identify the record confidently. Try adding a road ID like RW-R001, a road name, or a complaint ID like RW-2024-00001.",
    "If you mean a specific road or complaint, mention it directly and I’ll give you the details from the RoadWatch data.",
  ]);
}

async function loadData() {
  store.roads = ROAD_DATA;
  store.budgets = BUDGET_DATA;
  store.complaints = COMPLAINT_DATA;
  store.contractors = CONTRACTOR_DATA;

  renderRoadFilters();
  renderStats();
  renderTicker();
  renderRoads();
  renderBudget();
  renderDashboard();
}

function setupEvents() {
  $("#themeBtn").onclick = () => {
    const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    applyTheme();
  };

  $("#langBtn").onclick = () => {
    $("#langBtn").textContent = $("#langBtn").textContent === "EN" ? "HI" : "EN";
  };

  $("#searchBtn").onclick = () => {
    location.hash = "#roads";
    $("#roadFilter").value = $("#homeSearch").value;
    renderPage();
    renderRoads();
  };

  ["roadFilter", "typeFilter", "stateFilter", "districtFilter"].forEach((id) => {
    $("#" + id).addEventListener("input", renderRoads);
  });

  $("#submitComplaint").onclick = () => {
    const road = $("#complaintRoad").value.trim() || "Unknown Road";
    const type = $("#complaintType").value;
    const authority = routeComplaint(type === "Other" ? "MDR" : "SH");

    $("#complaintResult").innerHTML = `Your complaint will be sent to: <b>${authority}</b><br>Road: ${road}<br>Status: Submitted`;
  };

  $("#trackBtn").onclick = () => {
    const id = $("#trackId").value.trim();
    const complaint = store.complaints.find((item) => item.id === id);

    $("#trackResult").innerHTML = complaint
      ? `<b>${complaint.id}</b><br>${complaint.status} • ${complaint.officer_name}<br>${complaint.authority}`
      : "Complaint ID not found.";
  };

  $("#sosBtn").onclick = () => {
    $("#sosInfo").textContent = "Location detected. Nearby services: Trauma Centre, Ambulance, Police, Vehicle Rescue.";
  };

  $("#chatToggle").onclick = () => {
    $("#chatBox").classList.toggle("open");
  };

  $("#chatSend").onclick = () => {
    const input = $("#chatInput");
    const text = input.value.trim();

    if (!text) return;

    $("#chatMessages").insertAdjacentHTML(
      "beforeend",
      `<div class="msg user">${text}</div><div class="msg bot">${fakeReply(text)}</div>`
    );

    input.value = "";
    $("#chatMessages").scrollTop = 999999;
  };

  $("#chatInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      $("#chatSend").click();
    }
  });

  window.addEventListener("hashchange", renderPage);
}

async function init() {
  applyTheme();
  setupEvents();
  await loadData();
  renderPage();
}

document.addEventListener("DOMContentLoaded", init);
'''
path.write_text(text[:start] + tail, encoding="utf-8")
