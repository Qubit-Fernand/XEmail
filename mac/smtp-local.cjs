// Test-only SMTP sink, bound to loopback. No relay or message delivery.
const net = require("node:net");
const messages = [];
const server = net.createServer((socket) => {
  let buffer = "",
    data = null;
  const reply = (text) => socket.write(text + "\r\n");
  reply("220 localhost test");
  socket.on("data", (chunk) => {
    buffer += chunk;
    while (buffer.includes("\r\n")) {
      const end = buffer.indexOf("\r\n"),
        line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (data !== null) {
        if (line !== ".") {
          data.push(line);
          continue;
        }
        messages.push(data.join("\n"));
        data = null;
        reply("250 Accepted");
      } else if (/^EHLO/i.test(line)) reply("250-localhost\r\n250 AUTH PLAIN");
      else if (/^AUTH /i.test(line)) reply("235 Authenticated");
      else if (/^DATA/i.test(line)) {
        data = [];
        reply("354 Send data");
      } else if (/^QUIT/i.test(line)) {
        reply("221 Goodbye");
        socket.end();
      } else reply("250 OK");
    }
  });
});
module.exports = { server, messages };
