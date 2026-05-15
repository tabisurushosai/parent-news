export function parseRSS(xmlText) {
  const items = [];
  // Basic RSS 2.0 / 1.0 item extraction
  // Handles <item> for RSS and <entry> for Atom (though mostly RSS/RDF here)
  const itemRegex = /<(item|entry)[\s\S]*?>([\s\S]*?)<\/\1>/g;
  let match;
  while ((match = itemRegex.exec(xmlText)) !== null) {
    const itemContent = match[1] === 'entry' ? match[2] : match[2]; // match[2] is the content
    const title = extractTag(match[2], 'title');
    const link = extractLink(match[2]);
    const pubDate = extractTag(match[2], 'pubDate') || extractTag(match[2], 'dc:date') || extractTag(match[2], 'updated') || extractTag(match[2], 'published');
    const description = extractTag(match[2], 'description') || extractTag(match[2], 'summary') || extractTag(match[2], 'content');
    
    items.push({
      title: cleanText(title),
      link: cleanText(link),
      pubDate: cleanText(pubDate),
      description: cleanText(description),
      fetchedAt: new Date().toISOString()
    });
  }
  return items;
}

export function parseMEXTSubsidies(htmlText) {
  const items = [];
  // Target the "公募情報" (Open calls) sections.
  // We look for .dateList containers and extract dl/dt/dd content.
  const dlRegex = /<dl>[\s\S]*?<dt>([\s\S]*?)<\/dt>[\s\S]*?<dd><a href="([\s\S]*?)">([\s\S]*?)<\/a><\/dd>[\s\S]*?<\/dl>/g;
  let match;
  const baseUrl = "https://www.mext.go.jp";

  while ((match = dlRegex.exec(htmlText)) !== null) {
    const pubDate = match[1];
    let link = match[2];
    const title = match[3];

    if (link.startsWith('/')) {
      link = baseUrl + link;
    }

    // Skip items that are "公募結果" (Results) if they contain "採択課題の決定" or similar
    // but the task is to parse the list, so we might want to include them or filter them.
    // The SPEC says "補助金・助成金情報を抽出", usually means open calls.
    // Let's include everything for now, filtering can be done later if needed.

    items.push({
      title: cleanText(title),
      link: link,
      pubDate: cleanText(pubDate),
      description: "文部科学省 公募情報",
      category: "助成金",
      fetchedAt: new Date().toISOString()
    });
  }
  return items;
}

function extractTag(text, tag) {
  // Support namespaced tags like dc:date
  const escapedTag = tag.replace(':', '\\:');
  const regex = new RegExp(`<${escapedTag}[^>]*?>([\\s\\S]*?)<\\/${escapedTag}>`, 'i');
  const match = text.match(regex);
  return match ? match[1] : '';
}

function extractLink(text) {
  // <link>...URL...</link> or <link href="URL" />
  const simpleLinkMatch = text.match(/<link[^>]*?>([\s\S]*?)<\/link>/i);
  if (simpleLinkMatch && simpleLinkMatch[1].trim()) {
    return simpleLinkMatch[1].trim();
  }
  const hrefMatch = text.match(/<link[^>]*?href=["']([^"']+)["']/i);
  return hrefMatch ? hrefMatch[1] : '';
}

function cleanText(text) {
  if (!text) return '';
  // Remove CDATA
  let cleaned = text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  // Simple HTML tag removal (for description)
  cleaned = cleaned.replace(/<[^>]*>/g, '');
  // Unescape common entities
  cleaned = cleaned.replace(/&amp;/g, '&')
                   .replace(/&lt;/g, '<')
                   .replace(/&gt;/g, '>')
                   .replace(/&quot;/g, '"')
                   .replace(/&#39;/g, "'");
  return cleaned.trim();
}
