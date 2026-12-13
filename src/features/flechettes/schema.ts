import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "@/lib/db/auth-schema";
import type { Dart } from "./engine";

/**
 * Une partie de fléchettes. On ne stocke que les fléchettes lancées :
 * les scores sont recalculés à partir d'elles (voir engine.ts).
 */
export const dartGame = pgTable(
  "dart_game",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    players: jsonb("players").$type<string[]>().notNull(),
    startScore: integer("start_score").notNull(),
    doubleOut: boolean("double_out").notNull(),
    darts: jsonb("darts").$type<Dart[]>().notNull().default([]),
    /** Index du gagnant dans `players`, null tant que la partie n'est pas finie. */
    winner: integer("winner"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    finishedAt: timestamp("finished_at"),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("dart_game_user_created_idx").on(t.userId, t.createdAt)],
);

export type DartGame = typeof dartGame.$inferSelect;
