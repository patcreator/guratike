import "dotenv/config"; // must be the first import so DATABASE_URL is loaded before ./index
import { seed } from "./seed";

seed()
  .then(() => {
    console.log("Seed complete");
    process.exit(0); // the DB connection would otherwise keep the process open
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });