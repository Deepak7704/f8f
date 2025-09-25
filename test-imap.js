const Imap = require("node-imap");

// Test IMAP connection with detailed logging
const testConfig = {
  user: "wymaditya@gmail.com",
  password: "dolujffeszaaogvq", // Replace with actual app password
  host: "imap.gmail.com",
  port: 993,
  tls: true,
  tlsOptions: {
    rejectUnauthorized: false,
  },
  connTimeout: 60000,
  authTimeout: 30000,
  debug: console.log,
};

console.log("Testing IMAP connection...");
console.log("Config:", { ...testConfig, password: "[MASKED]" });

const imap = new Imap(testConfig);

imap.once("ready", function () {
  console.log("✅ IMAP connection successful!");
  imap.openBox("INBOX", true, function (err, box) {
    if (err) {
      console.error("❌ Error opening INBOX:", err);
    } else {
      console.log("✅ INBOX opened successfully");
      console.log("Messages:", box.messages.total);
    }
    imap.end();
  });
});

imap.once("error", function (err) {
  console.error("❌ IMAP Error:", err);
});

imap.once("end", function () {
  console.log("IMAP connection ended");
});

console.log("Attempting to connect...");
imap.connect();

// Timeout the test after 60 seconds
setTimeout(() => {
  console.error("❌ Test timeout after 60 seconds");
  process.exit(1);
}, 60000);
