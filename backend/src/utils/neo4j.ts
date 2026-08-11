import neo4j from 'neo4j-driver';

type Neo4jNodeLike = {
  properties: Record<string, unknown>;
  identity?: { toString(): string };
  labels?: string[];
};

type Neo4jLike = bigint | number | string | boolean | null | undefined | Record<string, unknown> | Array<unknown> | Neo4jNodeLike;

export const toNumber = (value: unknown): number => {
  if (typeof value === 'number') {
    return value;
  }

  if (neo4j.isInt(value)) {
    return value.toNumber();
  }

  if (typeof value === 'bigint') {
    return Number(value);
  }

  if (typeof value === 'string' && value.trim().length > 0 && !Number.isNaN(Number(value))) {
    return Number(value);
  }

  return 0;
};

export const normalizeNeo4jValue = (value: Neo4jLike): unknown => {
  if (value == null) {
    return value;
  }

  if (neo4j.isInt(value)) {
    return value.toNumber();
  }

  if (Array.isArray(value)) {
    return value.map((entry) => normalizeNeo4jValue(entry as Neo4jLike));
  }

  if (typeof value === 'object') {
    if (typeof (value as { properties?: unknown }).properties === 'object') {
      const node = value as Neo4jNodeLike;
      return {
        ...node.properties,
        id: node.properties.id ?? node.identity?.toString() ?? '',
        labels: node.labels ?? []
      };
    }

    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, normalizeNeo4jValue(entry as Neo4jLike)])
    );
  }

  return value;
};

export const toPlainRecord = (value: unknown): unknown => normalizeNeo4jValue(value as Neo4jLike);
