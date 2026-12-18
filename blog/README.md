# M3ORA Blog Publishing

## Add or edit an article

1. Edit `window.M3ORA_ARTICLES` in the project-root `blog-data.js` file. Give each article a unique lowercase `slug`, one of the nine existing category names, an SEO title and description, tags, an introduction, structured body sections, and three to five FAQs.
2. Set `publishedAt` to the date you want readers to see and update `readMinutes` after reviewing the article length.
3. Add a useful `supportingImageAlt` and caption. The article page keeps an image area ready when no file is supplied.
4. From the project root, run `node blog/generate-pages.js`. This creates or refreshes the clean URL at `blog/<slug>/` and writes the article content and SEO metadata into its static HTML page.
5. Run `node blog/validate.js` to check article counts, required fields, image comments, links and generated pages.

## Add images

Put approved image files in `blog/images/`. In the article entry, set `coverImage` to a project-root-relative path such as `blog/images/brand-system-cover.jpg` and write a descriptive `coverAlt`. Set `supportingImage` to the path for the in-article image and add its alt text and caption. Regenerate the pages so each clean URL also contains the image. The blog listing uses the same `coverImage` value.

The generated HTML marks each insertion point with `BLOG THUMBNAIL IMAGE: ADD IMAGE HERE` or `ARTICLE IMAGE 1: ADD IMAGE HERE` comments. The data file is the source of truth; set image paths there so listing cards and article pages remain consistent.

## Article fields

- `slug`: unique URL segment, for example `visual-hierarchy-basics`.
- `category`: one of Graphic Design, Branding, 2D Animation, 3D Animation, Motion Graphics, Video Editing, UI/UX, Creative Technology, or Industry Insights.
- `title`, `description`, `seoTitle`, `metaDescription`, `tags`: reader-facing and search metadata.
- `intro`, `body`, `faqs`: the complete article. Body blocks support `heading`, `text`, and `list`.
- `author`, `publishedAt`, `readMinutes`: article byline and publication details.
- `coverImage`, `coverAlt`, `supportingImage`, `supportingImageAlt`, `supportingImageCaption`: optional image fields.

No package installation is required. The generated pages use the existing M3ORA styles and scripts.
