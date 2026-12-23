/* Lightweight page behavior for the framework-free M3ORA site. */
document.addEventListener('DOMContentLoaded', () => {
  const projectSlugs = ['eyewear-brand', 'tvs', 'chanakya-ias', 'logo-card-creative', 'clothing-fashion', 'medbell', 'medbell-3d-promo', 'ward-duty-motion-graphics'];
  const projects = window.M3ORA_PROJECTS || [];
  const projectCategories = [
    ['branding', 'video'], ['video'], ['video'], ['branding', 'video'], ['video'], ['video'], ['3d', 'video'], ['motion', 'video']
  ];

  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };

  const grid = document.getElementById('projectGrid');
  if (grid) {
    const empty = document.getElementById('projectEmpty');
    const videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target.querySelector('video');
        if (!video) return;
        if (entry.isIntersecting) {
          if (!video.hasAttribute('src')) { video.src = video.dataset.src; video.load(); }
          video.play().catch(() => {});
        } else video.pause();
      });
    }, { threshold: .35 }) : null;
    projects.forEach((project, index) => {
      const card = make('article', 'reel-card reveal-up');
      card.style.transitionDelay = `${(index % 4) * 55}ms`;
      card.dataset.category = (projectCategories[index] || []).join(' ');
      card.dataset.visual = String((index % 6) + 1);
      const socialHead = make('div', 'reel-card__social-head');
      const avatar = make('img', 'reel-card__avatar'); avatar.src = 'water-mark-logo.png'; avatar.alt = '';
      const account = make('div', 'reel-card__account');
      account.append(make('strong', '', 'M3ORA Creative Studio'), make('span', '', project.category));
      socialHead.append(avatar, account, make('span', 'reel-card__more', '...'));
      const media = make('div', 'reel-card__media');
      const video = make('video');
      video.dataset.src = project.video;
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('aria-label', `${project.name} video preview`);
      const play = make('button', 'reel-card__play', '▶');
      play.type = 'button';
      play.setAttribute('aria-label', `Play ${project.name} preview`);
      media.append(video, play);
      const info = make('div', 'reel-card__info');
      info.append(make('p', 'reel-card__category', project.category));
      const client = project.details['Client / Brand'] || 'Client details not supplied';
      info.append(make('p', 'reel-card__client', client));
      info.append(make('h2', 'reel-card__name', project.name));
      info.append(make('p', 'reel-card__desc', project.intro));
      const link = make('a', 'reel-card__case-btn', 'View Project →');
      link.href = `project.html?project=${encodeURIComponent(projectSlugs[index] || index)}`;
      info.append(link);
      const actions = make('div', 'reel-card__social-actions');
      const like = make('button', 'reel-card__like', '\u2661'); like.type = 'button'; like.setAttribute('aria-label', 'Like this project'); like.setAttribute('aria-pressed', 'false');
      const comment = make('span', '', '\u25cb'); comment.setAttribute('aria-hidden', 'true');
      const share = make('span', '', '\u27a4'); share.setAttribute('aria-hidden', 'true');
      const bookmark = make('span', 'reel-card__bookmark', '\u25c7'); bookmark.setAttribute('aria-hidden', 'true');
      actions.append(like, comment, share, bookmark);
      card.append(socialHead, media, actions, info);
      grid.append(card);
      requestAnimationFrame(() => card.classList.add('is-visible'));
      if (videoObserver) videoObserver.observe(card);
      else { video.src = video.dataset.src; video.load(); video.play().catch(() => {}); }

      const toggle = () => {
        if (video.paused) {
          grid.querySelectorAll('video').forEach((other) => { if (other !== video) other.pause(); });
          if (!video.hasAttribute('src')) { video.src = video.dataset.src; video.load(); }
          video.play().catch(() => {});
          media.classList.add('is-playing');
          play.textContent = 'Ⅱ';
          play.setAttribute('aria-label', `Pause ${project.name} preview`);
        } else {
          video.pause();
          media.classList.remove('is-playing');
          play.textContent = '▶';
          play.setAttribute('aria-label', `Play ${project.name} preview`);
        }
      };
      media.addEventListener('click', toggle);
      video.addEventListener('pause', () => {
        media.classList.remove('is-playing');
        play.textContent = '▶';
        play.setAttribute('aria-label', `Play ${project.name} preview`);
      });
      play.addEventListener('click', (event) => event.stopPropagation());
      play.addEventListener('click', toggle);
    });

    document.querySelectorAll('[data-project-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.projectFilter;
        document.querySelectorAll('[data-project-filter]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        let visible = 0;
        grid.querySelectorAll('.reel-card').forEach((card) => {
          const show = filter === 'all' || card.dataset.category.split(' ').includes(filter);
          card.hidden = !show;
          if (show) visible += 1;
        });
        grid.scrollTo({ left: 0, behavior: 'smooth' });
        if (empty) empty.hidden = visible > 0;
      });
    });

    const prev = document.getElementById('projectPrev');
    const next = document.getElementById('projectNext');
    const status = document.getElementById('carouselStatus');
    const visibleCards = () => [...grid.querySelectorAll('.reel-card:not([hidden])')];
    const stepCarousel = (direction) => {
      const list = visibleCards();
      if (!list.length) return;
      const current = list.reduce((best, card, i) => Math.abs(card.offsetLeft - grid.scrollLeft) < Math.abs(list[best].offsetLeft - grid.scrollLeft) ? i : best, 0);
      list[(current + direction + list.length) % list.length].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    };
    prev?.addEventListener('click', () => stepCarousel(-1));
    next?.addEventListener('click', () => stepCarousel(1));
    let carouselTimer;
    const startCarousel = () => {
      clearInterval(carouselTimer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) carouselTimer = setInterval(() => { if (!document.hidden) stepCarousel(1); }, 5000);
    };
    startCarousel();
    grid.addEventListener('mouseenter', () => clearInterval(carouselTimer));
    grid.addEventListener('mouseleave', startCarousel);
    grid.addEventListener('focusin', () => clearInterval(carouselTimer));
    grid.addEventListener('focusout', startCarousel);
    grid.addEventListener('scroll', () => { if (status) status.textContent = `Swipe to explore ${projects.length} selected projects`; }, { passive: true });
  }

  const projectTitle = document.getElementById('projectTitle');
  if (projectTitle) {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('project');
    const index = projectSlugs.indexOf(slug);
    const project = projects[index];
    if (!project) {
      projectTitle.textContent = 'Project unavailable';
      document.getElementById('projectIntro').textContent = 'This case study could not be found. Browse the portfolio to choose another project.';
      document.getElementById('projectVideo').hidden = true;
      document.getElementById('projectDetails').hidden = true;
      document.getElementById('projectWork').hidden = true;
      document.getElementById('projectOutcomeNote').hidden = true;
    } else {
      document.title = `${project.name} | M3ORA Case Study`;
      projectTitle.textContent = project.name;
      document.getElementById('projectIntro').textContent = project.intro;
      const projectVideo = document.getElementById('projectVideo');
      projectVideo.src = project.video;
      projectVideo.muted = true;
      projectVideo.loop = true;
      projectVideo.playsInline = true;
      projectVideo.autoplay = true;
      projectVideo.play().catch(() => {});
      document.getElementById('projectWork').textContent = project.work;
      document.getElementById('projectChallenge').textContent = project.details['Creative Challenge'] || 'A separate project challenge statement has not been supplied.';
      document.getElementById('projectOutcomeNote').textContent = project.details['Final Outcome'] || 'Outcome details or performance measures have not been supplied.';
      const details = document.getElementById('projectDetails');
      const detailRows = {
        'Client / Brand': project.details['Client / Brand'] || 'Not supplied',
        'Industry': project.details.Industry || 'Not supplied',
        'Services': project.details.Services || project.category,
        'Market': project.details.Market || 'Not supplied',
        'Project type': project.details['Project Type'] || 'Not supplied',
        'Completion date': project.completionDate || 'Not supplied'
      };
      Object.entries(detailRows).forEach(([label, value]) => {
        const wrapper = make('div');
        wrapper.append(make('dt', '', label), make('dd', '', value));
        details.append(wrapper);
      });
      if (project.clientReview && project.clientName) {
        const feedback = document.getElementById('projectFeedback');
        feedback.hidden = false;
        feedback.setAttribute('aria-hidden', 'false');
        document.getElementById('projectReview').textContent = project.clientReview;
        const rating = Number(project.rating);
        document.getElementById('projectRating').textContent = `${project.clientName}${project.clientCompany ? ` · ${project.clientCompany}` : ''}${Number.isInteger(rating) && rating >= 1 && rating <= 5 ? ` · ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}` : ''}`;
      }
    }
  }

  const blogGrid = document.getElementById('blogGrid');
  if (blogGrid) {
    const articles = Array.isArray(window.M3ORA_ARTICLES) ? window.M3ORA_ARTICLES : [];
    const empty = document.getElementById('blogEmpty');
    const search = document.getElementById('blogSearch');
    const resultLabel = document.getElementById('blogResults');
    const loadMore = document.getElementById('blogLoadMore');
    const isPublished = (article) => Boolean(article && article.slug && article.title && article.category && article.description && article.publishedAt && article.author && article.seoTitle && article.metaDescription && Array.isArray(article.tags) && Array.isArray(article.body) && Array.isArray(article.faqs));
    let activeCategory = 'all';
    let query = '';
    let pageSize = 9;
    const published = articles.filter(isPublished);
    const matches = () => published.filter((article) => {
      const categoryMatch = activeCategory === 'all' || article.category === activeCategory;
      const bodyText = (article.body || []).flatMap((part) => [part.heading, part.text, ...(part.list || [])]).filter(Boolean);
      const faqText = (article.faqs || []).flatMap((faq) => [faq.q, faq.a]);
      const text = [article.title, article.category, article.description, article.intro, ...(article.tags || []), ...bodyText, ...faqText].join(' ').toLowerCase();
      return categoryMatch && text.includes(query);
    });
    const renderBlog = () => {
      const results = matches();
      const visible = results.slice(0, pageSize);
      blogGrid.replaceChildren();
      visible.forEach((article) => {
        const card = make('article', 'blog-card reveal-up');
        card.style.transitionDelay = `${(visible.indexOf(article) % 4) * 45}ms`;
        card.dataset.category = article.category;
        const visual = make('div', 'blog-card__visual');
        visual.append(document.createComment(` BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug}) `));
        if (article.coverImage) {
          const img = make('img'); img.src = article.coverImage; img.alt = article.coverAlt || ''; img.loading = 'lazy'; visual.append(img);
        } else visual.append(make('span', 'blog-card__image-note', 'Thumbnail image area'));
        const body = make('div', 'blog-card__body');
        body.append(make('p', 'page-kicker', article.category), make('h2', '', article.title), make('p', 'blog-card__description', article.description));
        body.append(make('p', 'blog-card__meta', `${article.publishedAt} · ${article.readMinutes} min read`));
        const link = make('a', 'page-card__link', 'Read Article →'); link.href = `blog/${article.slug}/`; body.append(link);
        card.append(visual, body); blogGrid.append(card);
        requestAnimationFrame(() => card.classList.add('is-visible'));
      });
      if (empty) { empty.hidden = results.length > 0; empty.textContent = published.length ? 'No articles match these filters. Try another search or topic.' : 'Articles will appear here when published.'; }
      if (resultLabel) resultLabel.textContent = `${results.length} ${results.length === 1 ? 'article' : 'articles'}${results.length > visible.length ? ` · showing ${visible.length}` : ''}`;
      if (loadMore) loadMore.hidden = results.length <= visible.length;
    };
    document.querySelectorAll('[data-article-filter]').forEach((button) => button.addEventListener('click', () => {
      activeCategory = button.dataset.articleFilter;
      pageSize = 9;
      document.querySelectorAll('[data-article-filter]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      renderBlog();
    }));
    search?.addEventListener('input', () => { query = search.value.trim().toLowerCase(); pageSize = 9; renderBlog(); });
    loadMore?.addEventListener('click', () => { pageSize += 9; renderBlog(); });
    renderBlog();
  }
  const articleTitle = document.getElementById('articleTitle');
  if (articleTitle) {
    const params = new URLSearchParams(window.location.search);
    const cleanRoute = window.location.pathname.match(/\/blog\/([^/]+)\/?(?:index\.html)?$/);
    const slug = params.get('slug') || (cleanRoute ? decodeURIComponent(cleanRoute[1]) : '');
    const assetPrefix = cleanRoute ? '../../' : '';
    if (cleanRoute) {
      document.querySelectorAll('.nav-dropdown__menu a').forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (/^(services|industries)\.html(?:#|$)/.test(href)) link.href = `../../${href}`;
      });
    }
    const article = (window.M3ORA_ARTICLES || []).find((item) => item.slug === slug && item.publishedAt && Array.isArray(item.body));
    const body = document.getElementById('articleBody');
    const visual = document.getElementById('articleVisual');
    const makeImageSlot = (comment, alt, caption) => {
      const figure = make('figure', 'article-image-slot');
      figure.append(document.createComment(` ${comment} `));
      if (article.supportingImage) {
        const image = make('img'); image.src = `${assetPrefix}${article.supportingImage}`; image.alt = alt || ''; image.loading = 'lazy';
        figure.append(image);
      } else {
        const prompt = make('div', 'article-image-slot__prompt');
        prompt.append(make('strong', '', 'Image area'), make('span', '', 'Add your approved blog artwork here'));
        figure.append(prompt);
      }
      if (caption) figure.append(make('figcaption', '', caption));
      figure.dataset.imageAlt = alt || '';
      return figure;
    };
    if (!article) {
      document.title = 'Article unavailable | M3ORA Creative Studio';
      articleTitle.textContent = 'Article unavailable';
      document.getElementById('articleMeta').textContent = 'Browse the M3ORA Ideas library for published articles.';
      body.replaceChildren(make('p', '', 'This article could not be found. Return to the Blog page to browse published insights.'));
      document.getElementById('shareArticle').hidden = true;
      if (visual) visual.hidden = true;
    } else {
      document.title = article.seoTitle || `${article.title} | M3ORA Creative Studio`;
      articleTitle.textContent = article.title;
      document.getElementById('articleCategory').textContent = article.category;
      document.getElementById('articleMeta').textContent = `${article.author} · ${article.publishedAt} · ${article.readMinutes} min read`;
      const description = document.querySelector('meta[name="description"]');
      if (description) description.content = article.metaDescription;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.content = article.seoTitle;
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) ogDescription.content = article.metaDescription;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.href = window.location.href.split('?')[0];
      if (visual) {
        if (article.coverImage) {
          const image = make('img'); image.src = `${assetPrefix}${article.coverImage}`; image.alt = article.coverAlt || ''; image.loading = 'eager';
          visual.className = 'article-thumbnail'; visual.replaceChildren(document.createComment(` BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug}) `), image);
        } else {
          visual.className = 'article-thumbnail-slot';
          visual.replaceChildren(document.createComment(` BLOG THUMBNAIL IMAGE: ADD IMAGE HERE (${article.slug}) `), make('span', '', 'Add article thumbnail image'));
        }
      }
      const blocks = [make('p', 'article-lead', article.intro || article.description)];
      (article.body || []).forEach((part, index) => {
        if (part.heading) blocks.push(make(part.level === 3 ? 'h3' : 'h2', '', part.heading));
        if (part.text) blocks.push(make('p', '', part.text));
        if (Array.isArray(part.list)) {
          const list = make(part.ordered ? 'ol' : 'ul', 'article-list');
          part.list.forEach((item) => list.append(make('li', '', item)));
          blocks.push(list);
        }
        if (index === 1 && article.supportingImageAlt) blocks.push(makeImageSlot('ARTICLE IMAGE 1: ADD IMAGE HERE', article.supportingImageAlt, article.supportingImageCaption));
      });
      if (Array.isArray(article.faqs) && article.faqs.length) {
        blocks.push(make('h2', '', 'Frequently Asked Questions'));
        article.faqs.forEach((item) => {
          const detail = make('details', 'article-faq');
          detail.append(make('summary', '', item.q), make('p', '', item.a));
          blocks.push(detail);
        });
      }
      if (Array.isArray(article.tags) && article.tags.length) {
        const tags = make('div', 'article-tags');
        tags.append(make('strong', '', 'Topics'));
        article.tags.forEach((tag) => tags.append(make('span', '', tag)));
        blocks.push(tags);
      }
      body.replaceChildren(...blocks);
      const related = document.getElementById('relatedArticles');
      const relatedArticles = (window.M3ORA_ARTICLES || []).filter((item) => article.related && article.related.includes(item.slug) && item.publishedAt && Array.isArray(item.body));
      relatedArticles.forEach((item) => {
        const card = make('article', 'blog-card blog-card--related');
        const cardBody = make('div', 'blog-card__body');
        cardBody.append(make('p', 'page-kicker', item.category), make('h3', '', item.title), make('p', 'blog-card__description', item.description));
        const link = make('a', 'page-card__link', 'Read Article →'); link.href = cleanRoute ? `../${item.slug}/` : `blog/${item.slug}/`;
        cardBody.append(link); card.append(cardBody); related.append(card);
      });
      if (relatedArticles.length) document.getElementById('relatedSection').hidden = false;
      const share = document.getElementById('shareArticle');
      share.addEventListener('click', async () => {
        const shareData = { title: article.title, url: window.location.href };
        if (navigator.share) await navigator.share(shareData).catch(() => {});
        else if (navigator.clipboard) { await navigator.clipboard.writeText(window.location.href); share.textContent = 'Link copied'; }
      });
    }
  }
});
