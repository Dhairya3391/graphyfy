import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const saveGraph = mutation({
  args: {
    name: v.string(),
    datasetId: v.id("datasets"),
    layout: v.string(),
    settings: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Verify dataset ownership
    const dataset = await ctx.db.get(args.datasetId);
    if (!dataset || dataset.userId !== userId) {
      throw new Error("Dataset not found or access denied");
    }

    return await ctx.db.insert("graphs", {
      name: args.name,
      datasetId: args.datasetId,
      userId,
      layout: args.layout,
      settings: args.settings,
    });
  },
});

export const getUserGraphs = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("graphs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getGraph = query({
  args: { graphId: v.id("graphs") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const graph = await ctx.db.get(args.graphId);
    if (!graph || graph.userId !== userId) {
      throw new Error("Graph not found or access denied");
    }

    return graph;
  },
});
