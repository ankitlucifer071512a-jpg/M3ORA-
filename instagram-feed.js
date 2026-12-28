document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.getElementById('instagramCarousel');
  const track = document.getElementById('instagramTrack');
  const status = document.getElementById('instagramStatus');
  if (!carousel || !track || !status) return;

  const config = window.M3ORA_INSTAGRAM || {};
  const cacheKey = 'm3ora-instagram-feed-v1';
  const profileUrl = 'https://www.instagram.com/m3ora_creative_studio/';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loopSpan = 0;
  let lastScrollLeft = 0;
  let pointerStart = null;
  let isCarouselVisible = false;
  let isHovered = false;
  let frameTime = 0;
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const iconSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="18" cy="6" r="1" class="instagram-follow__dot"></circle></svg>';
  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  };

  const setEmpty = (message) => {
    track.replaceChildren();
    const empty = make('article', 'instagram-card instagram-card--empty');
    const media = make('div', 'instagram-card__media');
    media.append(make('span', 'instagram-card__icon'));
    const body = make('div', 'instagram-card__body');
    body.append(make('p', 'instagram-card__caption', message));
    const link = make('a', 'instagram-card__link', 'Visit our Instagram profile ↗');
    link.href = profileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    body.append(link);
    empty.append(media, body);
    track.append(empty);
  };

  const createCard = (post) => {
    const card = make('article', 'instagram-card');
    const top = make('div', 'instagram-card__top');
    const accountIcon = make('span', 'instagram-card__icon');
    accountIcon.innerHTML = iconSvg;
    top.append(accountIcon, make('span', 'instagram-card__account', '@m3ora_creative_studio'));

    const media = make('div', 'instagram-card__media');
    const children = Array.isArray(post.children) ? post.children : [];
    const firstChild = children[0] || {};
    const isVideo = post.media_type === 'VIDEO';
    const isCarousel = post.media_type === 'CAROUSEL_ALBUM';
    const posterUrl = isVideo
      ? post.thumbnail_url || ''
      : firstChild.media_type === 'VIDEO'
        ? firstChild.thumbnail_url || post.thumbnail_url || ''
        : firstChild.media_url || post.media_url || '';
    const videoUrl = isVideo ? post.media_url : isCarousel && firstChild.media_type === 'VIDEO' ? firstChild.media_url : '';
    let image = null;
    if (posterUrl) {
      image = make('img');
      image.src = posterUrl;
      image.alt = post.caption ? post.caption.slice(0, 180) : 'M3ORA Instagram post';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => { image.hidden = true; });
      media.append(image);
    }

    let typeLabel = 'Photo';
    if (isCarousel) typeLabel = `Carousel${children.length > 1 ? ` · ${children.length}` : ''}`;
    else if (isVideo && post.media_product_type === 'REELS') typeLabel = 'Reel';
    else if (isVideo) typeLabel = 'Video';
    const badge = make('span', 'instagram-card__type');
    badge.textContent = typeLabel;
    if (isVideo || isCarousel) {
      const typeIcon = make('span');
      typeIcon.setAttribute('aria-hidden', 'true');
      typeIcon.textContent = isVideo ? '▶' : '▧';
      badge.prepend(typeIcon);
    }
    media.append(badge);

    if (isCarousel && children.length > 1) {
      let slideIndex = 0;
      const slides = make('div', 'instagram-card__slides');
      const previous = make('button', '', '‹');
      previous.type = 'button';
      previous.setAttribute('aria-label', 'Previous carousel image');
      const slideCount = make('span', '', `1 / ${children.length}`);
      const next = make('button', '', '›');
      next.type = 'button';
      next.setAttribute('aria-label', 'Next carousel image');
      const showSlide = (nextIndex) => {
        slideIndex = (nextIndex + children.length) % children.length;
        const child = children[slideIndex];
        const source = child.media_type === 'VIDEO' ? child.thumbnail_url : child.media_url;
        if (source) {
          if (!image) {
            image = make('img');
            image.alt = post.caption ? post.caption.slice(0, 180) : 'M3ORA Instagram carousel image';
            image.loading = 'lazy';
            media.prepend(image);
          }
          image.hidden = false;
          image.src = source;
        }
        slideCount.textContent = `${slideIndex + 1} / ${children.length}`;
      };
      previous.addEventListener('click', (event) => { event.stopPropagation(); showSlide(slideIndex - 1); });
      next.addEventListener('click', (event) => { event.stopPropagation(); showSlide(slideIndex + 1); });
      slides.append(previous, slideCount, next);
      media.append(slides);
    }

    if (isVideo && videoUrl) {
      const video = make('video');
      video.src = videoUrl;
      video.poster = posterUrl;
      video.preload = 'none';
      video.playsInline = true;
      video.muted = true;
      video.loop = true;
      video.controls = true;
      video.setAttribute('aria-label', `${typeLabel} from M3ORA Instagram`);
      video.addEventListener('loadeddata', () => { if (image) image.hidden = true; });
      video.addEventListener('play', () => media.classList.add('is-playing'));
      video.addEventListener('pause', () => media.classList.remove('is-playing'));
      media.prepend(video);
      const play = make('button', 'instagram-card__play', '▶');
      play.type = 'button';
      play.setAttribute('aria-label', `Play ${typeLabel.toLowerCase()}`);
      play.addEventListener('click', () => {
        carousel.querySelectorAll('video').forEach((other) => { if (other !== media.querySelector('video')) other.pause(); });
        let video = media.querySelector('video');
        if (!video) {
          video = make('video');
          video.src = videoUrl;
          video.poster = posterUrl;
          video.preload = 'none';
          video.playsInline = true;
          video.muted = true;
          video.controls = true;
          video.setAttribute('aria-label', `${typeLabel} from M3ORA Instagram`);
          media.prepend(video);
          const image = media.querySelector('img');
          if (image) image.hidden = true;
          video.addEventListener('play', () => media.classList.add('is-playing'));
          video.addEventListener('pause', () => media.classList.remove('is-playing'));
        }
        video.play().catch(() => { video.controls = true; });
      });
      media.append(play);
    }

    const body = make('div', 'instagram-card__body');
    body.append(make('p', 'instagram-card__caption', post.caption || 'See this latest update from M3ORA Creative Studio.'));
    const footer = make('div', 'instagram-card__footer');
    footer.append(make('time', 'instagram-card__date', formatDate(post.timestamp)));
    const link = make('a', 'instagram-card__link', 'Open on Instagram ↗');
    link.href = post.permalink || profileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    footer.append(link);
    body.append(footer);
    card.append(top, media, body);
    return card;
  };

  const renderFeed = (payload, stale = false) => {
    const posts = Array.isArray(payload?.posts) ? payload.posts : [];
    const unique = [...new Map(posts.filter((post) => post.id && post.permalink).map((post) => [post.id, post])).values()]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    if (!unique.length) {
      loopSpan = 0;
      setEmpty(payload?.status === 'not_connected'
        ? 'Instagram feed sync is not connected yet. Follow M3ORA on Instagram for our latest work.'
        : 'No recent posts are available right now. Please visit our Instagram profile for the latest updates.');
      status.textContent = payload?.status === 'not_connected' ? 'Instagram sync is waiting for backend setup.' : 'No recent posts found.';
      return;
    }
    const cards = unique.slice(0, 12).map(createCard);
    track.replaceChildren(...cards);
    const appendDuplicateSet = () => {
      const duplicates = cards.map((card) => {
        const duplicate = card.cloneNode(true);
        duplicate.classList.add('instagram-card--duplicate');
        duplicate.setAttribute('aria-hidden', 'true');
        duplicate.inert = true;
        return duplicate;
      });
      track.append(...duplicates);
      return duplicates;
    };
    const duplicateCards = appendDuplicateSet();
    requestAnimationFrame(() => {
      loopSpan = duplicateCards[0] ? duplicateCards[0].offsetLeft - cards[0].offsetLeft : 0;
      const missingWidth = loopSpan + carousel.clientWidth + 8 - track.scrollWidth;
      const extraSets = loopSpan > 0 ? Math.min(20, Math.max(0, Math.ceil(missingWidth / loopSpan))) : 0;
      for (let index = 0; index < extraSets; index += 1) appendDuplicateSet();
      lastScrollLeft = carousel.scrollLeft;
    });
    status.textContent = stale ? 'Showing the last synchronized posts while Instagram is temporarily unavailable.' : `Showing ${Math.min(unique.length, 12)} recent Instagram posts.`;
    try { localStorage.setItem(cacheKey, JSON.stringify({ posts: unique.slice(0, 12), updatedAt: payload.updatedAt || new Date().toISOString() })); } catch (_) { /* Storage may be unavailable in private browsing. */ }
  };

  document.getElementById('instagramPrev')?.addEventListener('click', () => carousel.scrollBy({ left: -carousel.clientWidth * .82, behavior: 'smooth' }));
  document.getElementById('instagramNext')?.addEventListener('click', () => carousel.scrollBy({ left: carousel.clientWidth * .82, behavior: 'smooth' }));
  carousel.addEventListener('mouseenter', () => { isHovered = true; });
  carousel.addEventListener('mouseleave', () => { isHovered = false; });
  carousel.addEventListener('scroll', () => {
    const currentScrollLeft = carousel.scrollLeft;
    if (loopSpan > 0 && currentScrollLeft >= loopSpan) {
      carousel.scrollLeft = currentScrollLeft - loopSpan;
      lastScrollLeft = carousel.scrollLeft;
      return;
    }
    if (loopSpan > 0 && currentScrollLeft <= 0 && lastScrollLeft > 0) {
      carousel.scrollLeft = loopSpan + currentScrollLeft;
      lastScrollLeft = carousel.scrollLeft;
      return;
    }
    lastScrollLeft = currentScrollLeft;
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    const carouselObserver = new IntersectionObserver(([entry]) => { isCarouselVisible = entry.isIntersecting; }, { threshold: .1 });
    carouselObserver.observe(carousel);
  } else isCarouselVisible = true;
  let interactionUntil = 0;
  carousel.addEventListener('pointerdown', () => { interactionUntil = performance.now() + 2500; }, { passive: true });
  carousel.addEventListener('wheel', () => { interactionUntil = performance.now() + 2500; }, { passive: true });
  const animateCarousel = (time) => {
    if (frameTime && time > interactionUntil && isCarouselVisible && !isHovered && !pointerStart && !carousel.contains(document.activeElement) && !document.hidden && !reduceMotion && loopSpan > 0) {
      carousel.scrollLeft += Math.min(time - frameTime, 50) * .018;
    }
    frameTime = time;
    requestAnimationFrame(animateCarousel);
  };
  if (!reduceMotion) requestAnimationFrame(animateCarousel);
  carousel.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a,button,video')) return;
    pointerStart = { x: event.clientX, scrollLeft: carousel.scrollLeft };
    carousel.classList.add('is-dragging');
    carousel.setPointerCapture(event.pointerId);
  });
  carousel.addEventListener('pointermove', (event) => {
    if (pointerStart) carousel.scrollLeft = pointerStart.scrollLeft - (event.clientX - pointerStart.x);
  });
  const endDrag = () => { pointerStart = null; carousel.classList.remove('is-dragging'); };
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);
  carousel.addEventListener('lostpointercapture', endDrag);

  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (cached?.posts?.length) renderFeed(cached, true);
  } catch (_) { /* Ignore an invalid local cache and fetch a fresh feed. */ }

  if (!config.feedEndpoint) {
    if (!track.querySelector('.instagram-card:not(.instagram-card--skeleton)')) renderFeed({ status: 'not_connected', posts: [] });
    return;
  }
  fetch(config.feedEndpoint, { headers: { Accept: 'application/json' }, cache: 'no-store' })
    .then((response) => { if (!response.ok) throw new Error(`Instagram feed unavailable (${response.status})`); return response.json(); })
    .then((payload) => renderFeed(payload, Boolean(payload.stale)))
    .catch((error) => {
      console.error('Instagram feed sync request failed:', error);
      if (track.querySelector('.instagram-card:not(.instagram-card--skeleton)')) status.textContent = 'Showing the last synchronized posts while Instagram is temporarily unavailable.';
      else renderFeed({ posts: [], status: 'unavailable' });
    });
});
