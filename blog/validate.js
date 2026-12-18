/* Small dependency-free checks for the M3ORA blog content and generated pages. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
global.window = {};
require(path.join(root, 'blog-data.js'));
const articles = window.M3ORA_ARTICLES;
const categories = ['Graphic Design', 'Branding', '2D Animation', '3D Animation', 'Motion Graphics', 'Video Editing', 'UI/UX', 'Creative Technology', 'Industry Insights'];
const wordCounts = [];

assert.ok(articles.length >= 27, 'Expected at least 27 articles.');
assert.equal(new Set(articles.map((article) => article.slug)).size, articles.length, 'Article slugs must be unique.');
for (const category of categories) assert.ok(articles.filter((article) => article.category === category).length >= 3, `Expected at least three articles in ${category}.`);

for (const article of articles) {
  assert.ok(article.title && article.description && article.seoTitle && article.metaDescription, `${article.slug}: SEO and listing copy is required.`);
  assert.ok(article.author && article.publishedAt && article.readMinutes > 0, `${article.slug}: byline and reading time are required.`);
  assert.ok(article.tags.length >= 2 && article.body.length >= 5, `${article.slug}: add tags and substantial structured content.`);
  assert.ok(article.faqs.length >= 3 && article.faqs.length <= 5, `${article.slug}: provide three to five FAQs.`);
  assert.ok(article.supportingImageAlt && article.supportingImageCaption, `${article.slug}: supporting image guidance is required.`);
  const articleCopy = [article.title, article.description, article.intro, ...article.body.flatMap((part) => [part.heading, part.text, ...(part.list || [])]), ...article.faqs.flatMap((faq) => [faq.q, faq.a])].filter(Boolean).join(' ');
  const words = articleCopy.trim().split(/\s+/).length;
  wordCounts.push(words);
  assert.ok(words >= 300, `${article.slug}: article copy is too short to be useful.`);
  assert.equal(article.related.length, 2, `${article.slug}: two related links are expected.`);
  const page = path.join(root, 'blog', article.slug, 'index.html');
  assert.ok(fs.existsSync(page), `${article.slug}: generated clean URL page is missing.`);
  const html = fs.readFileSync(page, 'utf8');
  assert.ok(html.includes(`BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug})`), `${article.slug}: thumbnail comment is missing.`);
  assert.ok(html.includes('ARTICLE IMAGE 1: ADD IMAGE HERE'), `${article.slug}: supporting image comment is missing.`);
  assert.ok(html.includes('application/ld+json') && html.includes('rel="canonical"'), `${article.slug}: SEO markup is missing.`);
  assert.equal((html.match(/class="article-faq"/g) || []).length, article.faqs.length, `${article.slug}: FAQ page content is incomplete.`);
  const localRefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  for (const ref of localRefs) {
    if (/^(?:https?:|mailto:|tel:|#|data:|\/\/)/i.test(ref)) continue;
    const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
    const target = path.resolve(path.dirname(page), clean || '.');
    const exists = fs.existsSync(target) || fs.existsSync(path.join(target, 'index.html'));
    assert.ok(exists, `${article.slug}: broken local reference ${ref}`);
  }
}

const listing = fs.readFileSync(path.join(root, 'blog.html'), 'utf8');
for (const category of categories) assert.ok(listing.includes(`data-article-filter="${category}"`), `Blog filter missing: ${category}`);
for (const id of ['blogSearch', 'blogResults', 'blogLoadMore', 'blogGrid', 'blogEmpty']) assert.ok(listing.includes(`id="${id}"`), `Blog control missing: ${id}`);
const css = fs.readFileSync(path.join(root, 'pages.css'), 'utf8');
assert.ok(/@media\s*\(max-width:\s*(?:700|768|800)px\)/.test(css), 'Responsive blog breakpoints are missing.');

console.log(`Blog validation passed: ${articles.length} articles across all nine categories; clean URLs, metadata, FAQs, image markers, local links, filters, search and load-more controls are valid. Article copy ranges from ${Math.min(...wordCounts)} to ${Math.max(...wordCounts)} words including FAQs.`);
