import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function usage() {
  console.error(
    "Usage: node scripts/create-users.mjs <email> <password> [email password ...]",
  );
  console.error("");
  console.error("Creates one or more Supabase Auth users (local admin operation).");
  console.error(
    "Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
  );
  console.error("Never commit .env.local or the service role key.");
}

const args = process.argv.slice(2).filter((arg) => arg !== "--");

if (args.length === 0 || args.length % 2 !== 0) {
  usage();
  process.exit(1);
}

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local and fill in the local-only service role key.",
  );
  process.exit(1);
}

const users = [];
for (let i = 0; i < args.length; i += 2) {
  const email = args[i].trim().toLowerCase();
  const password = args[i + 1];

  if (!email || !email.includes("@")) {
    console.error(`Invalid email: "${args[i]}"`);
    process.exit(1);
  }
  if (!password || password.length < 6) {
    console.error(`Password for ${email} must be at least 6 characters.`);
    process.exit(1);
  }

  users.push({ email, password });
}

const admin = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let failed = false;

for (const { email, password } of users) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) {
    failed = true;
    console.error(`✗ ${email}: ${error.message}`);
    continue;
  }

  console.log(`✓ ${email}`);
  console.log(`  id: ${data.user?.id ?? "(unknown)"}`);
}

if (failed) process.exit(1);
