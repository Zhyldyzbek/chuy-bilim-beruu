/* Информатика курсу: taryh/js/40-teaching-guide.js файлынан build_inf.py менен түзүлгөн. Түздөн-түз оңдобоңуз. */
/* Түпнуска скрипттен көчүрүлгөн (40-teaching-guide.js). */
function openTeachingGuide(trigger) {
  document.getElementById('teachingGuide').dispatchEvent(new CustomEvent('guide:open', {detail:trigger}));
}

(() => {
  const guide = document.getElementById('teachingGuide');
  const content = JSON.parse(document.getElementById('teachingGuideData').textContent);
  const title = document.getElementById('teachingGuideTitle');
  const close = document.getElementById('teachingGuideClose');
  const tablist = document.getElementById('teachingGuideTabs');
  const copy = () => content[courseLanguage()];
  let returnFocus = null;

  function element(tag, text = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function renderPanel(panel, topic) {
    const language = copy();
    const data = language.panels[topic];
    panel.replaceChildren();
    if (data.record) panel.append(element('p', data.record, 'guide-record'));
    panel.append(element('h3', data.heading, 'guide-heading'), element('p', data.lead, 'guide-lead'));
    if (data.cardsTitle) panel.append(element('h4', data.cardsTitle, 'guide-section-title'));

    const compact = topic === 3;
    const grid = element('div', '', compact ? 'guide-grid guide-methods' : 'guide-grid');
    data.cards.forEach(card => {
      const article = element(compact ? 'details' : 'article', '', 'guide-card');
      const heading = compact ? 'summary' : (data.cardsTitle ? 'h5' : 'h4');
      article.append(element(heading, card.title), element('p', card.body));
      if (card.task) {
        const examples = element('dl', '', 'guide-examples');
        examples.append(element('dt', language.example), element('dd', card.task),
          element('dt', language.assessment), element('dd', card.check));
        article.append(examples);
      }
      if (card.source) {
        const reference = data.references[card.source];
        article.append(element('footer', `${reference.author} · ${data.pageLabel} ${card.pages}`, 'guide-citation'));
      }
      grid.append(article);
    });
    panel.append(grid);

    if (data.note) {
      const note = element('aside', '', 'guide-note');
      note.append(element('h4', data.noteTitle), element('p', data.note));
      panel.append(note);
    }

    const sources = element('section', '', 'guide-sources');
    const list = element('ul');
    (data.links ?? []).forEach(source => {
      const item = element('li');
      const link = element('a', source.label);
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      item.append(link);
      list.append(item);
    });
    for (const reference of Object.values(data.references ?? {})) {
      const item = element('li');
      item.append(`${reference.author}. `, element('cite', reference.title), `. ${reference.edition}`);
      list.append(item);
    }
    sources.append(element('h4', data.referencesTitle ?? language.sources), list);
    panel.append(sources);
  }

  function bindGuideTabs(list, panels, topics, afterSelect = () => {}) {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    let active = 0;

    function select(index) {
      active = index;
      tabs.forEach((tab, position) => {
        const selected = position === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[position].hidden = !selected;
      });
      renderPanel(panels[active], topics[active]);
      afterSelect();
    }

    tabs.forEach((tab, index) => {
      tab.onclick = () => select(index);
      tab.onkeydown = event => {
        const next = {
          ArrowRight:(index + 1) % tabs.length,
          ArrowLeft:(index + tabs.length - 1) % tabs.length,
          Home:0,
          End:tabs.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next);
        tabs[next].focus();
      };
    });

    return {
      select,
      updateLanguage(render = false) {
        const language = copy();
        list.setAttribute('aria-label', language.tabsLabel);
        tabs.forEach((tab, index) => { tab.textContent = language.panels[topics[index]].tab; });
        if (render) renderPanel(panels[active], topics[active]);
      },
      clear() { panels.forEach(panel => panel.replaceChildren()); },
    };
  }

  function inlineGuide(host, topics) {
    const list = element('div', '', 'guide-tabs');
    list.setAttribute('role', 'tablist');
    host.append(list);
    const panels = topics.map((topic, index) => {
      const tab = element('button');
      const panel = element('section', '', 'guide-panel');
      tab.id = host.id + '-tab-' + index;
      panel.id = host.id + '-panel-' + index;
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      list.append(tab);
      host.append(panel);
      return panel;
    });
    const instance = bindGuideTabs(list, panels, topics);
    instance.select(0);
    return instance;
  }

  const dialogTabs = bindGuideTabs(tablist, [...guide.querySelectorAll('[role=tabpanel]')], [0, 1, 2, 3],
    () => { guide.scrollTop = 0; });
  const standards = inlineGuide($('standardsGuide'), [0, 1]);
  const methodology = inlineGuide($('methodologyGuide'), [3, 2]);

  function updateLanguage() {
    const language = copy();
    title.textContent = language.title;
    close.setAttribute('aria-label', language.close);
    dialogTabs.updateLanguage(guide.open);
    standards.updateLanguage(true);
    methodology.updateLanguage(true);
  }

  close.onclick = () => guide.close();
  guide.addEventListener('guide:open', event => {
    if (!user || guide.open) return;
    returnFocus = event.detail;
    dialogTabs.select(0);
    guide.showModal();
    title.focus();
  });
  guide.addEventListener('close', () => {
    returnFocus?.focus();
    returnFocus = null;
  });
  document.addEventListener('history:logout', () => {
    if (guide.open) guide.close();
    dialogTabs.clear();
  });
  document.addEventListener('history:language', updateLanguage);
  updateLanguage();
})();
