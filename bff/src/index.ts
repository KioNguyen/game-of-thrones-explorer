import dotenv from "dotenv";
dotenv.config();
import { buildServer } from "./server";

const port = Number(process.env.PORT || 4000);
const app = buildServer();
app.listen(port, () =>
  console.log(`BFF listening on http://localhost:${port}`)
);
