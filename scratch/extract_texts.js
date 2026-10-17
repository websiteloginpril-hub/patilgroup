const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '../app');
const outputFile = path.join(__dirname, '../lib/website-data.json');

const data = {};

function scanDir(dir, route = '') {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDir(fullPath, route + '/' + file);
    } else if (file === 'page.tsx' || file === 'page.ts') {
      const content = fs.readFileSync(fullPath, 'utf8');
      const textMatches = [];

      // Extract titles and headers (e.g. h1, h2, h3, title, subtitle, etc.)
      const headerRegex = /<(h[1-6]|title)[^>]*>([\s\S]*?)<\/\1>/gi;
      let match;
      while ((match = headerRegex.exec(content)) !== null) {
        if (match[2]) {
          textMatches.push({ type: 'header', text: cleanText(match[2]) });
        }
      }

      // Extract paragraphs
      const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
      while ((match = pRegex.exec(content)) !== null) {
        if (match[1]) {
          textMatches.push({ type: 'paragraph', text: cleanText(match[1]) });
        }
      }

      // Look for string literals: title, description, name, post, role, designation, position, etc.
      const literalRegex = /(title|description|name|label|content|city|post|role|designation|position):\s*['"`]([^'"`\n]+)['"`]/gi;
      while ((match = literalRegex.exec(content)) !== null) {
        if (match[2]) {
          textMatches.push({ type: 'metadata', key: match[1].toLowerCase(), text: cleanText(match[2]) });
        }
      }

      // Get plain strings in tags
      const textInTags = /className="[^"]*">\s*([^<{]+)\s*</gi;
      while ((match = textInTags.exec(content)) !== null) {
        if (match[1]) {
          const txt = cleanText(match[1]);
          if (txt.length > 10 && !txt.includes('{') && !txt.includes('}')) {
            textMatches.push({ type: 'tagText', text: txt });
          }
        }
      }

      const cleanRoute = route === '' ? '/' : route;
      data[cleanRoute] = textMatches.filter(item => item.text && item.text.length > 3);
    }
  }
}

function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/<\/?[^>]+(>|$)/g, "") // remove nested HTML tags
    .replace(/\{[^}]+\}/g, "")       // remove react curly braces
    .replace(/\s+/g, " ")            // normalize spaces
    .trim();
}

try {
  scanDir(appDir);
  fs.writeFileSync(outputFile, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Successfully extracted data from app directory to ${outputFile}`);
} catch (e) {
  console.error("Error during extraction:", e);
}
