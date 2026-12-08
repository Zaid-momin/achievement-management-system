require("dotenv").config({ quiet: true });
const app = require("./app");
const connectDatabase = require("./config/db");
const createAdmin = require("./config/createAdmin");

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("Set JWT_SECRET in .env");
  await connectDatabase();
  await createAdmin();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
