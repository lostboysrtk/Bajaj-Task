const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = "sarthaksharma_28122003";
const EMAIL = "ss7824@srmist.edu.in";
const ROLL = "RA2311056010097";

function isValid(entry) {
  const trimmed = entry.trim();
  return /^[A-Z]->[A-Z]$/.test(trimmed) && trimmed[0] !== trimmed[3];
}

function findRoot(dsu, id) {
  if (dsu[id] !== id) dsu[id] = findRoot(dsu, dsu[id]);
  return dsu[id];
}

function union(dsu, a, b) {
  const ra = findRoot(dsu, a);
  const rb = findRoot(dsu, b);
  if (ra !== rb) dsu[ra] = rb;
}

function buildTree(node, childrenMap, visited) {
  const obj = {};
  if (!childrenMap[node]) return obj;
  for (const child of childrenMap[node]) {
    if (!visited.has(child)) {
      visited.add(child);
      obj[child] = buildTree(child, childrenMap, visited);
    }
  }
  return obj;
}

function calcDepth(node, childrenMap) {
  if (!childrenMap[node] || childrenMap[node].length === 0) return 1;
  return 1 + Math.max(...childrenMap[node].map(c => calcDepth(c, childrenMap)));
}

function hasCycle(node, childrenMap, visited, stack) {
  visited.add(node);
  stack.add(node);
  for (const child of (childrenMap[node] || [])) {
    if (!visited.has(child)) {
      if (hasCycle(child, childrenMap, visited, stack)) return true;
    } else if (stack.has(child)) {
      return true;
    }
  }
  stack.delete(node);
  return false;
}

app.post("/bfhl", (req, res) => {
  const data = req.body.data || [];

  const invalidEntries = [];
  const seenEdges = new Set();
  const duplicateEdges = [];
  const validEdges = [];

  for (const entry of data) {
    const trimmed = (typeof entry === "string" ? entry : "").trim();
    if (!isValid(trimmed)) {
      invalidEntries.push(trimmed || entry);
      continue;
    }
    if (seenEdges.has(trimmed)) {
      if (!duplicateEdges.includes(trimmed)) duplicateEdges.push(trimmed);
      continue;
    }
    seenEdges.add(trimmed);
    validEdges.push(trimmed);
  }

  const childrenMap = {};
  const parentOf = {};
  const allNodes = new Set();

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->");
    allNodes.add(parent);
    allNodes.add(child);
    if (parentOf[child] !== undefined) continue;
    parentOf[child] = parent;
    if (!childrenMap[parent]) childrenMap[parent] = [];
    childrenMap[parent].push(child);
  }

  const nodes = [...allNodes];
  const dsu = {};
  for (const n of nodes) dsu[n] = n;

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->");
    if (parentOf[child] === parent) union(dsu, parent, child);
  }

  const components = {};
  for (const n of nodes) {
    const root = findRoot(dsu, n);
    if (!components[root]) components[root] = [];
    components[root].push(n);
  }

  const childNodes = new Set(Object.keys(parentOf));

  const hierarchies = [];

  for (const compNodes of Object.values(components)) {
    const candidates = compNodes.filter(n => !childNodes.has(n));
    let root;
    if (candidates.length > 0) {
      root = candidates.sort()[0];
    } else {
      root = compNodes.sort()[0];
    }

    const cycleVisited = new Set();
    const cycleStack = new Set();
    let cyclic = false;
    for (const n of compNodes) {
      if (!cycleVisited.has(n)) {
        if (hasCycle(n, childrenMap, cycleVisited, cycleStack)) {
          cyclic = true;
          break;
        }
      }
    }

    if (cyclic) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const visited = new Set([root]);
      const tree = { [root]: buildTree(root, childrenMap, visited) };
      const depth = calcDepth(root, childrenMap);
      hierarchies.push({ root, tree, depth });
    }
  }

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const totalTrees = nonCyclic.length;
  const totalCycles = hierarchies.length - totalTrees;

  let largestTreeRoot = "";
  let maxDepth = -1;
  for (const h of nonCyclic) {
    if (h.depth > maxDepth || (h.depth === maxDepth && h.root < largestTreeRoot)) {
      maxDepth = h.depth;
      largestTreeRoot = h.root;
    }
  }

  res.json({
    user_id: USER_ID,
    email_id: EMAIL,
    college_roll_number: ROLL,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot,
    },
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT);
