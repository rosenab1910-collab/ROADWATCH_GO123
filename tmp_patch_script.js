const fs = require("fs");

const path = "script.js";
let text = fs.readFileSync(path, "utf8");

const search = String.raw`  if (hasAny(normalized, ["compare", "difference", "versus", "vs"])) {
    const nearbyRoad = resolveContextRoad(message);
    if (nearbyRoad) {
      return \`\${nearbyRoad.name} is at \${nearbyRoad.condition_score}/5. If you send another road name or ID, I can compare them directly.\`;
    }
  }

  chatbotState.lastTopic = "general";`;

const replace = String.raw`  if (hasAny(normalized, ["compare", "difference", "versus", "vs"])) {
    const nearbyRoad = resolveContextRoad(message);
    if (nearbyRoad) {
      return \`\${nearbyRoad.name} is at \${nearbyRoad.condition_score}/5. If you send another road name or ID, I can compare them directly.\`;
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

  chatbotState.lastTopic = "general";`;

if (!text.includes(search)) {
  throw new Error("Target block not found");
}

text = text.replace(search, replace);
fs.writeFileSync(path, text, "utf8");
