import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  students: defineTable({
    name: v.string(),
    rollNumber: v.string(),
  })
    .index("by_rollNumber", ["rollNumber"])
    .index("by_name", ["name"]),

  paragraphs: defineTable({
    content: v.string(),
    difficulty: v.optional(v.string()),
  }),

  timeSettings: defineTable({
    duration: v.number(),
    label: v.optional(v.string()),
  }),

  // Final corrected results table
  results: defineTable({
    studentId: v.string(),              // stored as string from localStorage
    paragraphId: v.id("paragraphs"),

    symbols: v.number(),
    totalSymbols: v.optional(v.number()), // original number of symbols in the paragraph
    seconds: v.number(),
    wpm: v.number(),
    accuracy: v.number(),

    text: v.optional(v.string()),
    createdAt: v.string(),
  })
    .index("by_student", ["studentId"])
    .index("by_paragraph", ["paragraphId"]),
});
