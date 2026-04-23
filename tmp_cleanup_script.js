const fs = require("fs");

const path = "script.js";
const input = fs.readFileSync(path, "utf8");
const output = input
  .split(/\r?\n/)
  .filter((line) => !line.startsWith("+") && line.trim() !== "*** End Patch" && line.trim() !== "*** Begin Patch")
  .join("\n");

fs.writeFileSync(path, output, "utf8");
