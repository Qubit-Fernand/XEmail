// Loopback fixture for IMAP receipt, including a MIME attachment.
const net = require("node:net");
const uid = Math.floor(Date.now() / 1000);
const subject = "Loopback " + uid;
const message = [
  "From: Local Tester <sender@example.com>",
  "To: test@example.com",
  "Date: " + new Date().toUTCString(),
  "Subject: " + subject,
  "Message-ID: <" + uid + "@example.com>",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="localfixture"',
  "",
  "--localfixture",
  "Content-Type: text/plain; charset=utf-8",
  "",
  "Offline receipt verified.",
  "--localfixture",
  'Content-Type: text/plain; name="test.txt"',
  'Content-Disposition: attachment; filename="test.txt"',
  "",
  "XEmail local attachment.",
  "--localfixture--",
  "",
].join("\r\n");
const server = net.createServer((socket) => {
  socket.on("error", (error) => {
    if (error.code !== "ECONNRESET") throw error;
  });
  let buffer = "";
  const reply = (s) => socket.write(s + "\r\n");
  reply("* OK Local IMAP");
  socket.on("data", (chunk) => {
    buffer += chunk;
    while (buffer.includes("\r\n")) {
      const end = buffer.indexOf("\r\n"),
        line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      const [tag, command, sub] = line.split(" ");
      switch (command) {
        case "CAPABILITY":
          reply("* CAPABILITY IMAP4rev1");
          break;
        case "LOGIN":
          break;
        case "LIST":
          reply('* LIST (\\HasNoChildren) "/" "INBOX"');
          break;
        case "EXAMINE":
        case "SELECT":
          reply("* 1 EXISTS");
          reply("* OK [UIDVALIDITY 51] Valid");
          break;
        case "UID":
          if (sub === "SEARCH") reply("* SEARCH " + uid);
          if (sub === "FETCH")
            reply(
              "* 1 FETCH (UID " +
                uid +
                " BODY[] {" +
                Buffer.byteLength(message) +
                "}\r\n" +
                message +
                ")",
            );
          break;
        case "LOGOUT":
          reply("* BYE");
          break;
        default:
          reply(tag + " BAD Not supported");
          continue;
      }
      reply(tag + " OK " + command + " complete");
      if (command === "LOGOUT") socket.end();
    }
  });
});
module.exports = { server, subject };
