import kgEdgesData from '@/mock/kg-graph-edges.json';
import type { KgMastery, MistakeItem } from '@/types';

export interface KgGraphNode {
  id: string;
  name: string;
  mastery: number;
  mistakeCount: number;
  x: number;
  y: number;
}

export interface KgGraphEdge {
  from: string;
  to: string;
  label: string;
}

const LAYOUT: Record<string, { x: number; y: number }> = {
  'math-basic-arithmetic': { x: 50, y: 18 },
  'math-calculus-extreme': { x: 50, y: 42 },
  'math-vector-angle': { x: 22, y: 72 },
  'math-geometry-proof': { x: 78, y: 72 },
};

function defaultLayout(index: number, total: number): { x: number; y: number } {
  const angle = (index / Math.max(total, 1)) * Math.PI * 1.2 + Math.PI * 0.4;
  const r = 32;
  return {
    x: 50 + r * Math.cos(angle),
    y: 48 + r * Math.sin(angle) * 0.85,
  };
}

export function buildKnowledgeGraph(
  kgMasteries: KgMastery[],
  mistakes: MistakeItem[]
): { nodes: KgGraphNode[]; edges: KgGraphEdge[] } {
  const nodeMap = new Map<string, { name: string; mastery: number; count: number }>();

  kgMasteries.forEach((k) => {
    nodeMap.set(k.kg_node_id, {
      name: k.kg_node_name,
      mastery: k.mastery_level,
      count: 0,
    });
  });

  mistakes.forEach((m) => {
    const existing = nodeMap.get(m.kg_node_id);
    if (existing) {
      existing.count += 1;
      existing.mastery = Math.max(existing.mastery, m.mastery_level);
    } else {
      nodeMap.set(m.kg_node_id, {
        name: m.kg_node_name,
        mastery: m.mastery_level,
        count: 1,
      });
    }
  });

  const entries = Array.from(nodeMap.entries());
  const nodes: KgGraphNode[] = entries.map(([id, data], i) => {
    const pos = LAYOUT[id] ?? defaultLayout(i, entries.length);
    return {
      id,
      name: data.name,
      mastery: data.mastery,
      mistakeCount: data.count,
      x: pos.x,
      y: pos.y,
    };
  });

  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = (kgEdgesData as KgGraphEdge[]).filter(
    (e) => nodeIds.has(e.from) && nodeIds.has(e.to)
  );

  return { nodes, edges };
}

export function masteryColor(level: number): string {
  if (level >= 0.7) return '#34d399';
  if (level >= 0.5) return '#fbbf24';
  return '#f87171';
}
