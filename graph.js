import { writeFileSync } from "fs";
import { faker } from "@faker-js/faker";

const NUM_NODES = 1000;
const CLUSTER_SIZE = 5; // people per cluster
const RELATION_TYPES = ["knows", "works_with", "family", "met_at_event"];

const nodes = [];
const edges = [];
const idSet = new Set();

function createPerson(id) {
  return {
    id: id.toString(),
    label: faker.person.fullName(),
    job: faker.person.jobTitle(),
    email: faker.internet.email(),
    location: faker.location.city(),
  };
}

function addEdge(source, target, type) {
  if (source === target || idSet.has(`${source}-${target}`)) return;
  edges.push({ source, target, type });
  idSet.add(`${source}-${target}`);
}

// Create nodes
for (let i = 1; i <= NUM_NODES; i++) {
  nodes.push(createPerson(i));
}

// Create clusters
for (let i = 0; i < NUM_NODES; i += CLUSTER_SIZE) {
  const cluster = nodes.slice(i, i + CLUSTER_SIZE);

  // Fully connect some nodes within the cluster
  for (let a = 0; a < cluster.length; a++) {
    for (let b = a + 1; b < cluster.length; b++) {
      if (Math.random() < 0.6) {
        // 60% chance of connection
        const type = faker.helpers.arrayElement(RELATION_TYPES);
        addEdge(cluster[a].id, cluster[b].id, type);
      }
    }
  }

  // Randomly link some people outside the cluster
  for (let j = 0; j < 3; j++) {
    const from = faker.helpers.arrayElement(cluster);
    const to = faker.helpers.arrayElement(nodes);
    const type = faker.helpers.arrayElement(RELATION_TYPES);
    if (Math.random() < 0.2) {
      addEdge(from.id, to.id, type);
    }
  }
}

// Output data
const graph = {
  nodes,
  edges,
};

writeFileSync("graph.json", JSON.stringify(graph, null, 2));
console.log("✅ Generated graph.json with rich, connected data");

// misc changes @ 2025-05-25T20:33:29.797Z
// update graph.js @ 2025-06-06T06:14:23.100Z