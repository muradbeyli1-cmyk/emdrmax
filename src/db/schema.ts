import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type {
  AssessmentData,
  BlsEntry,
  SessionAddiction,
  SessionTarget,
  SessionTask,
} from "@/lib/types";

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameKey: text("name_key").notNull().unique(),
  age: integer("age").notNull(),
  passHash: text("pass_hash").notNull(),
  token: text("token"),
  trauma: boolean("trauma").notNull().default(true),
  alcohol: boolean("alcohol").notNull().default(false),
  smoking: boolean("smoking").notNull().default(false),
  riskFlag: boolean("risk_flag").notNull().default(false),
  onboarded: boolean("onboarded").notNull().default(false),
  status: text("status").notNull().default("active"),
  completionType: text("completion_type"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const assessments = pgTable(
  "assessments",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    data: jsonb("data").$type<AssessmentData>().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("assessments_client_kind").on(t.clientId, t.kind)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
    durationSec: integer("duration_sec").notNull().default(0),
    mood0: integer("mood0"),
    mood1: integer("mood1"),
    symptomsPct: integer("symptoms_pct"),
    sud0: integer("sud0"),
    sud1: integer("sud1"),
    voc0: integer("voc0"),
    voc1: integer("voc1"),
    body0: integer("body0"),
    body1: integer("body1"),
    traumaPre: integer("trauma_pre"),
    traumaPost: integer("trauma_post"),
    addictionPre: integer("addiction_pre"),
    addictionPost: integer("addiction_post"),
    addiction: jsonb("addiction").$type<SessionAddiction>(),
    target: jsonb("target").$type<SessionTarget>(),
    blsLog: jsonb("bls_log").$type<BlsEntry[]>(),
    task: jsonb("task").$type<SessionTask>(),
    notes: text("notes"),
  },
  (t) => [uniqueIndex("sessions_client_number").on(t.clientId, t.number)],
);

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id")
    .notNull()
    .unique()
    .references(() => clients.id, { onDelete: "cascade" }),
  psychologistName: text("psychologist_name").notNull(),
  license: text("license"),
  institution: text("institution"),
  summary: text("summary"),
  recommendations: text("recommendations"),
  signature: text("signature").notNull(),
  signedAt: timestamp("signed_at").notNull().defaultNow(),
});

export type Client = typeof clients.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type ReportRow = typeof reports.$inferSelect;
