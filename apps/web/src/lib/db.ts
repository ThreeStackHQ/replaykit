import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@replaykit/db";

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });
