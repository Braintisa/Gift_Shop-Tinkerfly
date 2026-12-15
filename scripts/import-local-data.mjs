import { randomBytes, scryptSync } from "node:crypto";
import { closeSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const source = process.argv[2];
if (!source) throw new Error("Usage: npm run db:import -- <path-to-data-only-mysql-dump>");

const dump = readFileSync(source, "utf8");
const schema = readFileSync(new URL("./local-schema.sql", import.meta.url), "utf8");
const tables = ["categories", "products", "product_images", "site_settings", "testimonials", "social_gallery", "admin_emails", "admin_users"];
const batches = new Map(tables.map((table) => [table, []]));
const insertHeader = /^INSERT INTO `([a-z_]+)` \((`[a-z_]+`(?:,\s*`[a-z_]+`)*)\) VALUES\s*/gm;
const token = /\s*(NULL|'(?:[^'\\]|\\[\s\S]|'')*'|-?\d+(?:\.\d+)?|[(),;])/y;
const escapes = { "0": "\0", b: "\b", n: "\n", r: "\r", t: "\t", Z: "\x1a" };

for (const header of dump.matchAll(insertHeader)) {
  const [, table, columnList] = header;
  const target = batches.get(table);
  if (!target) throw new Error(`Unexpected table in dump: ${table}`);
  const columns = columnList.match(/[a-z_]+/g);
  const rows = [];
  token.lastIndex = header.index + header[0].length;

  const next = () => {
    const match = token.exec(dump);
    if (!match) throw new Error(`Unsupported value syntax in ${table}`);
    return match[1];
  };

  let separator;
  do {
    if (next() !== "(") throw new Error(`Expected row in ${table}`);
    const values = columns.map((_, index) => {
      if (index > 0 && next() !== ",") throw new Error(`Invalid column count in ${table}`);
      const value = next();
      if (value === "NULL") return null;
      if (value.startsWith("'")) {
        return value.slice(1, -1).replace(/\\([\s\S])|''/g, (_, escaped) =>
          escaped === undefined ? "'" : escapes[escaped] ?? escaped,
        );
      }
      if (!/^-?\d/.test(value)) throw new Error(`Invalid value in ${table}`);
      return Number(value);
    });
    if (next() !== ")") throw new Error(`Invalid row in ${table}`);
    rows.push(values);
    separator = next();
  } while (separator === ",");
  if (separator !== ";") throw new Error(`Invalid statement terminator in ${table}`);
  target.push({ columns, rows });
}

if (!batches.get("products").length || !batches.get("admin_users").length) {
  throw new Error("The dump must contain product data and admin accounts");
}

mkdirSync(".data", { recursive: true });
const destination = ".data/tinkerfly.sqlite";
closeSync(openSync(destination, "wx", 0o600));
let db;
let imported = false;
try {
  db = new DatabaseSync(destination);
  db.exec("BEGIN IMMEDIATE");
  db.exec(schema);
  for (const table of tables) {
    const allowed = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map((column) => column.name));
    for (const { columns, rows } of batches.get(table)) {
      if (columns.some((column) => !allowed.has(column))) throw new Error(`Unknown column in ${table}`);
      const insert = db.prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`);
      for (const row of rows) {
        if (table === "admin_users") {
          const index = columns.indexOf("password_hash");
          const encoded = row[index];
          if (typeof encoded !== "string") throw new Error("Missing admin password representation");
          if (!encoded.startsWith("scrypt$")) {
            const password = Buffer.from(encoded, "base64");
            if (!password.length || password.toString("base64") !== encoded) throw new Error("Unsupported admin password representation");
            const salt = randomBytes(16).toString("hex");
            row[index] = `scrypt$${salt}$${scryptSync(password, salt, 32).toString("hex")}`;
          }
        }
        if (table === "admin_emails" && columns.includes("recovery_keyword")) {
          row[columns.indexOf("recovery_keyword")] = null;
        }
        insert.run(...row);
      }
    }
  }
  try {
    writeFileSync(".data/admin-session.key", randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  db.exec("COMMIT");
  imported = true;
  for (const table of tables) {
    console.log(`${table}: ${db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total}`);
  }
} finally {
  db?.close();
  if (!imported) unlinkSync(destination);
}
