/* Tiny Markdown renderer for lesson text. Content is written by the course,
   so it only supports what the lessons use:
   - paragraphs (blank line between)
   - ```js fenced code blocks```
   - "- " bullet lists, "1. " numbered lists
   - "> " callouts, "!bridge " / "!note " boxes
   - inline: `code`, **bold**, *italic*, [text](url), [[glossary term]] or [[term|label]]
*/
window.JSC = window.JSC || {};

(function () {
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slug(s) {
    return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function inline(text) {
    // Pull out code spans first so nothing inside them gets formatted.
    const codes = [];
    let s = text.replace(/`([^`]+)`/g, function (_, c) {
      codes.push("<code>" + escapeHtml(c) + "</code>");
      return "\u0000" + (codes.length - 1) + "\u0000";
    });
    s = escapeHtml(s);
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, term, label) {
      return '<a class="gloss" href="#/glossary/' + slug(term) + '">' + (label || term) + "</a>";
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      // Any other scheme (javascript:, data:, ...) is shown as plain text, never as a link.
      if (/^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:/i.test(url)) return label;
      const external = /^https?:/i.test(url);
      return '<a href="' + url + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return codes[Number(i)]; });
    return s;
  }

  function codeBlock(code) {
    return '<pre class="code-sample"><code>' + escapeHtml(code) + "</code></pre>";
  }

  function render(src) {
    if (!src) return "";
    const lines = String(src).replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) {
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++; // closing fence
        out.push(codeBlock(buf.join("\n")));
        continue;
      }
      if (/^\s*$/.test(line)) { i++; continue; }
      if (/^- /.test(line)) {
        const items = [];
        while (i < lines.length && /^- /.test(lines[i])) { items.push("<li>" + inline(lines[i].slice(2)) + "</li>"); i++; }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }
      if (/^\d+\. /.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push("<li>" + inline(lines[i].replace(/^\d+\. /, "")) + "</li>"); i++; }
        out.push("<ol>" + items.join("") + "</ol>");
        continue;
      }
      if (/^> /.test(line)) {
        const buf = [];
        while (i < lines.length && /^> /.test(lines[i])) { buf.push(lines[i].slice(2)); i++; }
        out.push("<blockquote>" + render(buf.join("\n")) + "</blockquote>");
        continue;
      }
      const box = line.match(/^!(bridge|note) (.*)$/);
      if (box) {
        out.push('<div class="callout ' + box[1] + '">' + render(box[2].replace(/\\n/g, "\n")) + "</div>");
        i++;
        continue;
      }
      const h = line.match(/^(#{2,4}) (.*)$/);
      if (h) {
        const level = h[1].length + 1; // "##" -> h3 inside lessons
        out.push("<h" + level + ">" + inline(h[2]) + "</h" + level + ">");
        i++;
        continue;
      }
      const buf = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(```|- |> |!bridge |!note |#{2,4} |\d+\. )/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      out.push("<p>" + inline(buf.join(" ")) + "</p>");
    }
    return out.join("\n");
  }

  JSC.md = { render: render, inline: inline, escapeHtml: escapeHtml, slug: slug };
})();
