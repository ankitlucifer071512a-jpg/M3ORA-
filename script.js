/* =========================================================
   M3ORA CREATIVE STUDIO — SCRIPT
   Handles: navbar scroll state, mobile menu, scroll reveal,
   services hover preview, custom cursor, reduced motion.
========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const body = document.body;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  if (prefersReducedMotion) {
    body.classList.add('reduce-motion');
  }

  /* -----------------------------------------------------
     1. NAVBAR SCROLL STATE
  ----------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  const updateNavbar = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  };

  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  /* -----------------------------------------------------
     2. MOBILE MENU
  ----------------------------------------------------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const closeMenu = () => {
    mobileMenu.classList.remove('is-open');
    navbar.classList.remove('navbar--menu-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.setAttribute('aria-label', 'Open menu');
    mobileMenu.querySelectorAll('.nav-dropdown.is-open').forEach((item) => {
      item.classList.remove('is-open');
      item.querySelector('.nav-dropdown__toggle').setAttribute('aria-expanded', 'false');
      item.querySelector('.nav-dropdown__menu').hidden = true;
    });
    body.style.overflow = '';
  };

  const openMenu = () => {
    mobileMenu.classList.add('is-open');
    navbar.classList.add('navbar--menu-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
    burgerBtn.setAttribute('aria-label', 'Close menu');
    body.style.overflow = 'hidden';
  };

  /* Expand the shared Services and Industries navigation on every page. */
  const nestedPagePrefix = window.location.pathname.includes('/services/') ? '../../' : '';
  const pageHref = (path) => `${nestedPagePrefix}${path}`;
  const navServiceLinks = [
    ['Services Overview', 'services.html'],
    ['Branding & Identity', 'services/branding-identity/'],
    ['Digital Marketing', 'services/digital-marketing/'],
    ['SEO', 'services/seo/'],
    ['Social Media Marketing', 'services/social-media-marketing/'],
    ['Google & Meta Ads', 'services/google-meta-ads/'],
    ['Website Development', 'services/website-development/'],
    ['Custom Software', 'services/custom-software/'],
    ['AI Solutions', 'services/ai-solutions/'],
    ['2D Animation', 'services/2d-animation/'],
    ['3D Animation & Visualization', 'services/3d-animation-visualization/'],
    ['Motion Graphics', 'services/motion-graphics/'],
    ['Video Production & Editing', 'services/video-production-editing/'],
    ['UI/UX & Digital Design', 'services/ui-ux-digital-design/'],
    ['Answer Engine Optimization (AEO)', 'services/answer-engine-optimization/'],
    ['Generative Engine Optimization (GEO)', 'services/generative-engine-optimization/']
  ].map(([label, href]) => [label, pageHref(href)]);
  const navIndustryLinks = [
    ['All Industries', 'industries.html'],
    ['Healthcare & Medical', 'healthcare-medical'], ['Education & EdTech', 'education-edtech'],
    ['E-commerce & Retail', 'ecommerce-retail'], ['Real Estate & Property', 'real-estate-property'],
    ['Finance & FinTech', 'finance-fintech'], ['Travel & Hospitality', 'travel-hospitality'],
    ['Manufacturing', 'manufacturing'], ['Automotive', 'automotive'],
    ['Food & Beverage', 'food-beverage'], ['Professional Services', 'professional-services'],
    ['Technology & Software', 'technology-software'], ['Startups & Emerging Brands', 'startups-emerging-brands']
  ].map(([label, id]) => [label, pageHref(`industries.html#${id}`)]);

  const enhanceDropdown = (list, link, title, items, key) => {
    if (!list || !link) return null;
    const item = link.closest('li');
    if (!item) return null;
    item.classList.add('nav-dropdown', `nav-dropdown--${key}`);
    const activePage = link.getAttribute('aria-current') === 'page' || new URL(link.href, window.location.href).pathname === window.location.pathname;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-dropdown__toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.innerHTML = `${title}<span class="nav-dropdown__chevron" aria-hidden="true"></span>`;
    if (activePage) toggle.setAttribute('aria-current', 'page');

    const menu = document.createElement('div');
    menu.className = 'nav-dropdown__menu';
    menu.id = `${key}Menu-${list.closest('.mobile-menu') ? 'mobile' : 'desktop'}`;
    menu.setAttribute('aria-label', `${title} links`);
    menu.setAttribute('hidden', '');
    items.forEach(([label, href], index) => {
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.textContent = label;
      if (activePage && index === 0) anchor.setAttribute('aria-current', 'page');
      menu.append(anchor);
    });
    toggle.setAttribute('aria-controls', menu.id);
    item.replaceChildren(toggle, menu);

    const setOpen = (open) => {
      item.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    };
    const mobileNav = Boolean(list.closest('.mobile-menu'));
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      setOpen(mobileNav ? !item.classList.contains('is-open') : true);
    });
    item.addEventListener('mouseenter', () => {
      if (!mobileNav) setOpen(true);
    });
    item.addEventListener('mouseleave', () => {
      if (!mobileNav) setOpen(false);
    });
    item.addEventListener('focusin', () => { if (!mobileNav) setOpen(true); });
    item.addEventListener('focusout', (event) => {
      if (!item.contains(event.relatedTarget)) setOpen(false);
    });
    return item;
  };

  [
    { selector: '.navbar__links', items: navServiceLinks, title: 'Services', key: 'services' },
    { selector: '.mobile-menu nav ul', items: navServiceLinks, title: 'Services', key: 'services' }
  ].forEach((config) => {
    const list = document.querySelector(config.selector);
    const link = list && list.querySelector('a[href$="services.html"]');
    const serviceItem = enhanceDropdown(list, link, config.title, config.items, config.key);
    if (!list || !serviceItem) return;
    const industryItem = document.createElement('li');
    const industryLink = document.createElement('a');
    industryLink.href = 'industries.html';
    industryLink.textContent = 'Industries';
    industryItem.append(industryLink);
    list.insertBefore(industryItem, serviceItem.nextSibling);
    enhanceDropdown(list, industryLink, 'Industries', navIndustryLinks, 'industries');
  });

  document.addEventListener('click', (event) => {
    document.querySelectorAll('.nav-dropdown.is-open').forEach((item) => {
      if (item.contains(event.target)) return;
      item.classList.remove('is-open');
      item.querySelector('.nav-dropdown__toggle').setAttribute('aria-expanded', 'false');
      item.querySelector('.nav-dropdown__menu').hidden = true;
    });
  });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.nav-dropdown.is-open').forEach((item) => {
      item.classList.remove('is-open');
      item.querySelector('.nav-dropdown__toggle').setAttribute('aria-expanded', 'false');
      item.querySelector('.nav-dropdown__menu').hidden = true;
      item.querySelector('.nav-dropdown__toggle').focus();
    });
  });

  burgerBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });

  /* -----------------------------------------------------
     3. SCROLL REVEAL (IntersectionObserver)
  ----------------------------------------------------- */
  if (!prefersReducedMotion) {
    document.querySelectorAll('main h1, main h2, main h3').forEach((heading) => {
      if (heading.children.length || heading.classList.contains('reveal-line')) return;
      const label = heading.textContent.trim();
      if (!label) return;
      heading.classList.add('kinetic-heading', 'reveal-up');
      heading.setAttribute('aria-label', heading.getAttribute('aria-label') || label);
      heading.replaceChildren();
      let characterIndex = 0;
      label.split(/(\s+)/).forEach((part) => {
        if (/^\s+$/.test(part)) { heading.append(document.createTextNode(part)); return; }
        const word = document.createElement('span');
        word.className = 'kinetic-heading__word';
        word.setAttribute('aria-hidden', 'true');
        Array.from(part).forEach((character) => {
          const letter = document.createElement('span');
          letter.className = 'kinetic-heading__char';
          letter.textContent = character;
          letter.style.transitionDelay = `${Math.min(characterIndex * 11, 650)}ms`;
          characterIndex += 1;
          word.append(letter);
        });
        heading.append(word);
      });
    });
  }

  const staggerTargets = document.querySelectorAll('.page-section__heading, .about-split > div, .contact-grid > *, .page-grid > .page-card, .team-card, .service-detail, .search-service-card, .service-offering-grid > article, .service-approach-grid > article');
  staggerTargets.forEach((element, index) => {
    element.classList.add('reveal-up');
    element.style.transitionDelay = `${(index % 4) * 55}ms`;
  });
  const revealTargets = document.querySelectorAll('.reveal-up, .reveal-line, .reveal-word');
  const imageTargets = prefersReducedMotion ? [] : Array.from(document.querySelectorAll('main img:not(.reel-card__avatar)'));
  imageTargets.forEach((image) => image.classList.add('motion-image'));

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-image-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    imageTargets.forEach((image) => imageObserver.observe(image));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    imageTargets.forEach((image) => image.classList.add('is-image-visible'));
  }

  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const interactiveCards = document.querySelectorAll('main .page-card, main .reel-card, main .team-card, main .industry-card, main .search-service-card');
    interactiveCards.forEach((card) => {
      card.classList.add('motion-tilt');
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty('--motion-tilt-x', `${(-y * 3.2).toFixed(2)}deg`);
        card.style.setProperty('--motion-tilt-y', `${(x * 3.2).toFixed(2)}deg`);
        card.style.setProperty('--motion-lift', '-2px');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--motion-tilt-x', '0deg');
        card.style.setProperty('--motion-tilt-y', '0deg');
        card.style.setProperty('--motion-lift', '0px');
      });
    });

    const magneticTargets = document.querySelectorAll('.btn, .navbar__cta, .footer__talk');
    magneticTargets.forEach((target) => {
      target.classList.add('motion-magnetic');
      target.addEventListener('pointermove', (event) => {
        const bounds = target.getBoundingClientRect();
        const x = (event.clientX - bounds.left - bounds.width / 2) * 0.08;
        const y = (event.clientY - bounds.top - bounds.height / 2) * 0.08;
        target.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }, { passive: true });
      target.addEventListener('pointerleave', () => { target.style.translate = '0 0'; });
      target.addEventListener('blur', () => { target.style.translate = '0 0'; });
    });

    const parallaxImage = document.querySelector('.hero__marketing');
    let parallaxFrame = 0;
    const updateParallax = () => {
      parallaxFrame = 0;
      if (!parallaxImage) return;
      const heroBounds = parallaxImage.closest('.hero')?.getBoundingClientRect();
      if (!heroBounds || heroBounds.bottom < 0 || heroBounds.top > window.innerHeight) return;
      const progress = (window.innerHeight - heroBounds.top) / (window.innerHeight + heroBounds.height);
      parallaxImage.style.setProperty('--motion-parallax-y', `${((progress - 0.5) * 16).toFixed(1)}px`);
    };
    const requestParallax = () => { if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax); };
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('pagehide', () => {
      window.removeEventListener('scroll', requestParallax);
      if (parallaxFrame) cancelAnimationFrame(parallaxFrame);
    }, { once: true });
    requestParallax();
  }

  /* Stagger reveal-word children slightly for the brand statement */
  document.querySelectorAll('.statement__headline .reveal-word').forEach((word, i) => {
    word.style.transitionDelay = `${i * 40}ms`;
  });

  /* -----------------------------------------------------
     3b. HERO SHOWREEL VIDEO
     Loads the supplied portfolio/video/ankit_yt.mp4 showreel.
     the video is shown and the placeholder is hidden. If it
     doesn't exist (or fails to load), the placeholder stays
     visible and no broken video element is shown.
  ----------------------------------------------------- */
  const heroVideo = document.getElementById('heroVideo');
  const heroPlaceholder = document.getElementById('heroPlaceholder');

  if (heroVideo && heroPlaceholder) {
    heroVideo.addEventListener('loadeddata', () => {
      heroVideo.classList.add('is-ready');
      heroPlaceholder.style.display = 'none';
    });

    heroVideo.addEventListener('error', () => {
      heroVideo.classList.remove('is-ready');
      heroVideo.style.display = 'none';
      heroPlaceholder.style.display = '';
    });

    /* Give the browser a moment to attempt loading; if nothing has
       loaded shortly after, assume the file isn't there yet and
       make sure the placeholder is what's shown. */
    heroVideo.addEventListener('stalled', () => {
      if (heroVideo.readyState === 0) {
        heroVideo.style.display = 'none';
        heroPlaceholder.style.display = '';
      }
    });

    // The hero slot stays empty until the studio showreel is provided.
  }

  /* -----------------------------------------------------
     3c. PORTFOLIO DATA
     One entry per .reel-card, matched by its data-project index.
     Used to fill in the case-study modal below.
  ----------------------------------------------------- */
  const PROJECTS = [
  {
    name: 'Eyewear Brand',
    category: 'Brand / Social Media / Video',
    video: 'portfolio/video/savefy.mp4',

    intro:
      'Visual content created for a spectacles and eyewear brand serving the Qatar market. The project focused on presenting the brand and its eyewear through engaging, clean and social-media-friendly visual communication.',

    details: {
      'Client / Brand': 'Eyewear Brand',
      'Industry': 'Eyewear / Spectacles',
      'Market': 'Qatar',
      'Project Type': 'Social Media / Brand Video',
      'Focus': 'Product & Brand Communication'
    },

    work:
      'The creative was developed to showcase the eyewear brand in a visually engaging way while keeping the spectacles and overall brand presentation at the centre of the content. The editing and visual treatment were designed for a modern social media audience, with a clean and easy-to-consume presentation.'
  },

  {
    name: 'TVS',
    category: 'Automotive / Brand Video / Social Media',
    video: 'portfolio/video/tvs.mp4',

    intro:
      'Automotive-focused visual content created for TVS as part of agency production work, designed to present the motorcycle and brand experience through dynamic and engaging video storytelling.',

    details: {
      'Client / Brand': 'TVS',
      'Industry': 'Automotive',
      'Project Type': 'Brand Video / Social Media',
      'Work Context': 'Agency Production',
      'Focus': 'Automotive Visual Storytelling'
    },

    work:
      'The project focused on creating an energetic visual presentation around the TVS motorcycle experience. Through video editing, pacing and visual storytelling, the content was shaped to feel engaging and suitable for digital and social media communication while keeping the motorcycle at the centre of the story.'
  },

  {
    name: 'chanakya ias academy',
    category: 'Education / Social Media / Video',
    video: 'portfolio/video/chanakya_ias.mp4',

    intro:
      'Educational social media content created for chanakya ias academy as part of agency production work, focused on communicating exam-preparation and educational messaging through clear and engaging visual content.',

    details: {
      'Client / Brand': 'chanakya ias academy',
      'Industry': 'Education',
      'Project Type': 'Social Media / Video',
      'Work Context': 'Agency Production',
      'Focus': 'Educational Content'
    },

    work:
      'The creative approach focused on transforming educational information into engaging digital content for a social media audience. The editing and visual presentation were structured to keep the communication clear, accessible and engaging while supporting the educational nature of the brand.'
  },

  {
    name: 'Logo / Card Creative',
    category: 'Brand Creative / Promotional Visual',
    video: 'portfolio/video/leo.mp4',

    intro:
      'A motion-driven logo and card-style promotional creative featuring Rohit Sharma, designed as a visually engaging brand communication piece.',

    details: {
      'Project Type': 'Brand Creative / Promotional Visual',
      'Format': 'Logo / Card Video',
      'Featured Personality': 'Rohit Sharma',
      'Creative Focus': 'Motion & Visual Presentation'
    },

    work:
      'The project combines logo-focused design, card-style visuals and motion to create a strong promotional presentation. The creative was built around visual impact, brand presentation and movement, using a compact format designed to work effectively as digital content.'
  },

  {
    name: 'Clothing & Fashion Blog',
    category: 'Fashion / Social Media / Content',
    video: 'portfolio/video/cloth_2_1.mp4',

    intro:
      'Fashion-focused social media content created for a clothing and fashion blog serving an Australian audience, with an emphasis on presenting clothing and lifestyle content in an engaging digital format.',

    details: {
      'Industry': 'Fashion / Clothing',
      'Market': 'Australia',
      'Project Type': 'Social Media / Content',
      'Content Focus': 'Fashion & Lifestyle',
      'Audience': 'Digital / Social Media Audience'
    },

    work:
      'The content was edited with a social-first approach, focusing on presenting fashion and clothing content in a visually appealing and easy-to-consume format. The editing style supports the lifestyle nature of the content while keeping the subject and overall presentation clear and engaging.'
  },

  {
    name: 'MedBell',
    category: 'Healthcare / App / Product Video',
    video: 'portfolio/video/medbell.mp4',

    intro:
      'Product-focused visual content created for MedBell, a healthcare app built around medicine and health-related assistance, with the aim of communicating the product experience through clear and engaging video.',

    details: {
      'Client / Brand': 'MedBell',
      'Industry': 'Healthcare',
      'Project Type': 'App / Product Video',
      'Focus': 'Healthcare & Digital Product',
      'Content Type': 'Product Communication'
    },

    work:
      'The video focuses on presenting the MedBell app and communicating its healthcare-related purpose through visual storytelling. The editing was structured to make the product easy to understand while maintaining a clean, accessible and professional presentation suitable for digital audiences.'
  },

  {
    name: 'MedBell – 3D Animated Promotional Video',
    category: 'Healthcare / 3D Animation / Video Editing',
    video: 'portfolio/video/3d_medbell_.mp4',

    intro:
      'A creative 3D animated promotional video for MedBell, a healthcare application designed to make everyday health management easier. The film brings medicine reminders, health tracking and family connectivity to life through engaging 3D visuals and clear storytelling.',

    details: {
      'Client / Brand': 'MedBell',
      'Industry': 'Healthcare & Technology',
      'Services': '3D Animation / Video Editing',
      'Market': 'India',
      'Project Type': '3D Animated Promotional Video',
      'Creative Challenge': 'Communicate healthcare features in a simple, engaging and visually appealing way while keeping the presentation friendly and professional.',
      'Final Outcome': 'A product-focused 3D promotional film that introduces MedBell’s everyday health tools in a clear, approachable format.'
    },

    work:
      'We combined realistic 3D elements, smooth animation and product-focused visuals with a concise story. Each moment helps viewers understand how reminders, health tracking and family connectivity can support everyday care, while the friendly visual tone keeps the technology approachable.'
  },

  {
    name: 'Book Promotion – Ward Duty',
    category: 'Books & Education / Motion Graphics / Video Editing',
    video: 'portfolio/video/motiongraphic.video.mp4',

    intro:
      'A dynamic motion graphics promotional video created for an Indian bookstore. The film presents the featured book “Ward Duty” through expressive typography, animated elements and creative transitions that draw attention to its educational content.',

    details: {
      'Client / Brand': 'Indian Bookstore',
      'Industry': 'Books & Education',
      'Services': 'Motion Graphics / Video Editing',
      'Market': 'India',
      'Project Type': 'Book Promotional Video',
      'Featured Book': 'Ward Duty',
      'Creative Challenge': 'Present the book attractively, communicate its educational value and keep the promotional content visually engaging.',
      'Final Outcome': 'A lively book promotion that combines clear subject cues with animated type and transitions to hold attention.'
    },

    work:
      'We built the promotion around creative typography, smooth transitions and animated text, using carefully composed frames to keep the book and its educational themes in focus. The motion language adds energy while making the information easy to follow.'
  }
];
  /* -----------------------------------------------------
     3d. SERVICES DATA
     One entry per .services__item, matched by its data-service index.
  ----------------------------------------------------- */
  const SERVICES = [
    {
      name: 'Branding',
      desc: 'Visual identity systems built to give a brand a clear, consistent presence wherever it shows up.',
      whatWeDo: ['Logo & identity design', 'Brand guidelines', 'Visual language & tone', 'Brand assets for digital use'],
      idealFor: ['Startups', 'Brands', 'D2C', 'Personal Brands']
    },
    {
      name: 'Graphic Design',
      desc: 'Design support for the everyday visuals a brand needs across its channels.',
      whatWeDo: ['Social media creatives', 'Print & digital collateral', 'Presentation & pitch design', 'Packaging visuals'],
      idealFor: ['Startups', 'E-commerce', 'Food', 'Beauty']
    },
    {
      name: 'Web Design',
      desc: 'Clean, modern websites designed to represent a brand properly online.',
      whatWeDo: ['Website design', 'Landing pages', 'Responsive layouts', 'Design-to-development handoff'],
      idealFor: ['Startups', 'Agencies', 'SaaS', 'Technology']
    },
    {
      name: 'UI/UX',
      desc: 'Interface and experience design focused on clarity and ease of use.',
      whatWeDo: ['App & product UI', 'User flows & wireframes', 'Interaction design', 'Design systems'],
      idealFor: ['SaaS', 'Technology', 'Healthcare', 'Startups']
    },
    {
      name: 'Video Editing',
      desc: 'Story-driven video editing designed for social media, brands, campaigns and digital content.',
      whatWeDo: ['Social media videos', 'Brand videos', 'Reels', 'Corporate videos', 'Product videos', 'Creative content'],
      idealFor: ['Brands', 'E-commerce', 'Education', 'Creators']
    },
    {
      name: 'Motion Graphics',
      desc: 'Animated visuals that add movement, rhythm and clarity to a brand\u2019s message.',
      whatWeDo: ['Logo animation', 'Explainer motion graphics', 'Animated social content', 'Title & typography animation'],
      idealFor: ['Technology', 'SaaS', 'Education', 'Agencies']
    },
    {
      name: '3D Animation',
      desc: '3D visuals and animation used to bring products and ideas to life.',
      whatWeDo: ['Product 3D visuals', '3D motion sequences', 'Render-based creative content'],
      idealFor: ['E-commerce', 'Technology', 'Automotive']
    },
    {
      name: 'Product Visuals',
      desc: 'Clean, focused visual content built around a product.',
      whatWeDo: ['Product photography-style visuals', 'Catalogue-ready content', 'Product-focused video'],
      idealFor: ['E-commerce', 'Fashion', 'Food', 'Beauty']
    },
    {
      name: 'Advertising',
      desc: 'Creative built to support paid and organic advertising campaigns.',
      whatWeDo: ['Ad creative design', 'Video ads', 'Campaign visuals'],
      idealFor: ['Brands', 'D2C', 'E-commerce', 'Startups']
    },
    {
      name: 'Social Media',
      desc: 'Ongoing content designed to keep a brand\u2019s social presence sharp and consistent.',
      whatWeDo: ['Content calendars & creatives', 'Reels & short-form video', 'Page design & templates'],
      idealFor: ['Brands', 'Creators', 'Personal Brands', 'Hospitality']
    },
    {
      name: 'Creative Campaigns',
      desc: 'End-to-end creative direction for a specific idea, launch or moment.',
      whatWeDo: ['Concept & creative direction', 'Multi-format campaign assets', 'Cross-platform rollout support'],
      idealFor: ['Brands', 'Events', 'Startups', 'Agencies']
    },
    {
      name: 'Digital Content',
      desc: 'General digital content production for brands that need a steady stream of visuals.',
      whatWeDo: ['Short-form video', 'Digital creatives', 'Content built for multiple platforms'],
      idealFor: ['Startups', 'Brands', 'Technology', 'Creators']
    },
    {
      name: 'Answer Engine Optimization (AEO)',
      desc: 'Make your brand more discoverable by optimizing content for search engines, answer engines and conversational search experiences. AEO focuses on helping useful content appear in direct answers and answer-oriented search experiences.',
      whatWeDo: ['Featured snippet optimization', 'FAQ & question-based content', 'Voice search optimization', 'Structured data & schema markup', 'Conversational search optimization', 'Search intent optimization', 'Knowledge-based content structuring'],
      idealFor: ['Brands with helpful expertise', 'Businesses answering common customer questions', 'Organizations improving search content']
    },
    {
      name: 'Generative Engine Optimization (GEO)',
      desc: 'Prepare your brand for the future of AI-powered search and generative discovery. GEO focuses on improving how brand information and content can be understood and potentially referenced in AI-generated responses.',
      whatWeDo: ['AI search visibility optimization', 'AI-friendly content strategy', 'Brand entity optimization', 'Content structure & semantic optimization', 'Digital authority building', 'Relevant source & citation optimization', 'AI search visibility monitoring'],
      idealFor: ['Brands building a clear digital presence', 'Businesses with subject-matter expertise', 'Organizations preparing for evolving search behaviour']
    }
  ];
  // Shared read-only project data for the portfolio and case-study pages.
  window.M3ORA_PROJECTS = PROJECTS;

  /* -----------------------------------------------------
     3e. PORTFOLIO VIDEO PLAY/PAUSE (muted autoplay in view)
  ----------------------------------------------------- */
  document.querySelectorAll('.reel-card__media').forEach((media) => {
    const video = media.querySelector('video');
    if (!video) return;

    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    const card = media.closest('.reel-card');
    if (card && !card.querySelector('.reel-card__social-head')) {
      const head = document.createElement('div'); head.className = 'reel-card__social-head';
      const avatar = document.createElement('img'); avatar.className = 'reel-card__avatar'; avatar.src = 'water-mark-logo.png'; avatar.alt = '';
      const account = document.createElement('div'); account.className = 'reel-card__account';
      const name = document.createElement('strong'); name.textContent = 'M3ORA Creative Studio';
      const category = document.createElement('span'); category.textContent = card.querySelector('.reel-card__category')?.textContent || 'Creative project';
      account.append(name, category);
      const more = document.createElement('span'); more.className = 'reel-card__more'; more.textContent = '...';
      head.append(avatar, account, more); card.insertBefore(head, media);
      const actions = document.createElement('div'); actions.className = 'reel-card__social-actions'; actions.setAttribute('aria-hidden', 'true');
      actions.innerHTML = '<button class="reel-card__like" type="button" aria-label="Like this project" aria-pressed="false">\u2661</button><span aria-hidden="true">\u25cb</span><span aria-hidden="true">\u27a4</span><span class="reel-card__bookmark" aria-hidden="true">\u25c7</span>';
      media.after(actions);
    }

    const togglePlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
        media.classList.add('is-playing');
      } else {
        video.pause();
        media.classList.remove('is-playing');
      }
    };

    media.addEventListener('click', togglePlay);
    video.addEventListener('ended', () => media.classList.remove('is-playing')); // loop attr replays; class reset is a safety net
    video.addEventListener('pause', () => media.classList.remove('is-playing'));
    video.addEventListener('play', () => media.classList.add('is-playing'));
  });

  if ('IntersectionObserver' in window) {
    const reelAutoplay = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const video = entry.target.querySelector('video');
      if (!video) return;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      }
      else video.pause();
    }), { threshold: .35 });
    document.querySelectorAll('.reel-card:not(#projectGrid .reel-card)').forEach((card) => reelAutoplay.observe(card));
  } else document.querySelectorAll('.reel-card:not(#projectGrid .reel-card) video').forEach((video) => video.play().catch(() => {}));

  document.addEventListener('click', (event) => {
    const like = event.target.closest('.reel-card__like');
    if (!like) return;
    const liked = like.getAttribute('aria-pressed') !== 'true';
    like.setAttribute('aria-pressed', String(liked));
    like.setAttribute('aria-label', liked ? 'Unlike this project' : 'Like this project');
    like.textContent = liked ? '\u2665' : '\u2661';
    like.classList.toggle('is-liked', liked);
  });

  /* -----------------------------------------------------
     3f. CASE STUDY MODAL
  ----------------------------------------------------- */
  const caseModal = document.getElementById('caseModal');
  const caseModalVideo = document.getElementById('caseModalVideo');
  const caseModalCategory = document.getElementById('caseModalCategory');
  const caseModalTitle = document.getElementById('caseModalTitle');
  const caseModalIntro = document.getElementById('caseModalIntro');
  const caseModalDetails = document.getElementById('caseModalDetails');
  const caseModalWork = document.getElementById('caseModalWork');
  const caseModalClose = document.getElementById('caseModalClose');
  const caseModalBack = document.getElementById('caseModalBack');

  const openCaseModal = (index) => {
    const project = PROJECTS[index];
    if (!project || !caseModal) return;

    // Pause any reel-card video currently playing behind the modal
    document.querySelectorAll('.reel-card__media video').forEach((v) => {
      if (!v.paused) {
        v.pause();
        v.closest('.reel-card__media').classList.remove('is-playing');
      }
    });

    caseModalCategory.textContent = project.category;
    caseModalTitle.textContent = project.name;
    caseModalIntro.textContent = project.intro;
    caseModalWork.textContent = project.work;

    caseModalDetails.innerHTML = '';
    Object.entries(project.details).forEach(([label, value]) => {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      caseModalDetails.appendChild(dt);
      caseModalDetails.appendChild(dd);
    });

    caseModalVideo.src = project.video;
    caseModalVideo.muted = true;
    caseModalVideo.loop = true;
    caseModalVideo.playsInline = true;
    caseModalVideo.play().catch(() => {});

    caseModal.classList.add('is-open');
    caseModal.setAttribute('aria-hidden', 'false');
    caseModal.querySelector('.case-modal__scroll').scrollTop = 0;
    body.style.overflow = 'hidden';
  };

  const closeCaseModal = () => {
    if (!caseModal) return;
    caseModal.classList.remove('is-open');
    caseModal.setAttribute('aria-hidden', 'true');
    caseModalVideo.pause();
    caseModalVideo.removeAttribute('src');
    caseModalVideo.load();
    body.style.overflow = '';
  };

  document.querySelectorAll('.reel-card__case-btn').forEach((btn) => {
    btn.addEventListener('click', () => openCaseModal(Number(btn.getAttribute('data-project'))));
  });

  if (caseModalClose) caseModalClose.addEventListener('click', closeCaseModal);
  if (caseModalBack) caseModalBack.addEventListener('click', closeCaseModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && caseModal && caseModal.classList.contains('is-open')) closeCaseModal();
  });

  /* -----------------------------------------------------
     3g. SERVICE DETAIL MODAL
  ----------------------------------------------------- */
  const serviceModal = document.getElementById('serviceModal');
  const serviceModalIndex = document.getElementById('serviceModalIndex');
  const serviceModalTitle = document.getElementById('serviceModalTitle');
  const serviceModalDesc = document.getElementById('serviceModalDesc');
  const serviceModalWhat = document.getElementById('serviceModalWhat');
  const serviceModalIdeal = document.getElementById('serviceModalIdeal');
  const serviceModalClose = document.getElementById('serviceModalClose');

  const openServiceModal = (index) => {
    const service = SERVICES[index];
    if (!service || !serviceModal) return;

    serviceModalIndex.textContent = 'Service ' + String(index + 1).padStart(2, '0');
    serviceModalTitle.textContent = service.name;
    serviceModalDesc.textContent = service.desc;

    serviceModalWhat.innerHTML = '';
    service.whatWeDo.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      serviceModalWhat.appendChild(li);
    });

    serviceModalIdeal.innerHTML = '';
    service.idealFor.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      serviceModalIdeal.appendChild(li);
    });

    serviceModal.classList.add('is-open');
    serviceModal.setAttribute('aria-hidden', 'false');
    serviceModal.querySelector('.service-modal__scroll').scrollTop = 0;
    body.style.overflow = 'hidden';
  };

  const closeServiceModal = () => {
    if (!serviceModal) return;
    serviceModal.classList.remove('is-open');
    serviceModal.setAttribute('aria-hidden', 'true');
    body.style.overflow = '';
  };

  document.querySelectorAll('.services__item').forEach((item) => {
    item.addEventListener('click', () => openServiceModal(Number(item.getAttribute('data-service'))));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openServiceModal(Number(item.getAttribute('data-service')));
      }
    });
  });

  if (serviceModalClose) serviceModalClose.addEventListener('click', closeServiceModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && serviceModal && serviceModal.classList.contains('is-open')) closeServiceModal();
  });

  /* -----------------------------------------------------
     4. SERVICES HOVER PREVIEW
  ----------------------------------------------------- */
  const servicesPreview = document.getElementById('servicesPreview');
  const serviceItems = document.querySelectorAll('.services__item');

  if (servicesPreview && !isTouchDevice) {
    serviceItems.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        servicesPreview.setAttribute('data-visual', item.getAttribute('data-visual'));
        servicesPreview.classList.add('is-visible');
      });
      item.addEventListener('mouseleave', () => {
        servicesPreview.classList.remove('is-visible');
      });
    });

    window.addEventListener('mousemove', (e) => {
      servicesPreview.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) scale(1)`;
      servicesPreview.style.left = '0px';
      servicesPreview.style.top = '0px';
    }, { passive: true });
  }

  /* -----------------------------------------------------
     5. CUSTOM CURSOR (auto-disabled on touch devices)
  ----------------------------------------------------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  if (isTouchDevice || !cursorDot || !cursorRing) {
    body.classList.add('no-cursor');
  } else {
    let ringX = 0, ringY = 0, targetX = 0, targetY = 0;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      cursorDot.style.transform = `translate(${targetX}px, ${targetY}px) translate(-50%, -50%)`;
    }, { passive: true });

    const animateRing = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    const interactiveSelectors = 'a, button, .work-item__media, .services__item';
    document.querySelectorAll(interactiveSelectors).forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '0.6';
    });
  }

  /* -----------------------------------------------------
     6. SMOOTH ANCHOR SCROLL WITH NAVBAR OFFSET
  ----------------------------------------------------- */
  const navbarHeight = () => navbar.offsetHeight;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight() + 1;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  /* Project filters keep the original project cards and case studies intact. */
  const filterButtons = document.querySelectorAll('.work-filter');
  const projectCards = document.querySelectorAll('.reel-card[data-category]');
  const workEmpty = document.getElementById('homeWorkEmpty');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      let visibleCount = 0;
      projectCards.forEach((card) => {
        card.hidden = filter !== 'all' && !card.dataset.category.split(' ').includes(filter);
        if (!card.hidden) visibleCount += 1;
      });
      if (workEmpty) workEmpty.hidden = visibleCount > 0;
    });
  });

  /* Highlight the visible one-page section in the desktop navigation. */
  const navLinks = document.querySelectorAll('.navbar__links a[href^="#"]');
  const navSections = [...navLinks].map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-current', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    navSections.forEach((section) => navObserver.observe(section));
  }

  /* Email handoff is explicit: no success is reported as a server submission. */
  const enquiryForm = document.getElementById('enquiryForm');
  const enquiryStatus = document.getElementById('enquiryStatus');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!enquiryForm.reportValidity()) return;
      const fields = new FormData(enquiryForm);
      if (fields.get('website')) {
        enquiryStatus.textContent = 'The enquiry could not be prepared. Please contact us by email instead.';
        return;
      }
      const subject = encodeURIComponent(`M3ORA project enquiry — ${fields.get('name')}`);
      const body = encodeURIComponent([
        `Name: ${fields.get('name')}`, `Email: ${fields.get('email')}`,
        `Phone: ${fields.get('phone') || 'Not provided'}`, `Company: ${fields.get('company') || 'Not provided'}`,
        `Service: ${fields.get('service') || 'Not selected'}`, `Budget: ${fields.get('budget') || 'Not specified'}`,
        `Timeline: ${fields.get('timeline') || 'Not specified'}`, '', 'Project details:', fields.get('message')
      ].join('\n'));
      enquiryStatus.textContent = 'Your email app should open with the enquiry ready. Send it there to contact M3ORA.';
      window.location.href = `mailto:ankitstockvibe@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  const feedbackForm = document.getElementById('clientFeedbackForm');
  if (feedbackForm) {
    const ratingField = feedbackForm.elements.rating;
    const ratingButtons = [...feedbackForm.querySelectorAll('[data-rating]')];
    const status = document.getElementById('feedbackStatus');
    const reviewStage = document.getElementById('reviewStage');
    const reviewPosition = document.getElementById('reviewPosition');
    const supabase = window.M3ORA_SUPABASE || {};
    let reviews = [];
    let activeReview = 0;
    let reviewTimer;

    const showReview = (index) => {
      if (!reviewStage || !reviews.length) return;
      activeReview = (index + reviews.length) % reviews.length;
      const review = reviews[activeReview];
      const card = document.createElement('article');
      card.className = 'review-card';
      const top = document.createElement('div');
      top.className = 'review-card__top';
      const stars = document.createElement('span');
      stars.className = 'review-card__rating';
      stars.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      stars.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;
      const count = document.createElement('span');
      count.className = 'review-card__count';
      count.textContent = `${String(activeReview + 1).padStart(2, '0')} / ${String(reviews.length).padStart(2, '0')}`;
      top.append(stars, count);
      card.append(top);
      if (review.feedback) {
        const quote = document.createElement('p');
        quote.className = 'review-card__quote';
        quote.textContent = `“${review.feedback}”`;
        card.append(quote);
      } else {
        const quote = document.createElement('p');
        quote.className = 'review-card__quote';
        quote.textContent = 'A client rated their M3ORA experience.';
        card.append(quote);
      }
      const person = document.createElement('div');
      person.className = 'review-card__person';
      const avatar = document.createElement('span');
      avatar.className = 'review-card__avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = (review.name || 'M').trim().slice(0, 1).toUpperCase();
      const details = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'review-card__name';
      name.textContent = review.name || 'M3ORA Client';
      details.append(name);
      if (review.project) {
        const project = document.createElement('p');
        project.className = 'review-card__project';
        project.textContent = review.project;
        details.append(project);
      }
      person.append(avatar, details);
      card.append(person);
      reviewStage.replaceChildren(card);
      if (reviewPosition) reviewPosition.textContent = `Client story ${activeReview + 1} of ${reviews.length}`;
    };

    const loadReviews = async () => {
      if (!supabase.url || !supabase.anonKey || supabase.url.includes('YOUR_')) {
        if (reviewPosition) reviewPosition.textContent = 'Connect Supabase to load client reviews';
        return;
      }
      try {
        const endpoint = `${supabase.url.replace(/\/$/, '')}/rest/v1/m3ora_reviews?select=id,rating,name,project,feedback,created_at&public_approval=eq.true&order=created_at.desc&limit=30`;
        const response = await fetch(endpoint, { headers: { apikey: supabase.anonKey, Authorization: `Bearer ${supabase.anonKey}` } });
        if (!response.ok) throw new Error(`Review loading failed (${response.status})`);
        reviews = await response.json();
        if (!reviews.length) {
          if (reviewPosition) reviewPosition.textContent = 'Be the first to share a client story';
          return;
        }
        showReview(0);
        if (reviews.length > 1) reviewTimer = window.setInterval(() => showReview(activeReview + 1), 6500);
      } catch (error) {
        console.error('Could not load M3ORA reviews:', error);
        if (reviewPosition) reviewPosition.textContent = 'Client reviews are temporarily unavailable';
      }
    };

    document.getElementById('reviewPrev')?.addEventListener('click', () => showReview(activeReview - 1));
    document.getElementById('reviewNext')?.addEventListener('click', () => showReview(activeReview + 1));
    loadReviews();

    ratingButtons.forEach((button) => button.addEventListener('click', () => {
      const rating = Number(button.dataset.rating);
      ratingField.value = String(rating);
      ratingButtons.forEach((star) => {
        const selected = Number(star.dataset.rating) <= rating;
        star.classList.toggle('is-selected', selected);
        star.setAttribute('aria-pressed', String(Number(star.dataset.rating) === rating));
      });
      status.textContent = `${rating} out of 5 stars selected. Add a note if you'd like, then send your rating.`;
    }));
    feedbackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const rating = Number(ratingField.value);
      if (!rating || rating < 1 || rating > 5) {
        status.textContent = 'Please choose a star rating before sending your feedback.';
        ratingButtons[0].focus();
        return;
      }
      const values = new FormData(feedbackForm);
      if (!values.get('publicApproval')) {
        status.textContent = 'Please approve public display of your review before submitting.';
        feedbackForm.elements.publicApproval.focus();
        return;
      }
      if (!supabase.url || !supabase.anonKey || supabase.url.includes('YOUR_')) {
        status.textContent = 'Supabase is not connected yet. Add the project URL and anon key to supabase-config.js.';
        return;
      }
      const submitButton = feedbackForm.querySelector('[type="submit"]');
      submitButton.disabled = true;
      status.textContent = 'Sending your rating…';
      const review = {
        rating,
        name: String(values.get('name') || '').trim().slice(0, 80) || 'M3ORA Client',
        project: String(values.get('project') || '').trim().slice(0, 100),
        feedback: String(values.get('feedback') || '').trim().slice(0, 1000),
        public_approval: true
      };
      fetch(`${supabase.url.replace(/\/$/, '')}/rest/v1/m3ora_reviews`, {
        method: 'POST',
        headers: { apikey: supabase.anonKey, Authorization: `Bearer ${supabase.anonKey}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify(review)
      }).then((response) => {
        if (!response.ok) throw new Error(`Review submission failed (${response.status})`);
        return response.json();
      }).then((saved) => {
        reviews.unshift(saved[0] || review);
        showReview(0);
        feedbackForm.reset();
        ratingField.value = '';
        ratingButtons.forEach((star) => { star.classList.remove('is-selected'); star.setAttribute('aria-pressed', 'false'); });
        status.textContent = 'Thanks for sharing your experience. Your review is now showing on the M3ORA website.';
        if (reviews.length > 1) {
          window.clearInterval(reviewTimer);
          reviewTimer = window.setInterval(() => showReview(activeReview + 1), 6500);
        }
      }).catch((error) => {
        console.error('Could not submit M3ORA review:', error);
        status.textContent = 'We could not save your review right now. Please try again in a moment.';
      }).finally(() => { submitButton.disabled = false; });
    });
  }

  const showreel = document.getElementById('showreelVideo');
  const showreelSource = 'portfolio/video/ankit_yt.mp4';
  if (showreel) {
    const showreelStage = showreel.closest('.showreel__stage');
    const placeholderText = showreelStage?.querySelector('.showreel__placeholder p');
    let showreelRequested = false;
    const requestShowreel = () => {
      if (showreelRequested) return;
      showreelRequested = true;
      showreel.src = showreelSource;
      showreel.load();
    };
    showreel.addEventListener('loadeddata', () => showreelStage?.classList.add('has-video'));
    showreel.addEventListener('error', () => {
      showreelStage?.classList.remove('has-video');
      if (placeholderText) placeholderText.textContent = 'Showreel unavailable. Check portfolio/video/ankit_yt.mp4';
    });
    if (prefersReducedMotion) showreel.autoplay = false;
    if ('IntersectionObserver' in window) {
      const showreelObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            requestShowreel();
            if (!prefersReducedMotion) showreel.play().catch(() => {});
          } else showreel.pause();
        });
      }, { rootMargin: '160px 0px', threshold: .15 });
      if (showreelStage) showreelObserver.observe(showreelStage);
      else requestShowreel();
    } else requestShowreel();
  }

  /* Persistent WhatsApp and call actions for quick contact. */
  if (!document.getElementById('quickContact')) {
    const quickContact = document.createElement('div');
    quickContact.className = 'quick-contact';
    quickContact.id = 'quickContact';
    quickContact.setAttribute('aria-label', 'Quick contact options');
    quickContact.innerHTML = `
      <a class="quick-contact__button quick-contact__button--whatsapp" href="https://wa.me/918434959801?text=Hello%20M3ORA%2C%20I%27d%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer" aria-label="Chat with M3ORA on WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.25a12.1 12.1 0 0 0-10.4 18.3L4 28l6.7-1.7A12.1 12.1 0 1 0 16 3.25Z"/><path d="M11.1 9.4c-.3-.5-.6-.5-.9-.5h-.8c-.3 0-.7.2-.9.5-.3.4-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.3 3.8 5.8 5.1 2.9 1.1 3.5.8 4.2.8.6-.1 2-.8 2.3-1.6s.3-1.5.2-1.6c-.2-.2-.5-.3-1.3-.7-.7-.4-1.3-.7-1.5-.7-.2-.1-.4-.1-.6.2-.2.4-.6.8-.8 1-.1.2-.3.2-.7 0-.4-.2-1.6-.6-3.1-1.9-1.1-1-1.8-2.2-2-2.6-.2-.4 0-.5.2-.7l.6-.6c.2-.2.3-.3.4-.5.1-.2.1-.4 0-.6s-.7-1.7-1-2.3Z"/></svg>
        <span>WhatsApp</span>
      </a>
      <a class="quick-contact__button quick-contact__button--call" href="tel:+918434959801" aria-label="Call M3ORA at 84349 59801">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5 9.7 3l2 4.5-2.1 1.8a15 15 0 0 0 5.1 5.1l1.8-2.1 4.5 2-.5 2.7a2 2 0 0 1-2 1.6A15.5 15.5 0 0 1 4.8 5.5a2 2 0 0 1 2.2-2Z"/></svg>
        <span>Call 84349 59801</span>
      </a>`;
    document.body.append(quickContact);
  }

  /* Quick enquiry drawer: prepares a real email draft without claiming server delivery. */
  const drawer = document.createElement('div');
  drawer.className = 'enquiry-drawer';
  drawer.hidden = true;
  drawer.innerHTML = `
    <button class="enquiry-drawer__backdrop" type="button" aria-label="Close enquiry form"></button>
    <section class="enquiry-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawerTitle" tabindex="-1">
      <button class="enquiry-drawer__close" type="button" aria-label="Close enquiry form">&times;</button>
      <p class="enquiry-drawer__eyebrow">Let's work together</p>
      <h2 id="drawerTitle">Let's talk about your project.</h2>
      <p class="enquiry-drawer__intro">Share your requirements and let's find the right creative solution for your business.</p>
      <form class="enquiry-drawer__form">
        <label><span>Your name <b>*</b></span><input name="name" autocomplete="name" required></label>
        <label><span>Email address <b>*</b></span><input name="email" type="email" autocomplete="email" required></label>
        <label><span>Phone number</span><input name="phone" type="tel" autocomplete="tel"></label>
        <label><span>What do you need? <b>*</b></span><select name="service" required><option value="">Select a service</option><option>Branding &amp; Identity</option><option>Digital Marketing</option><option>SEO</option><option>Social Media Marketing</option><option>Google &amp; Meta Ads</option><option>Website Development</option><option>Custom Software</option><option>AI Solutions</option><option>2D Animation</option><option>3D Animation &amp; Visualization</option><option>Motion Graphics</option><option>Video Production &amp; Editing</option><option>UI/UX &amp; Digital Design</option><option>Answer Engine Optimization (AEO)</option><option>Generative Engine Optimization (GEO)</option><option>Multiple Services</option><option>Other</option></select></label>
        <label class="enquiry-drawer__honeypot">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <p class="enquiry-drawer__status" aria-live="polite">Submitting opens your email app so you can send the enquiry.</p>
        <button class="enquiry-drawer__submit" type="submit">Send Enquiry <span aria-hidden="true">&#8599;</span></button>
      </form>
    </section>`;
  document.body.append(drawer);
  const panel = drawer.querySelector('.enquiry-drawer__panel');
  const closeDrawer = () => {
    if (drawer.hidden) return;
    drawer.classList.remove('is-open');
    document.body.classList.remove('has-enquiry-drawer');
    window.setTimeout(() => { drawer.hidden = true; }, 260);
    drawer.returnFocus?.focus();
  };
  const openDrawer = (trigger) => {
    drawer.returnFocus = trigger.closest('.mobile-menu') ? burgerBtn : trigger;
    drawer.hidden = false;
    document.body.classList.add('has-enquiry-drawer');
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    window.setTimeout(() => drawer.querySelector('input[name="name"]').focus(), 80);
  };
  document.querySelectorAll('.navbar__cta,.mobile-menu__cta,.footer__talk,.final-cta__btn,a[href="contact.html#enquiry"]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      if (document.getElementById('mobileMenu')?.classList.contains('is-open')) closeMenu();
      openDrawer(trigger);
    });
  });
  drawer.querySelectorAll('.enquiry-drawer__close,.enquiry-drawer__backdrop').forEach((button) => button.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', (event) => {
    if (drawer.hidden) return;
    if (event.key === 'Escape') { closeDrawer(); return; }
    if (event.key === 'Tab') {
      const focusable = [...panel.querySelectorAll('button,input,select')].filter((item) => !item.closest('[hidden]'));
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  drawer.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    if (values.get('website')) return;
    const subject = encodeURIComponent(`M3ORA project enquiry — ${values.get('name')}`);
    const body = encodeURIComponent([`Name: ${values.get('name')}`, `Email: ${values.get('email')}`, `Phone: ${values.get('phone') || 'Not provided'}`, `Service: ${values.get('service')}`, '', 'Project details: please reply to this email with your brief.'].join('\n'));
    drawer.querySelector('.enquiry-drawer__status').textContent = 'Your email app should open with the enquiry ready. Send it there to contact M3ORA.';
    window.location.href = `mailto:ankitstockvibe@gmail.com?subject=${subject}&body=${body}`;
  });

  const year = document.getElementById('copyrightYear');
  if (year) year.textContent = new Date().getFullYear();

  const scrollTop = document.getElementById('scrollTop');
  if (scrollTop) {
    window.addEventListener('scroll', () => scrollTop.classList.toggle('is-visible', window.scrollY > 600), { passive: true });
    scrollTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
  }

});
