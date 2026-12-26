// Loaded automatically by `npm start`. Reads and writes progress.json in the project root.
const fs = require("fs");
const path = require("path");

const serve = (app, name) => {
  const file = path.join(__dirname, "..", `${name}.json`);
  app.use(`/api/${name}`, (req, res) => {
    const fail = (e) => { res.statusCode = 500; res.end(String(e)); };
    if (req.method === "GET") {
      try {
        const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "{}";
        JSON.parse(text);
        res.setHeader("Content-Type", "application/json");
        return res.end(text);
      } catch (e) {
        return fail(e);
      }
    }
    if (req.method !== "PUT" || !req.is("application/json")) return fail("Unsupported request");
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const data = JSON.stringify(JSON.parse(body), null, 2);
        fs.writeFileSync(`${file}.tmp`, data);
        fs.renameSync(`${file}.tmp`, file);
        res.end("ok");
      } catch (e) {
        fail(e);
      }
    });
  });
};

module.exports = (app) => ["progress", "lists"].forEach((name) => serve(app, name));
