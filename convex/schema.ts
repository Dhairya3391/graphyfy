import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  datasets: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    userId: v.id("users"),
    data: v.string(), // JSON stringified data
    nodeCount: v.number(),
    edgeCount: v.number(),
  }).index("by_user", ["userId"]),
  
  graphs: defineTable({
    name: v.string(),
    datasetId: v.id("datasets"),
    userId: v.id("users"),
    layout: v.string(), // JSON stringified layout configuration
    settings: v.string(), // JSON stringified visualization settings
  }).index("by_user", ["userId"])
    .index("by_dataset", ["datasetId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

// idk @ 2025-06-18T01:51:52.587Z
// refactor: improved schema.ts @ 2025-05-21T01:02:50.021Z