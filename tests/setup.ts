import { config } from "dotenv";

// vitest runs with cwd = tests/, so the default .env resolution works.
// These are public (anon) values — safe; the anon key ships to the browser.
config();
