/** What a phone needs to put the app on its home screen, when index.html does not have it yet. Owner: APP. */
const LINKS: [tag: 'link' | 'meta', attr: Record<string, string>][] = [
  ['link', { rel: 'manifest', href: './manifest.webmanifest' }], ['link', { rel: 'icon', href: './icons/icon-192.png', type: 'image/png' }], ['link', { rel: 'apple-touch-icon', href: './icons/apple-180.png' }],
  ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }], ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }], ['meta', { name: 'apple-mobile-web-app-title', content: 'قطر الأرقام' }], ['meta', { name: 'format-detection', content: 'telephone=no' }], ['meta', { name: 'referrer', content: 'strict-origin-when-cross-origin' }],
];
export function addHead(): void {
  for (const [tag, attr] of LINKS) {
    const key = tag === 'link' ? 'rel' : 'name'; if (document.head.querySelector(`${tag}[${key}="${attr[key]}"]`)) continue;
    const e = document.createElement(tag); Object.entries(attr).forEach(([k, v]) => e.setAttribute(k, v)); document.head.append(e);
  }
}
