// Lightweight Markdown + basic syntax highlighter for Notes & AI Mentor responses
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCode(code) {
  const escCode = esc(code);
  // Single-pass tokenizer so inserted <span class="..."> attributes are never re-matched
  const tokenRe = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|&quot;.*?&quot;|@[A-Za-z_]\w*|\b(?:public|private|protected|class|interface|extends|implements|return|new|void|int|long|boolean|if|else|while|for|try|catch|finally|final|static|import|package|async|await|const|let|function|SELECT|FROM|WHERE|JOIN|CREATE|TABLE|INDEX)\b|\b\d+(?:\.\d+)?\b)/g;

  return escCode.replace(tokenRe, (tok) => {
    if (tok.startsWith('//')) return `<span class="tok-com">${tok}</span>`;
    if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('&quot;')) return `<span class="tok-str">${tok}</span>`;
    if (tok.startsWith('@')) return `<span class="tok-type">${tok}</span>`;
    if (/^\d/.test(tok)) return `<span class="tok-num">${tok}</span>`;
    return `<span class="tok-kw">${tok}</span>`;
  });
}

export function renderMarkdown(md) {
  if (!md) return '';
  const blocks = [];
  // Extract fenced code blocks first
  let text = String(md).replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = blocks.length;
    blocks.push(`<pre><code>${highlightCode(code.trimEnd())}</code></pre>`);
    return `@@BLOCK_${idx}@@`;
  });

  const inline = (s) =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = text.split('\n');
  const html = [];
  let inList = null;

  const closeList = () => {
    if (inList) {
      html.push(`</${inList}>`);
      inList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    if (/^@@BLOCK_\d+@@$/.test(line)) {
      closeList();
      const idx = parseInt(line.match(/\d+/)[0], 10);
      html.push(blocks[idx]);
      continue;
    }
    if (!line) {
      closeList();
      continue;
    }
    if (line.startsWith('### ')) {
      closeList();
      html.push(`<h3>${inline(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      html.push(`<h2>${inline(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeList();
      html.push(`<h1>${inline(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      closeList();
      html.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (inList !== 'ul') { closeList(); html.push('<ul>'); inList = 'ul'; }
      html.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (inList !== 'ol') { closeList(); html.push('<ol>'); inList = 'ol'; }
      html.push(`<li>${inline(line.replace(/^\d+\.\s+/, ''))}</li>`);
    } else if (line.startsWith('|') && line.endsWith('|')) {
      closeList();
      const rows = [line];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
        i++;
        rows.push(lines[i].trim());
      }
      const parsed = rows
        .filter((r) => !/^\|[\s:-]+\|$/.test(r))
        .map((r) => r.slice(1, -1).split('|').map((c) => c.trim()));
      if (parsed.length > 0) {
        const thead = `<thead><tr>${parsed[0].map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${parsed.slice(1).map((row) => `<tr>${row.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        html.push(`<div class="table-wrap"><table class="table">${thead}${tbody}</table></div>`);
      }
    } else {
      closeList();
      html.push(`<p>${inline(line)}</p>`);
    }
  }
  closeList();
  return html.join('\n');
}
