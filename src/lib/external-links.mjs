// Rehype plugin (no dependencies): links to other sites open in a new tab.
const OWN_HOSTS = new Set(['rahilarora.com', 'www.rahilarora.com']);

export function isExternal(href) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return false; // relative, #anchor, mailto:, tel:
  try { return !OWN_HOSTS.has(new URL(href).hostname); } catch { return false; }
}

export default function externalLinks() {
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'a' && isExternal(node.properties?.href)) {
      node.properties.target = '_blank';
      node.properties.rel = ['noopener', 'noreferrer'];
    }
    node.children?.forEach(walk);
  };
  return (tree) => walk(tree);
}
