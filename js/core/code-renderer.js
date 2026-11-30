const keywordsByLanguage = {
  javascript: ["function", "const", "let", "new", "while", "if", "else", "continue", "for", "of", "return"],
  python: ["def", "while", "if", "elif", "else", "in", "not", "continue", "for", "return"],
  cpp: ["using", "namespace", "vector", "unordered_set", "queue", "char", "int", "const", "while", "if", "else", "continue", "for", "auto", "return"]
};

function escapeHTML(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export class CodeRenderer {
  constructor(container, fileName) {
    this.container = container;
    this.fileName = fileName;
  }

  render(source, language, phase) {
    const activeLines = source.map[phase] || [];
    this.fileName.textContent = source.file;
    this.container.innerHTML = source.lines.map((line, index) => {
      const number = index + 1;
      const active = activeLines.includes(number) ? " active" : "";
      return `<span class="code-line${active}"><span class="line-number">${number}</span><span class="line-code">${this.highlight(line, language) || " "}</span></span>`;
    }).join("");
  }

  highlight(line, language) {
    const keywords = keywordsByLanguage[language] || [];
    const commentPattern = language === "python" ? /#.*$/ : /\/\/.*$/;
    const keywordPattern = keywords.length ? `|\\b(?:${keywords.join("|")})\\b` : "";
    const pattern = new RegExp(`(${commentPattern.source}${keywordPattern}|\\b\\d+\\b)`, "g");
    let output = "";
    let lastIndex = 0;

    for (const match of line.matchAll(pattern)) {
      output += escapeHTML(line.slice(lastIndex, match.index));
      const value = match[0];
      const className = value.startsWith("#") || value.startsWith("//")
        ? "token-comment"
        : /^\d/.test(value) ? "token-number" : "token-keyword";
      output += `<span class="${className}">${escapeHTML(value)}</span>`;
      lastIndex = match.index + value.length;
    }
    return output + escapeHTML(line.slice(lastIndex));
  }
}
