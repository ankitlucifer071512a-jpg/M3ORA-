/* Build clean, static article URLs from the approved entries in ../blog-data.js. */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
global.window = {};
require(path.join(root, 'blog-data.js'));
const template = fs.readFileSync(path.join(root, 'article.html'), 'utf8');

const escapeHtml = (value) => String(value ?? '').replace(/[&<>\"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
}[character]));

const renderArticleBody = (article) => {
  let html = `<p class="article-lead">${escapeHtml(article.intro || article.description)}</p>`;
  article.body.forEach((part, index) => {
    if (part.heading) {
      const tag = part.level === 3 ? 'h3' : 'h2';
      html += `<${tag}>${escapeHtml(part.heading)}</${tag}>`;
    }
    if (part.text) html += `<p>${escapeHtml(part.text)}</p>`;
    if (Array.isArray(part.list)) {
      const tag = part.ordered ? 'ol' : 'ul';
      html += `<${tag} class="article-list">${part.list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`;
    }
    if (index === 1 && article.supportingImageAlt) {
      html += `<figure class="article-image-slot"><!-- ARTICLE IMAGE 1: ADD IMAGE HERE -->`;
      if (article.supportingImage) html += `<img src="../../${escapeHtml(article.supportingImage)}" alt="${escapeHtml(article.supportingImageAlt)}" loading="lazy">`;
      else html += `<div class="article-image-slot__prompt"><strong>Image area</strong><span>Add your approved blog artwork here</span></div>`;
      html += `<figcaption>${escapeHtml(article.supportingImageCaption || '')}</figcaption></figure>`;
    }
  });
  html += '<h2>Frequently Asked Questions</h2>';
  html += article.faqs.map((faq) => `<details class="article-faq"><summary>${escapeHtml(faq.q)}</summary><p>${escapeHtml(faq.a)}</p></details>`).join('');
  html += `<div class="article-tags"><strong>Topics</strong>${article.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>`;
  return html;
};

for (const article of window.M3ORA_ARTICLES) {
  let html = template.replace(/(href|src)="(?!https?:|mailto:|tel:|#)([^"]+)"/g, (_, attribute, url) => `${attribute}="../../${url}"`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(article.seoTitle)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(article.metaDescription)}">`);
  html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(article.seoTitle)}">`);
  html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(article.metaDescription)}">`);
  html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="../../blog/${article.slug}/">`);
  html = html.replace('<h1 id="articleTitle">Article</h1>', `<h1 id="articleTitle">${escapeHtml(article.title)}</h1>`);
  html = html.replace('<p class="page-hero__eyebrow" id="articleCategory">M3ORA / Insight</p>', `<p class="page-hero__eyebrow" id="articleCategory">${escapeHtml(article.category)}</p>`);
  html = html.replace('<p id="articleMeta"></p>', `<p id="articleMeta">${escapeHtml(article.author)} · ${escapeHtml(article.publishedAt)} · ${article.readMinutes} min read</p>`);
  const thumbnail = article.coverImage
    ? `<!-- BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug}) --><div class="article-thumbnail" id="articleVisual"><img src="../../${escapeHtml(article.coverImage)}" alt="${escapeHtml(article.coverAlt || '')}"></div>`
    : `<!-- BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug}) --><div class="article-thumbnail-slot" id="articleVisual"><span>Add article thumbnail image</span></div>`;
  html = html.replace(/<div class="about-visual" id="articleVisual">[\s\S]*?<\/div>/, thumbnail);
  html = html.replace(/<article class="article-body" id="articleBody">[\s\S]*?<\/article>/, `<article class="article-body" id="articleBody">${renderArticleBody(article)}</article>`);
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'Article', headline: article.title,
    description: article.metaDescription, datePublished: new Date(article.publishedAt).toISOString().slice(0, 10),
    author: { '@type': 'Organization', name: article.author },
    publisher: { '@type': 'Organization', name: 'M3ORA Creative Studio' },
    keywords: article.tags.join(', ')
  };
  html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(structuredData)}</script></head>`);
  const output = path.join(root, 'blog', article.slug, 'index.html');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html, 'utf8');
}

console.log(`Generated ${window.M3ORA_ARTICLES.length} clean blog article pages.`);
