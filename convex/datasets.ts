import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const uploadDataset = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    data: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Parse and validate the data
    let parsedData;
    try {
      parsedData = JSON.parse(args.data);
    } catch (error) {
      throw new Error("Invalid JSON data");
    }

    // Count nodes and edges
    const nodeCount = parsedData.nodes ? parsedData.nodes.length : 0;
    const edgeCount = parsedData.edges ? parsedData.edges.length : 0;

    return await ctx.db.insert("datasets", {
      name: args.name,
      description: args.description,
      userId,
      data: args.data,
      nodeCount,
      edgeCount,
    });
  },
});

export const getUserDatasets = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("datasets")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getDataset = query({
  args: { datasetId: v.id("datasets") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const dataset = await ctx.db.get(args.datasetId);
    if (!dataset || dataset.userId !== userId) {
      throw new Error("Dataset not found or access denied");
    }

    return dataset;
  },
});

export const deleteDataset = mutation({
  args: { datasetId: v.id("datasets") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const dataset = await ctx.db.get(args.datasetId);
    if (!dataset || dataset.userId !== userId) {
      throw new Error("Dataset not found or access denied");
    }

    // Delete associated graphs
    const graphs = await ctx.db
      .query("graphs")
      .withIndex("by_dataset", (q) => q.eq("datasetId", args.datasetId))
      .collect();
    
    for (const graph of graphs) {
      await ctx.db.delete(graph._id);
    }

    await ctx.db.delete(args.datasetId);
  },
});

// misc changes @ 2025-07-23T01:03:12.186Z