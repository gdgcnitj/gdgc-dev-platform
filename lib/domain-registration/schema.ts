import { z } from "zod";
import { departmentIds, type DepartmentId } from "@/lib/content/departments";
import { registrationSchema } from "@/lib/content/registration";
import { eventSectionSchema } from "@/lib/events/schema";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const copy = z.string().trim().min(1);

export const domainSessionSchema = z.object({
  id: z.enum(departmentIds),
  title: copy,
  summary: copy,
  dateLabel: copy.default("TBD"),
  venue: copy.default("TBD"),
  format: copy.default("Workshop & contest"),
  sections: z.array(eventSectionSchema).min(1),
});

export const domainEventProgramSchema = z
  .object({
    eventId: id,
    // Undefined means no cap on how many domains a student can register for.
    maxDomains: z.number().int().min(1).max(departmentIds.length).optional(),
    domains: z.array(domainSessionSchema).min(1).max(departmentIds.length),
  })
  .superRefine((program, ctx) => {
    if (
      new Set(program.domains.map((domain) => domain.id)).size !==
      program.domains.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["domains"],
        message: "Domain IDs must be unique",
      });
    }
  });

export type DomainSession = z.infer<typeof domainSessionSchema>;
export type DomainEventProgram = z.infer<typeof domainEventProgramSchema>;

export function defineDomainEventProgram(
  input: z.input<typeof domainEventProgramSchema>,
): DomainEventProgram {
  return domainEventProgramSchema.parse(input);
}

export const domainRegistrationDetailsSchema = registrationSchema
  .pick({ name: true, email: true, branch: true, year: true })
  .extend({
    rollNumber: z
      .string()
      .trim()
      .regex(/^\d{8}$/, "Enter your 8-digit roll number"),
  })
  .strict();

export type DomainRegistrationDetails = z.infer<
  typeof domainRegistrationDetailsSchema
>;
export type DomainRegistrationDraft = Record<
  keyof DomainRegistrationDetails,
  string
>;

export const emptyDomainRegistrationDraft: DomainRegistrationDraft = {
  name: "",
  rollNumber: "",
  email: "",
  branch: "",
  year: "",
};

export function domainRegistrationSchema(
  allowedDomainIds: readonly DepartmentId[],
  maxDomains?: number,
) {
  const allowed = new Set<string>(allowedDomainIds);
  const domainsField = z
    .array(z.string())
    .min(1, "Choose at least one domain")
    .refine(
      (values) =>
        new Set(values).size === values.length &&
        values.every((value) => allowed.has(value)),
      "Choose from the listed domains",
    )
    .transform((values) =>
      allowedDomainIds.filter((domainId) => values.includes(domainId)),
    );

  return domainRegistrationDetailsSchema
    .extend({
      domains: maxDomains
        ? domainsField.refine(
            (values) => values.length <= maxDomains,
            `Choose up to ${maxDomains} domain${maxDomains === 1 ? "" : "s"}`,
          )
        : domainsField,
      // Hidden honeypot field; browsers autofill names like "company" so we use this name.
      leaveBlank: z.string().max(200).optional(),
    })
    .strict();
}

export type DomainRegistrationResult =
  | {
      ok: true;
      status: "created" | "duplicate";
      domains: DepartmentId[];
      alreadyRegistered: DepartmentId[];
    }
  | {
      ok: false;
      error: string;
      code?: "closed" | "invalid" | "limited" | "full";
    };
