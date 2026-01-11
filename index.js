const fs = require("fs");
const { EventEmitter } = require("node:events");

function checkFileExists(filePath) {
  // Here, I want to check if the file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  // Check if it's a file
  const isFile = fs.statSync(filePath);
  if (!isFile.isFile()) {
    throw new Error(`Path is not a file: ${filePath}`);
  }
}
