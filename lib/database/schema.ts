import { bigint, boolean, foreignKey, index, integer, jsonb, pgTable, text, timestamp, unique } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import type { DepartmentAnswers, QuestionSnapshot } from "@/lib/inductions/schema"



export const inductionSubmission = pgTable("induction_submission", {
  id: text().primaryKey().notNull(),
  eventId: text("event_id").notNull(),
  cycleId: text("cycle_id").notNull(),
  departmentId: text("department_id").notNull(),
  name: text().notNull(),
  email: text().notNull(),
  rollNumber: text("roll_number").notNull(),
  phone: text().notNull(),
  branch: text().notNull(),
  // Nullable only for rows saved before the question existed.
  year: text(),
  // Nullable only for rows saved before the question existed.
  gender: text(),
  linkedinUrl: text("linkedin_url").notNull(),
  githubUrl: text("github_url").notNull(),
  orcidUrl: text("orcid_url"),
  portfolioUrl: text("portfolio_url"),
  otherClubs: text("other_clubs").notNull(),
  whyGdgc: text("why_gdgc").notNull(),
  // 1 is the applicant's first choice within the cycle.
  preference: integer().notNull(),
  answers: jsonb().$type<DepartmentAnswers>().notNull(),
  formVersion: integer("form_version").notNull(),
  questionSnapshot: jsonb("question_snapshot").$type<QuestionSnapshot[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
}, (table) => [
  unique("induction_submission_cycle_department_email_unique").on(table.cycleId, table.departmentId, table.email),
  unique("induction_submission_cycle_department_roll_unique").on(table.cycleId, table.departmentId, table.rollNumber),
  index("induction_submission_cycle_email_lookup").on(table.cycleId, table.email),
  index("induction_submission_cycle_roll_lookup").on(table.cycleId, table.rollNumber),
  index("induction_submission_cycle_department_lookup").on(table.cycleId, table.departmentId, table.createdAt),
]);

export const domainEventRegistration = pgTable("domain_event_registration", {
  id: text().primaryKey().notNull(),
  eventId: text("event_id").notNull(),
  domainId: text("domain_id").notNull(),
  name: text().notNull(),
  email: text().notNull(),
  rollNumber: text("roll_number").notNull(),
  branch: text().notNull(),
  year: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
}, (table) => [
  unique("domain_event_registration_event_domain_email_unique").on(table.eventId, table.domainId, table.email),
  unique("domain_event_registration_event_domain_roll_unique").on(table.eventId, table.domainId, table.rollNumber),
  index("domain_event_registration_event_email_lookup").on(table.eventId, table.email),
  index("domain_event_registration_event_roll_lookup").on(table.eventId, table.rollNumber),
  index("domain_event_registration_event_domain_lookup").on(table.eventId, table.domainId, table.createdAt),
]);

export const eventRegistration = pgTable("event_registration", {
	id: text().primaryKey().notNull(),
	eventId: text("event_id").notNull(),
	name: text().notNull(),
	email: text().notNull(),
	rollNumber: text("roll_number").notNull(),
	course: text().notNull(),
	branch: text().notNull(),
	year: text().notNull(),
	phone: text().notNull(),
	interests: text().array().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
}, (table) => [
	unique("event_registration_event_email_unique").on(table.eventId, table.email),
	unique("event_registration_event_roll_unique").on(table.eventId, table.rollNumber),
]);

export const registrationAttempt = pgTable("registration_attempt", {
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	eventId: text("event_id").notNull(),
	clientHash: text("client_hash").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
}, (table) => [
	index("registration_attempt_lookup").on(table.eventId, table.clientHash, table.createdAt),
]);

export const appDevResponse = pgTable("app_dev_response", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	branch: text().notNull(),
	answer: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

// The four tables below belonged to member sign-in, which has been removed.
// They stay here so that drizzle-kit does not generate a migration that drops them.
export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const user = pgTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("user_email_unique").on(table.email),
]);

export const account = pgTable("account", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: 'string' }),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const session = pgTable("session", {
	id: text().primaryKey().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("session_token_unique").on(table.token),
]);

// Sign-in for the admin panel at /admin. Only active members of the GitHub organization have rows here.
export const adminUser = pgTable("admin_user", {
  id: text().primaryKey().notNull(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const adminSession = pgTable("admin_session", {
  id: text().primaryKey().notNull(),
  userId: text("user_id").notNull().references(() => adminUser.id, { onDelete: "cascade" }),
  token: text().notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("admin_session_user").on(table.userId)]);

export const adminAccount = pgTable("admin_account", {
  id: text().primaryKey().notNull(),
  userId: text("user_id").notNull().references(() => adminUser.id, { onDelete: "cascade" }),
  providerId: text("provider_id").notNull(),
  // The GitHub account number.
  accountId: text("account_id").notNull(),
  // Tokens are encrypted before they are stored.
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text(),
  password: text(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("admin_account_provider_account_unique").on(table.providerId, table.accountId),
  index("admin_account_user").on(table.userId),
]);

export const adminVerification = pgTable("admin_verification", {
  id: text().primaryKey().notNull(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("admin_verification_identifier").on(table.identifier)]);

// Who may see what in the admin panel. An empty collection or section means all of them.
export const adminGrant = pgTable("admin_grant", {
  id: text().primaryKey().notNull(),
  subjectType: text("subject_type").$type<"person" | "team" | "everyone">().notNull(),
  // The GitHub number of the person or team, or "everyone".
  subjectId: text("subject_id").notNull(),
  subjectName: text("subject_name").notNull(),
  role: text().$type<"view" | "download" | "manager" | "owner">().notNull(),
  collectionId: text("collection_id"),
  sectionId: text("section_id"),
  // Phone numbers and gender.
  sensitive: boolean().default(false).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("admin_grant_subject_scope_unique")
    .on(table.subjectType, table.subjectId, table.collectionId, table.sectionId)
    .nullsNotDistinct(),
]);

// Sign-ins, downloads, and access changes. The panel only ever adds rows here.
export const adminHistory = pgTable("admin_history", {
  id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  actorId: text("actor_id").notNull(),
  actorLogin: text("actor_login").notNull(),
  action: text().notNull(),
  detail: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("admin_history_created").on(table.createdAt)]);
