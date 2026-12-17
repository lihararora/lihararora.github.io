// Both illustrated guides change the diagram and the reader in one tab action.
export function guide({ drawing, groups, sources, stories, showGroup, showHub, showStory }) {
  const root = document.querySelector('.star');
  const controls = document.querySelector('.star-controls');
  const tabs = [...controls.querySelectorAll('[data-mode]')];
  const view = document.querySelector('#reading-view');
  const directory = view.querySelector('.directory');
  const panel = view.querySelector('#panel');
  const content = panel.querySelector('#panel-content');
  const close = panel.querySelector('.panel-close');
  const scrim = document.querySelector('#sheet-scrim');
  const mobile = matchMedia('(max-width:860px)');
  const [primary, bySource, follow] = tabs.map(tab => tab.dataset.mode);
  const rings = primary === 'rings';
  const category = rings ? 'ring' : 'act';
  const source = rings ? 'text' : 'book';
  const highlight = rings ? drawing.highlightRing : drawing.highlightAct;
  const dots = [...root.querySelectorAll('.st-dot')];
  const labels = [...root.querySelectorAll('[data-source]')];
  const byId = new Map(stories.map(s => [s.id, s]));
  let mode, opener;

  function highlightEntry(entry, storyId) {
    highlight(mode === primary && entry ? entry.key : null);
    for (const dot of dots) {
      dot.classList.toggle('sel', dot.dataset.id === storyId);
      if (mode === bySource) {
        dot.classList.toggle('dim', !!entry && byId.get(dot.dataset.id)[source] !== entry.key);
      }
    }
    for (const label of labels) {
      label.classList.toggle('active', mode === bySource && label.dataset.source === entry?.key);
    }
  }

  function leavePanel() {
    drawing.stop();
    panel.classList.remove('open');
    scrim.hidden = true;
    if (mode !== follow) {
      panel.classList.remove('reading');
      highlightEntry(null);
    }
  }

  function dismiss() {
    const target = opener;
    if (mode === follow && !mobile.matches) {
      activate(primary);
      tabs[0].focus({ preventScroll:true });
      return;
    }
    leavePanel();
    if (target?.isConnected) target.focus({ preventScroll:true });
  }

  function present(automatic = false) {
    if (!automatic && document.activeElement !== document.body && !panel.contains(document.activeElement)) {
      opener = document.activeElement;
    }
    panel.classList.add('reading');
    panel.scrollTop = 0;
    if (automatic) return;
    panel.classList.toggle('open', mobile.matches);
    scrim.hidden = !mobile.matches;
    close.focus({ preventScroll:true });
  }

  function entryList() {
    const first = mode === primary;
    const entries = first ? groups : sources;
    directory.innerHTML = `<div class="entry-list ${first ? category : 'source'}-index">
      ${entries.map((entry, i) => {
        const count = stories.filter(s => s[first ? category : source] === entry.key).length;
        const mark = first ? (rings ? i+1 : entry.syl) : String(i+1).padStart(2,'0');
        return `<button type="button" class="entry" style="--tone:${entry.color}">
          <span class="number ${first && !rings ? 'deva' : ''}">${mark}</span>
          <span class="entry-title">${first ? entry.act || entry.name : entry.short}</span>
          ${first && !rings ? `<span class="element">${entry.name} · ${entry.el}</span>` : ''}
          <span class="amount">${count} ${count===1 ? 'story' : 'stories'}</span>
          <span class="dir-arrow" aria-hidden="true">↗</span>
        </button>`;
      }).join('')}</div>
      <div class="guide-footer"><button type="button" class="about-art">How to read the ${rings?'yantra':'star'}</button>
      <a href="#${rings?'outer':'na'}">Start reading ↓</a></div>`;
    directory.scrollTop = 0;
    directory.querySelector('.about-art').onclick = about;
    directory.querySelectorAll('.entry').forEach((button, i) => {
      button.onclick = () => first ? group(entries[i]) : openSource(entries[i]);
    });
  }

  function openSource(entry) {
    const list = stories.filter(s => s[source] === entry.key);
    highlightEntry(entry);
    content.innerHTML = `<div class="panel-act"><p class="eyebrow">Source ${sources.indexOf(entry)+1} of ${sources.length}</p>
      <h2>${entry.name}</h2><p>${entry.about}</p>
      <ol class="pa-list">${list.map(s => `<li><button type="button" data-id="${s.id}">
        <i style="background:${entry.color}"></i>${s.title}<span>↗</span></button></li>`).join('')}</ol></div>`;
    present();
  }

  function group(entry) {
    if (mode !== primary || root.classList.contains('intro')) activate(primary);
    highlightEntry(entry);
    showGroup(entry);
    present();
  }

  function about() {
    if (mode === follow || root.classList.contains('intro')) activate(primary);
    highlightEntry(null);
    showHub();
    present();
  }

  function story(id, { thread = false } = {}) {
    const s = byId.get(id);
    if (!s) return;
    // Selecting a light outside the guided sequence exits playback before rendering it.
    if (!thread && (mode === follow || root.classList.contains('intro'))) activate(primary);
    const listScroll = content.querySelector('.pa-list') ? panel.scrollTop : null;
    content.replaceChildren();
    if (!thread) {
      const fromSource = mode === bySource;
      const parentEntry = fromSource ? sources.find(e => e.key === s[source]) : groups.find(e => e.key === s[category]);
      highlightEntry(parentEntry, id);
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'panel-back';
      const label = fromSource ? parentEntry.short :
        rings ? `Ring ${parentEntry.key} · ${parentEntry.name}` : `${parentEntry.syl} ${parentEntry.act}`;
      back.textContent = '‹ ' + label;
      back.onclick = () => {
        if (fromSource) openSource(parentEntry);
        else group(parentEntry);
        const last = content.querySelector(`[data-id="${CSS.escape(id)}"]`);
        last?.focus({ preventScroll:true });
        if (listScroll !== null) panel.scrollTop = listScroll;
        else if (last) panel.scrollTop = Math.max(0, last.getBoundingClientRect().top - panel.getBoundingClientRect().top - panel.clientHeight / 2);
      };
      content.append(back);
    }
    showStory(s);
    present(thread);
  }

  function activate(next) {
    leavePanel();
    mode = next;
    panel.classList.remove('reading');
    content.replaceChildren();
    tabs.forEach(tab => {
      const active = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) view.setAttribute('aria-labelledby',tab.id);
    });
    root.querySelectorAll('.st-node,.yv-ring').forEach(el => {
      el.setAttribute('tabindex', mode === bySource ? '-1' : '0');
      el.setAttribute('aria-hidden', String(mode === bySource));
    });
    labels.forEach(el => {
      el.setAttribute('tabindex', mode === bySource ? '0' : '-1');
      el.setAttribute('aria-hidden', String(mode !== bySource));
    });
    if (mode === follow) {
      directory.innerHTML = '<button type="button" class="read-step">Read this story <span>→</span></button>';
      directory.querySelector('button').onclick = () => { drawing.stop(); present(); };
    } else {
      entryList();
    }
    // In follow mode this also renders the first story synchronously.
    drawing.setMode(mode);
  }

  close.onclick = scrim.onclick = dismiss;
  content.addEventListener('click', e => {
    const item = e.target.closest('[data-id]');
    if (item) drawing.select(item.dataset.id);
    if (e.target.closest('a[href^="#"]')) leavePanel();
    if (e.target.closest('.replay')) {
      activate(primary);
      document.querySelector('.hero').scrollIntoView({ block:'start', behavior:'instant' });
      drawing.intro();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains(mobile.matches ? 'open' : 'reading')) dismiss();
  });
  // The numbered mobile markers match the full names in the list below the diagram.
  function labelSources() {
    labels.forEach((el,i) => {
      el.textContent = mobile.matches ? String(i+1).padStart(2, '0') : sources[i].short;
      el.setAttribute('aria-label',sources[i].name);
    });
  }
  labelSources();
  mobile.addEventListener('change', labelSources);
  labels.forEach(el => {
    el.setAttribute('role','button');
    const open = () => openSource(sources.find(s => s.key === el.dataset.source));
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });
  tabs.forEach((tab, i) => {
    tab.id = 'tab-' + tab.dataset.mode;
    tab.setAttribute('aria-controls', view.id);
    tab.addEventListener('click', () => {
      activate(tab.dataset.mode);
      // On short phones, keep the first results in sight along with the tabs.
      if (mobile.matches && tab.getBoundingClientRect().bottom > innerHeight - 135) {
        tab.parentElement.scrollIntoView({ block:'nearest', behavior:'instant' });
      }
    });
    tab.addEventListener('keydown', e => {
      const dest = { ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1 }[e.key];
      if (dest == null) return;
      e.preventDefault();
      const next = tabs[(dest + tabs.length) % tabs.length];
      next.focus({ preventScroll:true });
      next.click();
    });
  });
  mobile.addEventListener('change', leavePanel);
  activate(primary);
  return { story, group, about, leavePanel };
}
