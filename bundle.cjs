const fs = require("node:fs"),
  path = require("node:path");
const read = (name) =>
  fs.readFileSync(path.join(__dirname, "dist", name), "utf8");
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="([\w.]+)"\s*\/?>/g,
    (_, file) => "<style>" + read(file) + "</style>",
  )
  .replace(
    /<script src="([\w.]+)"><\/script>/g,
    (_, file) => "<script>\n" + read(file) + "\n</script>",
  );
if (html.includes("<script src=") || html.includes('<link rel="stylesheet"'))
  throw new Error("Missing inline assets");
fs.writeFileSync(process.argv[2] || "Elemental.html", html);
const entry = read("index.html").replace(
  /(href|src)="([\w.]+\.(?:css|js))"/g,
  '$1="dist/$2"',
);
fs.writeFileSync(path.join(__dirname, "index.html"), entry);
