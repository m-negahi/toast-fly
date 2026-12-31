// Turns README.fa.md into the Persian pages of the site. It knows only the Markdown that the file uses.
// Each heading with a name is a page: its name, its address, and the English page when that has another address.
const groups = [
  ['شروع', [['install', 'installation'], ['react', 'react'], ['vue', 'vue'], ['core', 'core']]],
  ['استفاده', [
    ['rtl', 'rtl', 'customization'],
    ['placement', 'placement', 'playground'],
    ['queue', 'queue', 'api'],
    ['action', 'examples/action'],
    ['content', 'content', 'examples/custom-content'],
    ['confirm', 'examples/confirm'],
    ['style', 'customization'],
  ]],
  ['مرجع', [['api', 'api'], ['migration', 'migration']]],
]
const routes = groups.flatMap(([, list]) => list)
const url = 'https://spirket.github.io/toast-fly/'
// The addresses that are the same in both languages.
export const shared = routes.filter(([, , english]) => !english).map(([, path]) => path)

const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const inline = (text) =>
  text
    .split(/(`[^`]+`)/)
    .map((part, i) =>
      i % 2
        ? '<code dir="ltr">' + escape(part.slice(1, -1)) + "</code>"
        : escape(part)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"),
    )
    .join("")
    // Bold text may have code inside it.
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

const convert = (block, heading) => {
  if (block.startsWith("```"))
    return '<pre dir="ltr" tabindex="0"><code>' + escape(block.split("\n").slice(1, -1).join("\n")) + "</code></pre>";
  if (heading) return "<h2>" + inline(heading) + "</h2>";
  if (block.startsWith("| ")) {
    const [head, , ...rows] = block.split("\n").map((row) => row.split("|").slice(1, -1).map((cell) => inline(cell.trim())));
    return (
      "<table><thead><tr>" + head.map((cell) => "<th>" + cell + "</th>").join("") + "</tr></thead><tbody>" +
      rows.map((row) => "<tr>" + row.map((cell) => "<td>" + cell + "</td>").join("") + "</tr>").join("") +
      "</tbody></table>"
    );
  }
  if (block.startsWith("- "))
    return "<ul>" + block.split("\n").map((item) => "<li>" + inline(item.slice(2)) + "</li>").join("") + "</ul>";
  return "<p>" + inline(block) + "</p>";
};
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// A description ends with a whole sentence where one fits.
const describe = (html) => {
  const all = plain(html.match(/<(?:p|li)>([\s\S]*?)<\/(?:p|li)>/)?.[1] ?? "");
  if (all.length <= 160) return all;
  const end = all.slice(0, 160).search(/[.؟](?!.*[.؟] )\s/);
  return end > 40 ? all.slice(0, end + 1) : all.slice(0, all.lastIndexOf(" ", 157)) + "…";
};

const read = (markdown) => {
  const pages = new Map();
  let page;
  let name = "";
  const blocks = markdown
    .replace(/^<\/?div.*>$/gm, "")
    .split(/(^```[\s\S]*?^```$)/m)
    .flatMap((part, i) => (i % 2 ? [part] : part.split(/\n{2,}/)))
    .map((part) => part.trim())
    .filter(Boolean);
  for (const block of blocks) {
    const anchor = block.match(/^<a name="([a-z]+)"><\/a>$/);
    const heading = block.match(/^##+ (.+)$/);
    if (anchor) name = anchor[1];
    else if (heading && name) {
      page = { title: inline(heading[1]), html: "" };
      pages.set(name, page);
      name = "";
    } else if (page) page.html += convert(block, heading?.[1]) + "\n";
  }
  // This part is for people who change the package.
  pages.delete("development");
  return pages;
};

// Every Persian page, by its path.
export function guide(markdown, css) {
  const pages = read(markdown);
  const names = routes.map(([name]) => name);
  const wrong = [...names.filter((name) => !pages.has(name)), ...[...pages.keys()].filter((name) => !names.includes(name))];
  if (wrong.length) throw new Error("README.fa.md and the list of the pages differ: " + wrong);
  return new Map(
    routes.map(([name, path, english], i) => {
      const { title, html } = pages.get(name);
      const fa = "../".repeat(path.split("/").length);
      const up = fa + "../";
      const link = (to) => fa + routes.find(([name]) => name === to)[1] + "/";
      const body = html.replace(/href="#(\w+)"/g, (_, to) => `href="${link(to)}"`);
      const nav = groups
        .map(([label, list]) => `<b>${label}</b>` + list
          .map(([to]) => `<a href="${link(to)}"${to === name ? ' aria-current="page"' : ""}>${pages.get(to).title}</a>`)
          .join(""))
        .join("");
      const next = routes[i + 1]?.[0];
      const heading = `${plain(title)} | Toast Fly برای React و Vue`;
      const description = describe(html);
      return [
        path,
        `<!doctype html>
<html lang="fa" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}fa/${path}/">${english ? "" : `
<link rel="alternate" hreflang="en" href="${url}${path}/"><link rel="alternate" hreflang="fa" href="${url}fa/${path}/"><link rel="alternate" hreflang="x-default" href="${url}${path}/">`}
<meta property="og:title" content="${heading}"><meta property="og:description" content="${description}">
<meta property="og:image" content="https://spirket.github.io/package-media/toast-fly.png">
<meta name="theme-color" content="#fffcf6">
<script src="https://spirket.github.io/assets/packages-menu.js" defer></script>
<link rel="icon" href="${up}plane.svg">
<link rel="stylesheet" href="${up}${css}"></head>
<body><header><div class="names"><a class="spirket" href="https://spirket.github.io/fa/">اسپرکت</a><a class="brand" href="${up}"><img src="${up}plane.svg" width="36" alt="">Toast Fly</a></div>
<nav><a href="${up}#play">آزمایشگاه</a><a href="${link("install")}">مستندات</a><a href="https://www.npmjs.com/package/@spirket/toast-fly">npm</a><a href="https://github.com/spirket/toast-fly">GitHub</a><spirket-packages lang="fa" current="toast-fly"><a href="https://spirket.github.io/fa/packages/">پکیج‌ها</a></spirket-packages><a href="${up}${english ?? path}/" lang="en" hreflang="en">English</a></nav></header>
<main class="manual"><div class="docs"><aside><nav aria-label="مستندات">${nav}</nav></aside><div class="guide">
<h1>${title}</h1>
${body}
<a class="next" href="${next ? link(next) : up + "#play"}">${next ? pages.get(next).title : "آزمایشگاه"} ←</a>
</div></div></main></body></html>
`,
      ];
    }),
  );
}

// The guide was one page. Its address, and the links to its sections, open the new pages.
export const moved = `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>مستندات Toast Fly</title>
<link rel="canonical" href="${url}fa/installation/">
<script>
const pages = ${JSON.stringify(Object.fromEntries(routes.map(([name, path]) => [name, path])))}
location.replace((pages[location.hash.slice(1)] ?? 'installation') + '/')
</script>
<noscript><meta http-equiv="refresh" content="0; url=installation/"></noscript></head>
<body><a href="installation/">مستندات فارسی Toast Fly</a></body></html>
`;
