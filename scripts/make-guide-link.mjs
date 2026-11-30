// Prints a personal planning guide link for testing: the same link the welcome email will carry.
//   node scripts/make-guide-link.mjs <memberId> [baseUrl] [emailId]
//   node scripts/make-guide-link.mjs test-member http://localhost:3000
// Reads EMAIL_LINK_SECRET (or BETTER_AUTH_SECRET) from the environment or .env.local.
import { existsSync, readFileSync } from "node:fs";
import { loadTypescriptModule } from "../tests/unit/load-typescript-module.mjs";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const [memberId, base = "https://www.travelsamericas.com", emailId = "O0"] = process.argv.slice(2);
if (!memberId) {
  console.error("Usage: node scripts/make-guide-link.mjs <memberId> [baseUrl] [emailId]");
  process.exit(1);
}
const { createEmailLinkToken } = await loadTypescriptModule("../../app/lib/email-link-token.ts");
console.log(`${base.replace(/\/$/, "")}/email/guide/${createEmailLinkToken(memberId, emailId)}`);
