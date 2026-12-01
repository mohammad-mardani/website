'use strict';
/**
 * Small, dependency-free Markdown → HTML renderer.
 * Deliberately escaping-first: raw HTML in posts is never trusted, so a
 * pasted snippet cannot break (or script) the page. Supports exactly the
 * subset this blog needs: headings, paragraphs, lists, tables, code, quotes,
 * links, images, rules, emphasis.
 */

const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 70) || 'section';
}

function inline(text) {
  let s = esc(text);
  // inline code first (protect its content)
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(`<code>${c}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  // images then links
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, src, title) => {
    const t = title ? ` title="${title}"` : '';
    return `<img src="${src}" alt="${alt}"${t} loading="lazy" decoding="async">`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, label, href, title) => {
    const external = /^https?:\/\//.test(href);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    const t = title ? ` title="${title}"` : '';
    return `<a href="${href}"${t}${attrs}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(])_([^_\n]+)_/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  // restore code
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)]);
  return s;
}

/**
 * @returns {{html:string, toc:Array<{id:string,text:string,level:number}>}}
 */
function render(markdown) {
  const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const toc = [];
  const usedIds = new Set();
  let i = 0;

  const uniqueId = (base) => {
    let id = base;
    let n = 2;
    while (usedIds.has(id)) id = `${base}-${n++}`;
    usedIds.add(id);
    return id;
  };

  const closeList = (stack) => {
    while (stack.length) out.push(`</${stack.pop().tag}>`);
  };
  const listStack = [];

  while (i < lines.length) {
    const line = lines[i];

    // fenced code
    if (/^```/.test(line)) {
      const lang = line.replace(/^```/, '').trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; // closing fence
      closeList(listStack);
      out.push(
        `<pre class="code-block"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`
      );
      continue;
    }

    // heading
    const h = /^(#{1,4})\s+(.+?)\s*#*$/.exec(line);
    if (h) {
      const level = h[1].length;
      const text = h[2];
      const id = uniqueId(slugify(text.replace(/[*_`]/g, '')));
      if (level >= 2 && level <= 3 && toc.length < 14) {
        toc.push({ id, text: text.replace(/[*_`]/g, ''), level });
      }
      closeList(listStack);
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
      closeList(listStack);
      out.push('<hr>');
      i++;
      continue;
    }

    // blockquote
    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      closeList(listStack);
      out.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`);
      continue;
    }

    // table
    if (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1] || '')) {
      closeList(listStack);
      const parseRow = (l) =>
        l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = parseRow(lines[i]);
      i += 2;
      const body = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) body.push(parseRow(lines[i++]));
      out.push('<div class="table-wrap"><table><thead><tr>' +
        head.map((c) => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        body.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }

    // list item (ordered or unordered), supports nesting one level
    const li = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) {
      const indent = li[1].length;
      const ordered = /\d/.test(li[2]);
      const tag = ordered ? 'ol' : 'ul';
      while (listStack.length && listStack[listStack.length - 1].indent > indent) {
        out.push(`</${listStack.pop().tag}>`);
      }
      let top = listStack[listStack.length - 1];
      // switch between ordered and unordered at the same indent level
      if (top && top.indent === indent && top.tag !== tag) {
        out.push(`</${listStack.pop().tag}>`);
        top = listStack[listStack.length - 1];
      }
      if (!top || top.indent < indent) {
        listStack.push({ indent, tag });
        out.push(`<${tag}>`);
      }
      let content = li[3];
      i++;
      // soft continuation lines
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^(\s*)([-*+]|\d+[.)])\s+/.test(lines[i])) {
        content += ' ' + lines[i].trim();
        i++;
      }
      out.push(`<li>${inline(content)}</li>`);
      continue;
    }

    // blank
    if (!line.trim()) {
      closeList(listStack);
      i++;
      continue;
    }

    // paragraph (gather until blank / block start)
    const buf = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|```|\s*>|\s*\||(\s*)([-*+]|\d+[.)])\s+)/.test(lines[i])
    ) {
      buf.push(lines[i++]);
    }
    closeList(listStack);
    if (buf.length) out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  closeList(listStack);

  return { html: out.join('\n'), toc };
}

/** 200 wpm for Latin scripts, 160 for Persian — close enough to real reading speed. */
function readingTime(markdown, lang = 'en') {
  const text = String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_>`|!\[\]()-]/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / (lang === 'fa' ? 160 : 200)));
}

function plainText(markdown, limit = 300) {
  const t = String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return limit && t.length > limit ? t.slice(0, limit).replace(/\s+\S*$/, '') + '…' : t;
}

module.exports = { render, inline, esc, slugify, readingTime, plainText };
