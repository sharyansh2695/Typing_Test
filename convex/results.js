import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const saveResult = mutation({
  args: {
    studentId: v.string(),          // ← FIXED: string instead of v.id()
    paragraphId: v.id("paragraphs"),
    symbols: v.number(),
    totalSymbols: v.optional(v.number()),
    seconds: v.number(),
    accuracy: v.number(),
    wpm: v.number(),
    text: v.optional(v.string()),
  },

  handler: async (ctx, args) => {
    return await ctx.db.insert("results", {
      ...args,
      createdAt: new Date().toISOString(),
    });
  },
});

// Optional: Admin fetch
export const getAllResults = query({
  handler: async (ctx) => {
    return ctx.db.query("results").collect();
  },
});
