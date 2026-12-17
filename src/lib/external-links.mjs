// Keep links to this site in the same tab, including absolute URLs.
const OWN_HOSTS = new Set(['rahilarora.com', 'www.rahilarora.com']);

export function isExternal(href) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return false; // relative, #anchor, mailto:, tel:
  try { return !OWN_HOSTS.has(new URL(href).hostname); } catch { return false; }
}

export default function externalLinks() {
  return {
    name: 'external-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        if (!isExternal(node.properties?.href)) return;
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', 'noopener noreferrer');
      },
    },
  };
}
