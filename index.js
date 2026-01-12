const fs = require("node:fs");
const { EventEmitter } = require("node:events");

class LogAnalyzer extends EventEmitter {
  constructor(filePath) {
    super();
    this.filePath = filePath;
    this.totalLines = 0;
    this.totalErrors = 0;
    this.remainingFragment = "";
  }

  validateFile() {
    if (!fs.existsSync(this.filePath))
      throw new Error(`File not found: ${this.filePath}`);
    if (!fs.statSync(this.filePath).isFile())
      throw new Error(`Path is not a file: ${this.filePath}`);
  }

  // Main logic to analyze the log file
  analyze() {
    try {
      this.validateFile();
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(); // terminate the process on validation failure
    }

    const stream = fs.createReadStream(this.filePath, { encoding: "utf8" }); // Read the file as a stream

    stream.on("data", (chunk) => {
      const lines = (this.remainingFragment + chunk).split(/\r?\n/); // Split by new lines. lines is an array of lines
      this.remainingFragment = lines.pop(); // Save the last fragment for the next chunk


      // Loop through each line to check for "ERROR"
      for (const line of lines) {
        this.totalLines++;
        if (line.toUpperCase().includes("ERROR")) {
          this.totalErrors++;
          this.emit("errorFound", { lineNum: this.totalLines, line });
        }
      }
    });

    stream.on("end", () => {
      if (this.remainingFragment) {
        this.totalLines++;
        if (this.remainingFragment.toUpperCase().includes("ERROR")) {
          this.totalErrors++;
          this.emit("errorFound", {
            lineNum: this.totalLines,
            line: this.remainingFragment,
          });
        }
      }
      this.emit("summary", {
        totalLines: this.totalLines,
        totalErrors: this.totalErrors,
      });
    });

    stream.on("error", (err) => {
      console.error(`Read Error: ${err.message}`);
      process.exit();
    });
  }
}

// Main Execution
const filePath = process.argv[2];

if (!filePath) {
  console.log("Usage: node index.js <file-path>");
  process.exit();
}

const analyzer = new LogAnalyzer(filePath);

analyzer.on("errorFound", ({ lineNum, line }) => {
  console.log(`[LINE ${lineNum}] ${line}\n`);
});

analyzer.on("summary", (data) => {
  console.log("\n[--- Analysis Summary ---]");
  console.log(`Total Lines:   ${data.totalLines}`);
  console.log(`Total Errors:  ${data.totalErrors}`);
});

analyzer.analyze();
