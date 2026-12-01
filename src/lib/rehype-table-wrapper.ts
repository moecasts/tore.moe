interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function isTableWrapper(node: HastNode): boolean {
  if (node.type !== 'element' || node.tagName !== 'div') {
    return false;
  }
  const className = node.properties?.className;
  if (Array.isArray(className)) {
    return className.includes('table-wrapper');
  }
  if (typeof className === 'string') {
    return className.split(/\s+/).includes('table-wrapper');
  }
  return false;
}

function wrapTables(node: HastNode): void {
  if (!Array.isArray(node.children) || isTableWrapper(node)) {
    return;
  }

  node.children = node.children.map((child) => {
    if (child.type === 'element' && child.tagName === 'table') {
      wrapTables(child);
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrapper'] },
        children: [child],
      };
    }
    wrapTables(child);
    return child;
  });
}

/**
 * Rehype plugin that wraps Markdown tables in a horizontally scrollable container.
 */
export function rehypeTableWrapper() {
  return (tree: HastNode) => {
    wrapTables(tree);
  };
}
