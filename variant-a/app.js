(() => {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  /* Mobile navigation */
  const navToggle = doc.querySelector('.nav-toggle');
  const mobileNav = doc.getElementById('mobile-nav');

  if (navToggle && mobileNav) {
    const setNav = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      mobileNav.hidden = !open;
    };

    navToggle.addEventListener('click', () => {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNav(false);
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        navToggle.focus();
      }
    });

    doc.addEventListener('click', (event) => {
      if (navToggle.getAttribute('aria-expanded') === 'true' && !mobileNav.contains(event.target) && !navToggle.contains(event.target)) {
        setNav(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && navToggle.getAttribute('aria-expanded') === 'true') setNav(false);
    });
  }

  /* Menu tabs */
  doc.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    const select = root.querySelector('[data-menu-select]');
    if (!tabs.length) return;

    const activate = (tab, focusTab = false) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        item.classList.toggle('is-active', selected);
      });

      panels.forEach((panel) => {
        const selected = panel.id === tab.getAttribute('aria-controls');
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
      });

      if (select) select.value = tab.dataset.category;
      if (focusTab) tab.focus();
    };

    root.classList.add('tabs-ready');

    if (select) {
      select.addEventListener('change', () => {
        const tab = tabs.find((item) => item.dataset.category === select.value);
        if (tab) activate(tab);
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));

      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = tabs[(index + 1) % tabs.length];
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];

        if (next) {
          event.preventDefault();
          activate(next, true);
          next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });
    });

    // На узких экранах вместо вкладок выпадающий список: открываем короткую категорию по умолчанию.
    const compactDefault = root.dataset.defaultCompact;
    const compactTab = window.matchMedia('(max-width: 1280px)').matches && compactDefault
      ? tabs.find((tab) => tab.dataset.category === compactDefault)
      : null;
    const initial = compactTab || tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0];
    activate(initial);

    doc.querySelectorAll('[data-category]:not([role="tab"])').forEach((link) => {
      link.addEventListener('click', (event) => {
        const tab = tabs.find((item) => item.dataset.category === link.dataset.category);
        if (!tab) return;

        event.preventDefault();
        activate(tab);
        doc.getElementById('menu').scrollIntoView({ behavior: scrollBehavior, block: 'start' });
        history.replaceState(null, '', '#menu');
      });
    });
  });

  /* Yandex map */
  const BRANCHES = [
    {
      id: '01',
      title: 'Университетский пер., 123',
      hours: 'пн–пт 08:00–20:00<br>сб–вс 09:00–19:00',
      phoneLabel: '+7 952 564 44 00',
      phoneHref: 'tel:+79525644400',
      route: 'https://yandex.ru/maps/?rtext=~47.231044,39.724983&rtt=auto',
      coords: [47.231044, 39.724983],
      pin: [ '#b85c2e', '#fbf7f1', '#fbf7f1', '#b85c2e' ]
    },
    {
      id: '02',
      title: 'ул. Мечникова, 128',
      hours: 'пн–пт 08:00–20:00<br>сб–вс 09:00–20:00',
      phoneLabel: '+7 951 506 84 00',
      phoneHref: 'tel:+79515068400',
      route: 'https://yandex.ru/maps/?rtext=~47.237966,39.696507&rtt=auto',
      coords: [47.237966, 39.696507],
      pin: [ '#5c6b4a', '#fbf7f1', '#fbf7f1', '#5c6b4a' ]
    }
  ];

  const mapShell = doc.querySelector('.map-shell');
  const mapEl = doc.getElementById('map');

  const showMapFallback = () => {
    if (!mapShell) return;
    mapShell.classList.add('is-error');
    const fallback = mapShell.querySelector('.map-fallback');
    if (fallback) fallback.hidden = false;
    delete mapEl?.dataset.ready;
  };

  const pinImage = (label, fill, stroke, inner, text) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="46" height="58" viewBox="0 0 46 58">
      <path d="M23 2C11.4 2 2 11.2 2 22.6C2 37.9 23 56 23 56S44 37.9 44 22.6C44 11.2 34.6 2 23 2Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="23" cy="22.6" r="14" fill="${inner}"/>
      <text x="23" y="28.2" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="${text}">${label}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };

  const initMap = () => {
    if (!mapEl || !window.ymaps) {
      showMapFallback();
      return;
    }

    let ready = false;
    const timer = window.setTimeout(() => {
      if (!ready) showMapFallback();
    }, 15000);

    window.ymaps.ready(() => {
      ready = true;
      window.clearTimeout(timer);

      try {
        const map = new window.ymaps.Map(mapEl, {
          center: [47.234505, 39.710745],
          zoom: 14,
          controls: ['zoomControl']
        }, {
          suppressMapOpenBlock: true,
          yandexMapDisablePoiInteractivity: true
        });

        map.behaviors.disable('scrollZoom');

        BRANCHES.forEach((branch, index) => {
          const [fill, stroke, inner, text] = branch.pin;
          const placemark = new window.ymaps.Placemark(branch.coords, {
            hintContent: `Cofferia — ${branch.title}`,
            balloonContentBody:
              `<div class="map-popup">
                <span class="map-popup__eyebrow">Cofferia · ${branch.id}</span>
                <strong class="map-popup__title">${branch.title}</strong>
                <span class="map-popup__hours">${branch.hours}</span>
                <div class="map-popup__links">
                  <a href="${branch.phoneHref}">${branch.phoneLabel}</a>
                  <a href="${branch.route}" target="_blank" rel="noopener">Маршрут ↗</a>
                </div>
              </div>`
          }, {
            iconLayout: 'default#image',
            iconImageHref: pinImage(String(index + 1), fill, stroke, inner, text),
            iconImageSize: [46, 58],
            iconImageOffset: [-23, -58],
            hideIconOnBalloonOpen: false,
            balloonOffset: [0, -50]
          });
          map.geoObjects.add(placemark);
        });

        const fitMap = () => {
          const bounds = map.geoObjects.getBounds();
          if (bounds) {
            map.setBounds(bounds, {
              checkZoomRange: true,
              zoomMargin: window.innerWidth < 640 ? 26 : 56,
              duration: reduceMotion ? 0 : 250
            });
          }
        };

        fitMap();
        mapEl.dataset.ready = 'true';

        let resizeTimer;
        window.addEventListener('resize', () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(() => {
            map.container.fitToViewport();
            fitMap();
          }, 200);
        });
      } catch (error) {
        showMapFallback();
      }
    });
  };

  initMap();
})();
