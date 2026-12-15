import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.stdout.isTTY) {
  throw new Error("Run npm run db:admin-reset -- <admin-email> in your local terminal");
}

const db = new DatabaseSync("file:.data/tinkerfly.sqlite?mode=rw");
try {
  const password = randomBytes(24).toString("base64url");
  const salt = randomBytes(16).toString("hex");
  const hash = `scrypt$${salt}$${scryptSync(password, salt, 32).toString("hex")}`;
  const { changes } = db.prepare("UPDATE admin_users SET password_hash = ? WHERE LOWER(email) = ?").run(hash, email);
  if (changes !== 1) throw new Error("No matching admin account in the imported local database");
  console.log(`New local admin password: ${password}`);
} finally {
  db.close();
}
