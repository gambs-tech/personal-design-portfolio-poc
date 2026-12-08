'use strict';

(function () {
  var STORAGE_KEY = 'portfolio-language';
  var TRANSITION_KEY = 'portfolio-transition';
  var DEFAULT_LANG = 'pt-BR';
  var SUPPORTED = ['pt-BR', 'en-US'];

  var translations = {
    'pt-BR': {
      skip: 'Pular para o conteúdo',
      'header.home': 'Página inicial',
      'header.menuOpen': 'Abrir menu',
      'header.menuClose': 'Fechar menu',
      'header.navLabel': 'Principal',
      'header.resume': 'Currículo',
      'nav.contact': 'Contatos',
      'nav.about': 'Sobre mim',
      'nav.projects': 'Projetos',
      'lang.label': 'Idioma do site',
      'lang.pt': 'Português do Brasil',
      'lang.en': 'English (United States)',
      'lang.ptShort': 'PT',
      'lang.enShort': 'EN',
      'lang.changedToPt': 'Idioma alterado para português do Brasil.',
      'lang.changedToEn': 'Language changed to English (United States).',
      'download.started': 'Download iniciado.',
      'media.error': 'Imagem indisponível',
      'meta.home.title': 'Portfólio de Design — Projetos e processos',
      'meta.home.description': 'Portfólio de design com projetos de produto, processos e estudos de caso.',
      'meta.article.title': 'Projeto de Orquestração — Portfólio de Design',
      'meta.article.description': 'Estudo de caso do Projeto de Orquestração: coordenação, clareza e fluxo de trabalho.',
      'home.titleLine1': 'Design para facilitar',
      'home.titleLine2': 'a vida das pessoas.',
      'home.emphasis': 'Mais de dez anos pensando soluções que facilitam a vida das pessoas, geram valor para empresas e constroem produtos marcantes.',
      'home.photoAlt': 'Retrato do designer com um cachorro.',
      'home.clientsLabel': 'Clientes',
      'home.clientsTrack': 'Logos de clientes',
      'home.projectsTitle': 'Projetos selecionados',
      'home.projectsEmpty': 'Projetos em breve. Enquanto isso, vamos conversar?',
      'card1.aria': 'Abrir projeto: Projeto de Orquestração',
      'card1.title': 'Projeto de Orquestração',
      'card1.summary': 'Uma plataforma para coordenar times, fluxos e entregas em um só lugar, reduzindo ruído e dando clareza sobre o que vem a seguir.',
      'card1.cta': 'Saber mais',
      'card1.alt': 'Ilustração de um cachorro sobre fundo amarelo.',
      'card2.aria': 'Abrir projeto: Projeto página de condo',
      'card2.title': 'Projeto página de condo',
      'card2.summary': 'Uma experiência digital para moradores e administradores acompanharem o dia a dia do condomínio com simplicidade.',
      'card2.cta': 'Saber mais',
      'card2.alt': 'Ilustração de um cachorro sobre fundo vermelho.',
      'card3.aria': 'Abrir projeto: Projeto onboarding',
      'card3.title': 'Projeto onboarding',
      'card3.summary': 'Um onboarding guiado que apresenta o produto no ritmo certo e ajuda novas pessoas a chegar ao primeiro valor.',
      'card3.cta': 'Saber mais',
      'card3.alt': 'Ilustração de um cachorro sobre fundo roxo.',
      'footer.line1': 'Feito com amor para',
      'footer.line2': 'ser desenvolvido por IA',
      'article.title': 'Projeto de Orquestração',
      'article.emphasis': 'Uma plataforma para conectar times, fluxos e decisões — e transformar coordenação em clareza.',
      'article.coverAlt': 'Ilustração de personagens correndo diante da marca iFood.',
      'article.intro': 'Orquestração nasceu de uma dor simples: times cresciam, projetos ganhavam camadas e a informação passava a viver em lugares demais. Cada área tinha sua própria visão do que estava acontecendo, e decisões importantes dependiam de reuniões para reconstruir o contexto.',
      'article.challengeTitle': 'O desafio',
      'article.challenge': 'O objetivo era criar um lugar único para acompanhar o trabalho sem transformar a plataforma em mais uma ferramenta burocrática. O produto precisava ser claro para quem executa, útil para quem coordena e flexível o suficiente para diferentes rituais de time.',
      'article.approachTitle': 'Como abordamos',
      'article.approach1': 'Começamos mapeando os momentos em que as pessoas precisavam de contexto: planejar a semana, acompanhar bloqueios, revisar entregas e comunicar decisões. A partir disso, desenhamos uma experiência em camadas, com uma visão geral para orientação e detalhes sob demanda.',
      'article.approach2': 'A interface prioriza sinais simples: o que está em andamento, o que precisa de atenção e quem pode destravar o próximo passo. A navegação foi reduzida ao essencial, e os estados vazios passaram a orientar a primeira ação em vez de apenas informar ausência de dados.',
      'article.outcomeTitle': 'Resultado',
      'article.outcome': 'O resultado é uma experiência que reduz o esforço de coordenação e devolve tempo para o trabalho que importa. A plataforma organiza o fluxo sem engessar o time, e cada tela foi desenhada para responder a uma pergunta concreta.',
      'article.figureAlt': 'Fotografia histórica em preto e branco de soldados hasteando uma bandeira sobre uma cidade em ruínas.',
      'article.figureCaption': 'Registro histórico em preto e branco.',
      'article.error': 'Não foi possível carregar o artigo.',
      'article.retry': 'Tentar novamente'
    },
    'en-US': {
      skip: 'Skip to content',
      'header.home': 'Home',
      'header.menuOpen': 'Open menu',
      'header.menuClose': 'Close menu',
      'header.navLabel': 'Main',
      'header.resume': 'Resume',
      'nav.contact': 'Contact',
      'nav.about': 'About me',
      'nav.projects': 'Projects',
      'lang.label': 'Site language',
      'lang.pt': 'Português do Brasil',
      'lang.en': 'English (United States)',
      'lang.ptShort': 'PT',
      'lang.enShort': 'EN',
      'lang.changedToPt': 'Idioma alterado para português do Brasil.',
      'lang.changedToEn': 'Language changed to English (United States).',
      'download.started': 'Download started.',
      'media.error': 'Image unavailable',
      'meta.home.title': 'Design Portfolio — Projects and process',
      'meta.home.description': 'Design portfolio with product projects, process and case studies.',
      'meta.article.title': 'Orchestration Project — Design Portfolio',
      'meta.article.description': 'Case study of the Orchestration Project: coordination, clarity and workflow.',
      'home.titleLine1': 'Design to make',
      'home.titleLine2': "people's lives easier.",
      'home.emphasis': "More than ten years crafting solutions that make people's lives easier, create value for companies and build memorable products.",
      'home.photoAlt': 'Portrait of the designer with a dog.',
      'home.clientsLabel': 'Clients',
      'home.clientsTrack': 'Client logos',
      'home.projectsTitle': 'Selected projects',
      'home.projectsEmpty': "Projects coming soon. In the meantime, let's talk.",
      'card1.aria': 'Open project: Orchestration Project',
      'card1.title': 'Orchestration Project',
      'card1.summary': 'A platform to coordinate teams, workflows and deliveries in one place, reducing noise and bringing clarity to what comes next.',
      'card1.cta': 'Learn more',
      'card1.alt': 'Illustration of a dog on a yellow background.',
      'card2.aria': 'Open project: Condo page project',
      'card2.title': 'Condo page project',
      'card2.summary': 'A digital experience that helps residents and managers follow the day-to-day of the condominium with simplicity.',
      'card2.cta': 'Learn more',
      'card2.alt': 'Illustration of a dog on a red background.',
      'card3.aria': 'Open project: Onboarding project',
      'card3.title': 'Onboarding project',
      'card3.summary': 'A guided onboarding that introduces the product at the right pace and helps new people reach first value.',
      'card3.cta': 'Learn more',
      'card3.alt': 'Illustration of a dog on a purple background.',
      'footer.line1': 'Made with love to',
      'footer.line2': 'be built by AI',
      'article.title': 'Orchestration Project',
      'article.emphasis': 'A platform to connect teams, workflows and decisions — and turn coordination into clarity.',
      'article.coverAlt': 'Illustration of characters running in front of the iFood brand.',
      'article.intro': 'Orchestration grew from a simple pain point: teams expanded, projects gained layers, and information started living in too many places. Every area had its own view of what was happening, and important decisions depended on meetings to rebuild context.',
      'article.challengeTitle': 'The challenge',
      'article.challenge': 'The goal was to create a single place to follow the work without turning the platform into yet another bureaucratic tool. It had to be clear for people doing the work, useful for coordinators, and flexible enough for different team rituals.',
      'article.approachTitle': 'Our approach',
      'article.approach1': 'We started by mapping the moments when people needed context: planning the week, tracking blockers, reviewing deliveries, and communicating decisions. From there, we designed a layered experience with an overview for orientation and details on demand.',
      'article.approach2': 'The interface prioritizes simple signals: what is in progress, what needs attention, and who can unblock the next step. Navigation was reduced to the essentials, and empty states began to guide the first action instead of merely reporting missing data.',
      'article.outcomeTitle': 'Outcome',
      'article.outcome': 'The result is an experience that reduces coordination effort and gives time back to the work that matters. The platform organizes the flow without making the team rigid, and every screen was designed to answer a concrete question.',
      'article.figureAlt': 'Black-and-white historical photograph of soldiers raising a flag over a ruined city.',
      'article.figureCaption': 'Black-and-white historical record.',
      'article.error': "We couldn't load the article.",
      'article.retry': 'Try again'
    }
  };

  var page = document.body.getAttribute('data-page') || 'home';
  var currentLang = DEFAULT_LANG;
  var status = document.getElementById('lang-status');
  var metaDescription = document.getElementById('meta-description');
  var menuToggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  var header = document.querySelector('.site-header');

  document.documentElement.classList.add('js');

  function normalizeLang(value) {
    if (!value) return null;
    var lower = String(value).toLowerCase();
    if (lower === 'pt' || lower === 'pt-br') return 'pt-BR';
    if (lower === 'en' || lower === 'en-us') return 'en-US';
    return null;
  }

  function readLang() {
    var fromUrl = null;
    try {
      fromUrl = normalizeLang(new URLSearchParams(window.location.search).get('lang'));
    } catch (error) {
      fromUrl = null;
    }
    if (fromUrl) return fromUrl;

    try {
      var stored = normalizeLang(window.localStorage.getItem(STORAGE_KEY));
      if (stored) return stored;
    } catch (error) {
      /* file:// pode bloquear localStorage em alguns navegadores */
    }

    return DEFAULT_LANG;
  }

  function persistLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* fallback silencioso: o parâmetro de URL continua funcionando */
    }

    try {
      var base = window.location.href.split('#')[0].split('?')[0];
      var nextUrl = base + '?lang=' + (lang === 'pt-BR' ? 'pt' : 'en');
      window.history.replaceState(null, '', nextUrl);
    } catch (error) {
      /* file:// antigo pode não permitir history; não quebra a página */
    }
  }

  function t(key, lang) {
    var dictionary = translations[lang || currentLang] || translations[DEFAULT_LANG];
    return dictionary[key] || translations[DEFAULT_LANG][key] || key;
  }

  function applyLanguage(lang, announce, persist) {
    currentLang = SUPPORTED.indexOf(lang) >= 0 ? lang : DEFAULT_LANG;
    var htmlLang = currentLang;
    document.documentElement.lang = htmlLang;
    document.documentElement.setAttribute('data-lang', htmlLang);

    document.querySelectorAll('[data-i18n]').forEach(function (element) {
      element.textContent = t(element.getAttribute('data-i18n'));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (element) {
      element.setAttribute('aria-label', t(element.getAttribute('data-i18n-aria')));
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(function (element) {
      element.setAttribute('alt', t(element.getAttribute('data-i18n-alt')));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(function (element) {
      element.setAttribute('title', t(element.getAttribute('data-i18n-title')));
    });

    document.querySelectorAll('[data-lang-option]').forEach(function (button) {
      var isCurrent = button.getAttribute('data-lang-option') === currentLang;
      button.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    });

    document.title = t(page === 'article' ? 'meta.article.title' : 'meta.home.title');
    if (metaDescription) {
      metaDescription.setAttribute('content', t(page === 'article' ? 'meta.article.description' : 'meta.home.description'));
    }

    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      menuToggle.setAttribute('aria-label', t('header.menuClose'));
    }

    if (announce && status) {
      status.textContent = currentLang === 'en-US' ? t('lang.changedToEn') : t('lang.changedToPt');
    }

    if (persist) persistLang(currentLang);
  }

  function setMenu(open) {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', t(open ? 'header.menuClose' : 'header.menuOpen'));
    nav.classList.toggle('is-open', open);
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  function markImageError(image) {
    var frame = image.closest('.media-frame');
    if (!frame) return;
    frame.classList.add('is-error');
    var fallback = frame.querySelector('.media-fallback');
    if (fallback) fallback.hidden = false;
  }

  function applyPageTransition() {
    var direction = null;
    try {
      direction = window.sessionStorage.getItem(TRANSITION_KEY);
      window.sessionStorage.removeItem(TRANSITION_KEY);
    } catch (error) {
      direction = null;
    }
    if (direction !== 'push-left' && direction !== 'push-right') return;
    document.body.classList.add('page-transition--' + direction);
    window.setTimeout(function () {
      document.body.classList.remove('page-transition--' + direction);
    }, 500);
  }

  currentLang = readLang();
  applyLanguage(currentLang, false, false);
  applyPageTransition();
  onScroll();

  window.addEventListener('scroll', onScroll, { passive: true });

  document.addEventListener('click', function (event) {
    var languageButton = event.target.closest('[data-lang-option]');
    if (languageButton) {
      applyLanguage(languageButton.getAttribute('data-lang-option'), true, true);
      return;
    }

    var retryButton = event.target.closest('[data-retry]');
    if (retryButton) {
      window.location.reload();
      return;
    }

    var downloadLink = event.target.closest('[data-download]');
    if (downloadLink && status) {
      status.textContent = t('download.started');
    }

    var transitionLink = event.target.closest('a[data-transition]');
    if (!transitionLink || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (transitionLink.pathname === window.location.pathname) return;

    try {
      window.sessionStorage.setItem(TRANSITION_KEY, transitionLink.getAttribute('data-transition'));
    } catch (error) {
      /* sem sessionStorage, a navegação continua sem animação */
    }
  });

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      setMenu(false);
    });

    var desktopQuery = window.matchMedia('(min-width: 64rem)');
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', function (event) {
        if (event.matches) setMenu(false);
      });
    }
  }

  document.querySelectorAll('.media-frame img').forEach(function (image) {
    image.addEventListener('error', function () {
      markImageError(image);
    });
    if (image.complete && image.naturalWidth === 0) {
      markImageError(image);
    }
  });
})();
