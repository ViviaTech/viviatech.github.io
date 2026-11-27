/**
 * Lays out a commit graph as an octilinear schematic: time runs left to right, each branch has a lane,
 * and a branch leaves or joins its parent with one 45° run, the same grammar as the homepage circuit.
 * Used for Git Visualizer's concept illustration; the commits are an example repository, declared below.
 */

export interface CommitSpec {
  id: string;
  lane: number;
  parents?: string[];
  /** Tag drawn above the commit, e.g. a version. */
  tag?: string;
  /** Branch name drawn at the commit that starts a lane. */
  branch?: string;
}

export interface Node {
  id: string;
  x: number;
  y: number;
  lane: number;
  merge: boolean;
  tag?: string;
  branch?: string;
}

export interface Edge {
  d: string;
  lane: number;
  length: number;
  from: string;
  to: string;
}

export interface Graph {
  width: number;
  height: number;
  nodes: Node[];
  edges: Edge[];
  lanes: { y: number; lane: number }[];
}

/** An example repository: a main line, a feature branch, a short fix and a second feature. */
export const EXAMPLE: CommitSpec[] = [
  { id: 'c1', lane: 0, branch: 'main' },
  { id: 'c2', lane: 0, parents: ['c1'] },
  { id: 'c3', lane: 1, parents: ['c2'], branch: 'feature/search' },
  { id: 'c4', lane: 0, parents: ['c2'], tag: 'v1.0' },
  { id: 'c5', lane: 1, parents: ['c3'] },
  { id: 'c6', lane: 2, parents: ['c4'], branch: 'fix/scroll' },
  { id: 'c7', lane: 1, parents: ['c5'] },
  { id: 'c8', lane: 0, parents: ['c4', 'c6'] },
  { id: 'c9', lane: 1, parents: ['c7'] },
  { id: 'c10', lane: 0, parents: ['c8', 'c9'], tag: 'v1.1' },
  { id: 'c11', lane: 2, parents: ['c10'], branch: 'feature/export' },
  { id: 'c12', lane: 0, parents: ['c10'] },
  { id: 'c13', lane: 2, parents: ['c11'] },
  { id: 'c14', lane: 0, parents: ['c12'] },
];

export function layout(commits: CommitSpec[], { step = 72, laneGap = 34, pad = 36 } = {}): Graph {
  const index = new Map(commits.map((c, i) => [c.id, i]));
  const laneCount = Math.max(...commits.map((c) => c.lane)) + 1;
  const xOf = (i: number) => pad + i * step;
  const yOf = (lane: number) => pad + 18 + lane * laneGap;

  const nodes: Node[] = commits.map((c, i) => ({
    id: c.id,
    x: xOf(i),
    y: yOf(c.lane),
    lane: c.lane,
    merge: (c.parents?.length ?? 0) > 1,
    tag: c.tag,
    branch: c.branch,
  }));

  const edges: Edge[] = [];
  for (const c of commits) {
    const child = nodes[index.get(c.id)!];
    for (const parentId of c.parents ?? []) {
      const parent = nodes[index.get(parentId)!];
      const dy = child.y - parent.y;
      if (Math.abs(dy) > child.x - parent.x) {
        throw new Error(`dag: ${parentId} → ${c.id} changes lanes faster than 45°; move the commit later.`);
      }
      let d: string;
      let length: number;
      if (dy === 0) {
        d = `M${parent.x} ${parent.y}H${child.x}`;
        length = child.x - parent.x;
      } else if (child.lane > parent.lane) {
        // Branching off: leave the parent at 45° straight away, then run along the new lane.
        const run = Math.abs(dy);
        d = `M${parent.x} ${parent.y}L${parent.x + run} ${child.y}H${child.x}`;
        length = run * Math.SQRT2 + (child.x - parent.x - run);
      } else {
        // Merging back: run along the branch's lane, then join the child at 45°.
        const run = Math.abs(dy);
        d = `M${parent.x} ${parent.y}H${child.x - run}L${child.x} ${child.y}`;
        length = child.x - run - parent.x + run * Math.SQRT2;
      }
      // An edge takes the colour of the branch it belongs to: the lower-priority (higher) lane.
      edges.push({ d, lane: Math.max(parent.lane, child.lane), length: Math.round(length), from: parentId, to: c.id });
    }
  }

  return {
    width: xOf(commits.length - 1) + pad,
    height: yOf(laneCount - 1) + pad,
    nodes,
    edges,
    lanes: Array.from({ length: laneCount }, (_, lane) => ({ lane, y: yOf(lane) })),
  };
}
