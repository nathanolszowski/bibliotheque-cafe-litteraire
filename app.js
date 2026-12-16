const MONTHS_ORDER = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const MONTHS_SHORT = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
const MAX_RESULTS = 40;

// Vitesse d'un bon lecteur moyen : environ 250 mots par minute, soit 50 pages de roman à l'heure.
// Une BD ou un manga se lit à peu près deux fois plus vite.
const PAGES_PER_HOUR = { text: 50, comic: 100 };

// Une comparaison différente par année, à partir de 2023 (durées moyennes en heures)
const EQUIVALENTS = [
  { hours: 8, one: 'nuit de sommeil', many: 'nuits de sommeil' },
  { hours: 14, one: 'vol Paris–Tokyo', many: 'vols Paris–Tokyo' },
  { hours: 4.5, one: 'marathon couru', many: 'marathons courus' },
  { hours: 2, one: 'film', many: 'films' },
  { hours: 3, one: 'partie de pétanque', many: 'parties de pétanque' },
  { hours: 3, one: 'trajet Paris–Marseille en TGV', many: 'trajets Paris–Marseille en TGV' }
];
const FIRST_YEAR = 2023;

// Messages affichés pour les mois sans bilan ({mois} est remplacé par le mois et l'année)
const MOUSE_MESSAGES = [
  "Des souris ont rongé les pages de {mois}. Elles ont trouvé l'intrigue délicieuse.",
  "Il ne reste que des miettes : la souris bibliothécaire a dévoré {mois} jusqu'à la dernière virgule.",
  "Les souris ont tenu leur propre café littéraire avec les pages de {mois}. Compte rendu : « croustillant ».",
  "Page introuvable. Une souris, interrogée, nie les faits la bouche pleine de {mois}.",
  "Les pages de {mois} ont été grignotées. Le coupable a laissé un avis : 5 fromages sur 5."
];
let lastMessage = -1;

// Août : pas de séance, ce sont les vacances
const HOLIDAY_MONTH = 'Août';
const HOLIDAY_MESSAGE = "Le café est fermé en août {annee}, les lecteurs sont à la plage. Les souris aussi : elles ne supportent pas le sable entre les pages.";

const $ = id => document.getElementById(id);

// Comparaison sans casse ni accents : "camus" trouve "Camus", "emile" trouve "Émile"
const normalize = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, "'").toLowerCase();

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

// Ordre chronologique : sert à la navigation "précédente / suivante"
const sessions = [...window.SESSIONS].sort(
  (a, b) => a.year - b.year || MONTHS_ORDER.indexOf(a.month) - MONTHS_ORDER.indexOf(b.month)
);
sessions.forEach(s => {
  s.id = `${s.year}-${String(MONTHS_ORDER.indexOf(s.month) + 1).padStart(2, '0')}`;
});

let currentIndex = 0;
let lastFocus = null;

// Toutes les entrées d'une séance, avec leur provenance
function entries(session) {
  return [
    ...session.books.map(b => ({ title: b.title, author: b.author, origin: '' })),
    ...(session.club || []).map(([title, author]) => ({ title, author, origin: 'Complément du club' })),
    ...(session.bestsellers || []).map(([title, author]) => ({ title, author, origin: 'Best-sellers' }))
  ];
}

function matchesEntry(entry, query) {
  return normalize(`${entry.title} ${entry.author}`).includes(query);
}

function matchesSession(session, query) {
  return normalize(`${session.theme} ${session.month} ${session.year}`).includes(query) ||
    entries(session).some(e => matchesEntry(e, query));
}

const formatNumber = n => n.toLocaleString('fr-FR');

function formatDuration(hours) {
  const minutes = Math.round(hours * 60);
  if (minutes < 60) return `${minutes} min`;
  if (hours >= 20) return `${formatNumber(Math.round(hours))} h`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

const metaOf = ({ title, author }) => window.BOOK_META[`${title}|${author}`];
const hoursOf = meta => meta.pages / (meta.comic ? PAGES_PER_HOUR.comic : PAGES_PER_HOUR.text);

// "345 films" ; rien si le temps de lecture n'atteint pas une unité
function equivalence(year, hours) {
  const e = EQUIVALENTS[(year - FIRST_YEAR) % EQUIVALENTS.length];
  const n = Math.round(hours / e.hours);
  return n >= 1 ? `${formatNumber(n)} ${n > 1 ? e.many : e.one}` : '';
}

// Pages et temps de lecture des seuls livres présentés (ni best-sellers, ni compléments du club)
function reading(list) {
  const books = list.flatMap(s => s.books);
  const known = books.map(metaOf).filter(m => m && m.pages);
  return {
    pages: known.reduce((sum, m) => sum + m.pages, 0),
    hours: known.reduce((sum, m) => sum + hoursOf(m), 0),
    known: known.length,
    total: books.length
  };
}

function renderReadingTable() {
  const years = [...new Set(sessions.map(s => s.year))].sort((a, b) => b - a);
  const cell = list => {
    const r = reading(list);
    return r.pages ? `<td>${formatNumber(r.pages)} p.<span>${formatDuration(r.hours)}</span></td>` : '<td>–</td>';
  };
  const all = reading(sessions);
  $('readingTable').innerHTML = `
    <thead><tr><th scope="col">Mois</th>${years.map(y => `<th scope="col">${y}</th>`).join('')}</tr></thead>
    <tbody>${MONTHS_ORDER.map(month => `
      <tr><th scope="row">${month}</th>${years.map(y => cell(sessions.filter(s => s.year === y && s.month === month))).join('')}</tr>`).join('')}
    </tbody>
    <tfoot><tr><th scope="row">Total</th>${years.map(y => cell(sessions.filter(s => s.year === y))).join('')}</tr></tfoot>`;
  $('readingNote').textContent =
    `Livres présentés uniquement. Base : ${PAGES_PER_HOUR.text} pages à l'heure (${PAGES_PER_HOUR.comic} pour les BD et mangas). ` +
    `Nombre de pages connu pour ${all.known} livres sur ${all.total} présentations (un même titre peut revenir), d'après le catalogue de la Bibliothèque nationale de France ; ` +
    `il varie selon l'édition.`;
}

function renderStats() {
  const books = sessions.flatMap(s => s.books);
  const titles = new Set(books.map(b => normalize(`${b.title}|${b.author}`)));
  const authors = new Set(books.map(b => normalize(b.author)).filter(a => a && a !== 'collectif'));
  const { pages, hours } = reading(sessions);
  const years = new Set(sessions.map(s => s.year)).size;
  // [nombre, libellé, texte affiché], du plus petit nombre au plus grand
  const stats = [
    [years, 'Années'],
    [sessions.length, 'Séances'],
    [titles.size, 'Titres différents'],
    [authors.size, 'Auteurs'],
    [pages, 'Pages lues', formatNumber(pages)],
    [hours, 'De lecture', formatDuration(hours)]
  ].sort((a, b) => a[0] - b[0]);
  $('statsBar').innerHTML = stats.map(([value, label, text = value]) => `
    <div class="stat-card">
      <div class="stat-value">${text}</div>
      <div class="stat-label">${label}</div>
    </div>`).join('');
}

function populateYearFilter() {
  const years = [...new Set(sessions.map(s => s.year))].sort((a, b) => b - a);
  $('yearFilter').insertAdjacentHTML('beforeend',
    years.map(y => `<option value="${y}">${y}</option>`).join(''));
}

function renderBookcase() {
  const query = normalize($('searchInput').value.trim());
  const yearFilter = $('yearFilter').value;
  const visible = sessions.filter(s => yearFilter === 'all' || String(s.year) === yearFilter);
  const years = [...new Set(visible.map(s => s.year))].sort((a, b) => b - a);

  $('bookcase').innerHTML = years.map(year => {
    const yearSessions = visible.filter(s => s.year === year);
    // Une place par mois : les mois sans bilan reçoivent un livre grignoté
    const spines = MONTHS_ORDER.map((month, monthIndex) => {
      const session = yearSessions.find(s => s.month === month);
      if (!session && month === HOLIDAY_MONTH) return holidaySpine(year, query);
      if (!session) return dustySpine(month, monthIndex, year, query);
      const index = sessions.indexOf(session);
      const height = 185 + ((session.books.length * 7) % 32);
      const state = query ? (matchesSession(session, query) ? 'highlighted' : 'dimmed') : '';
      const count = session.books.length || (session.bestsellers || []).length;
      const label = `${session.month} ${session.year} : ${session.theme} (${plural(count, 'livre')})`;
      return `
        <button type="button" class="book-spine ${state}" style="height:${height}px;"
          data-index="${index}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
          <span class="spine-month">${MONTHS_SHORT[monthIndex]}</span>
          <span class="spine-theme">${escapeHtml(session.short)}</span>
          <span class="spine-badge">${count}</span>
        </button>`;
    }).join('');

    const total = reading(yearSessions);
    const same = equivalence(year, total.hours);
    return `
      <section class="shelf-unit">
        <h2 class="year-plaque">${year} <span class="count">${plural(yearSessions.length, 'séance')}</span>
          <span class="count">${formatNumber(total.pages)} pages · ${formatDuration(total.hours)} de lecture</span>
          ${same ? `<span class="count">soit ${same}</span>` : ''}</h2>
        <div class="books-row">${spines}</div>
        <div class="shelf-plank"></div>
      </section>`;
  }).join('');

  renderResults(query, visible);
}

function dustySpine(month, monthIndex, year, query) {
  const height = 172 + ((monthIndex * 11 + year) % 30);
  const label = `${month} ${year} : pages disparues`;
  return `
    <button type="button" class="book-spine dusty${query ? ' dimmed' : ''}" style="height:${height}px;"
      data-missing="${month} ${year}" title="${label}" aria-label="${label}">
      <span class="spine-month">${MONTHS_SHORT[monthIndex]}</span>
      <span class="spine-theme">? ? ?</span>
      <span class="spine-badge">0</span>
    </button>`;
}

function holidaySpine(year, query) {
  const label = `${HOLIDAY_MONTH} ${year} : vacances`;
  return `
    <button type="button" class="book-spine holiday${query ? ' dimmed' : ''}" style="height:190px;"
      data-holiday="${year}" title="${label}" aria-label="${label}">
      <span class="bookmark"></span>
      <span class="spine-month">${HOLIDAY_MONTH}</span>
      <span class="spine-theme">Vacances</span>
      <span class="spine-badge">☀️</span>
    </button>`;
}

// Fenêtre commune aux livres sans séance
function showMessage(icon, text) {
  // La souris de la fenêtre porte elle aussi son bonnet
  if (icon === '🐭') $('mouseIcon').innerHTML = '<svg class="souris"><use href="#souris-noel"/></svg>';
  else $('mouseIcon').textContent = icon;
  $('mouseText').textContent = text;
  $('mouseDialog').showModal();
}

function showHolidayMessage(year) {
  showMessage('🏖️', HOLIDAY_MESSAGE.replace('{annee}', year));
}

function showMouseMessage(period) {
  // Jamais deux fois de suite le même message
  let next = Math.floor(Math.random() * (MOUSE_MESSAGES.length - 1));
  if (next >= lastMessage && lastMessage >= 0) next += 1;
  lastMessage = next;
  showMessage('🐭', MOUSE_MESSAGES[next]
    .replace(/de \{mois\}/, /^[aeiou]/i.test(period) ? "d'{mois}" : 'de {mois}')
    .replace('{mois}', period.toLowerCase()));
}

function renderResults(query, visible) {
  const list = $('searchResults');
  if (!query) {
    list.hidden = true;
    list.innerHTML = '';
    $('searchStatus').textContent = '';
    return;
  }

  const hits = [...visible].reverse().flatMap(session =>
    entries(session).filter(e => matchesEntry(e, query)).map(e => ({ ...e, session }))
  );
  const sessionCount = visible.filter(s => matchesSession(s, query)).length;

  $('searchStatus').textContent = sessionCount
    ? `${plural(hits.length, 'livre')} · ${plural(sessionCount, 'séance')}`
    : 'Aucun résultat';

  list.hidden = hits.length === 0;
  list.innerHTML = hits.slice(0, MAX_RESULTS).map(h => {
    const { name, tag } = titleAndTag(h.title, h.author);
    return `
    <li>
      <button type="button" data-index="${sessions.indexOf(h.session)}">
        <span class="result-title">${escapeHtml(name)}${tag}</span>
        <span class="result-author">${escapeHtml(h.author)}</span>
        <span class="result-meta">${h.session.month} ${h.session.year}${h.origin ? ` · ${h.origin}` : ''}</span>
      </button>
    </li>`;
  }).join('') +
    (hits.length > MAX_RESULTS ? `<li class="result-more">+ ${hits.length - MAX_RESULTS} autres : précisez la recherche.</li>` : '');
}

// La mention "(BD)" ou "(manga)" quitte le titre pour devenir une étiquette ;
// les BD sans mention la reçoivent aussi, d'après leur fiche
const KIND_MENTION = /\s*\((BD|manga)\)/i;
function titleAndTag(title, author) {
  const mention = title.match(KIND_MENTION);
  const meta = metaOf({ title, author });
  const kind = mention ? mention[1].toLowerCase() : meta && meta.comic ? 'bd' : '';
  return {
    name: title.replace(KIND_MENTION, ''),
    tag: kind ? ` <span class="kind-tag ${kind}">${kind === 'bd' ? 'BD' : 'Manga'}</span>` : ''
  };
}

function bookItem({ title, author, url, note }, query) {
  const found = query && matchesEntry({ title, author }, query);
  const { name, tag } = titleAndTag(title, author);
  const safeTitle = escapeHtml(name);
  const titleHtml = url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${safeTitle}</a>`
    : safeTitle;
  const meta = metaOf({ title, author });
  const length = meta && meta.pages
    ? `${formatNumber(meta.pages)} pages · ${formatDuration(hoursOf(meta))} de lecture`
    : '';
  const edition = meta ? [
    [meta.publisher, meta.year].filter(Boolean).join(', '),
    meta.isbn && `ISBN ${meta.isbn}`
  ].filter(Boolean).join(' · ') : '';
  return `
    <li class="book-item${found ? ' found' : ''}">
      <div class="book-item-title">${titleHtml}${tag}</div>
      ${author ? `<div class="book-item-author">${escapeHtml(author)}</div>` : ''}
      ${note ? `<div class="book-item-note">${escapeHtml(note)}</div>` : ''}
      ${length ? `<div class="book-item-meta">${escapeHtml(length)}</div>` : ''}
      ${edition ? `<details class="book-item-meta"><summary>Détails de l'édition</summary>${escapeHtml(edition)}</details>` : ''}
    </li>`;
}

// Ordre alphabétique des titres : accents et casse ignorés, "tome 2" avant "tome 10"
const byTitle = (a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base', numeric: true });

function extraList(label, pairs, query) {
  if (!pairs || !pairs.length) return '';
  const open = query && pairs.some(([title, author]) => matchesEntry({ title, author }, query));
  return `
    <details class="extra"${open ? ' open' : ''}>
      <summary>${label} <span>(${pairs.length})</span></summary>
      <ul class="book-list">${pairs.map(([title, author]) => bookItem({ title, author }, query)).join('')}</ul>
    </details>`;
}

function showSession(index) {
  const session = sessions[index];
  if (!session) return;
  currentIndex = index;
  const query = normalize($('searchInput').value.trim());

  const total = reading([session]);
  const readingHtml = total.known ? `
      <span><strong>Pages lues :</strong> ${formatNumber(total.pages)}</span>
      <span><strong>Temps de lecture :</strong> ${formatDuration(total.hours)}</span>
      ${total.known < total.total ? `<span>Calculé sur ${total.known} livres sur ${total.total}</span>` : ''}` : '';

  $('modalLeftPage').innerHTML = `
    <div>
      <div class="session-date">${session.month} ${session.year}</div>
      <h2 class="session-title" id="sessionTitle">${escapeHtml(session.theme)}</h2>
      <p class="session-desc">${escapeHtml(session.description)}</p>
    </div>
    <div class="session-meta">
      <span><strong>Livres présentés :</strong> ${session.books.length || 'non conservés'}</span>${readingHtml}
    </div>`;

  $('modalRightPage').innerHTML = `
    ${session.books.length ? `
      <h3>Livres présentés lors de cette séance</h3>
      <ul class="book-list">${[...session.books].sort((a, b) => byTitle(a.title, b.title)).map(b => bookItem(b, query)).join('')}</ul>` : ''}
    ${extraList('Complément du club : à lire au moins une fois', [...(session.club || [])].sort(([a], [b]) => byTitle(a, b)), query)}
    ${extraList(session.club ? 'Les grands classiques à lire' : 'Pour aller plus loin : sélection Best-sellers', [...(session.bestsellers || [])].sort(([a], [b]) => byTitle(a, b)), query)}`;

  // Sans liste du club, la sélection est le seul contenu : on l'ouvre
  if (!session.books.length) {
    $('modalRightPage').querySelectorAll('details').forEach(d => { d.open = true; });
  }
  $('modalLeftPage').scrollTop = 0;
  $('modalRightPage').scrollTop = 0;
  document.querySelector('.book-pages').scrollTop = 0;

  $('modalCounter').textContent = `Séance ${index + 1} sur ${sessions.length}`;
  $('prevSessionBtn').disabled = index === 0;
  $('nextSessionBtn').disabled = index === sessions.length - 1;
}

const isOpen = () => $('bookModal').open;

// L'adresse (#2025-03) reflète la séance ouverte : lien partageable et bouton "retour"
function syncWithHash() {
  const index = sessions.findIndex(s => `#${s.id}` === location.hash);
  const modal = $('bookModal');
  if (index < 0) {
    if (!document.body.classList.contains('locked')) return;
    modal.close();
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
    return;
  }
  const wasOpen = isOpen();
  if (!wasOpen) lastFocus = document.activeElement;
  showSession(index);
  if (!wasOpen) modal.showModal();
  document.body.classList.add('locked');
  if (!wasOpen) $('closeBookModal').focus();
}

function openSession(index) {
  location.hash = sessions[index].id;
}

function goTo(index) {
  if (!sessions[index]) return;
  history.replaceState(null, '', `#${sessions[index].id}`);
  syncWithHash();
}

function closeSession() {
  history.pushState(null, '', location.pathname + location.search);
  syncWithHash();
}

$('bookcase').addEventListener('click', e => {
  const dusty = e.target.closest('[data-missing]');
  if (dusty) showMouseMessage(dusty.dataset.missing);
  const holiday = e.target.closest('[data-holiday]');
  if (holiday) showHolidayMessage(Number(holiday.dataset.holiday));
});
// Un clic sur le fond referme le message
$('mouseDialog').addEventListener('click', e => {
  if (e.target === $('mouseDialog')) $('mouseDialog').close();
});

for (const id of ['bookcase', 'searchResults']) {
  $(id).addEventListener('click', e => {
    const target = e.target.closest('[data-index]');
    if (target) openSession(Number(target.dataset.index));
  });
}

$('closeBookModal').addEventListener('click', closeSession);
$('bookModal').addEventListener('click', e => {
  if (e.target.id === 'bookModal') closeSession();
});
// Échap ferme le livre en passant par l'adresse, pour garder le bouton "retour" cohérent
$('bookModal').addEventListener('cancel', e => {
  e.preventDefault();
  closeSession();
});
// Certains navigateurs ferment sans laisser annuler : on remet alors l'adresse à jour
$('bookModal').addEventListener('close', () => {
  if (!isOpen() && sessions.some(s => `#${s.id}` === location.hash)) closeSession();
});
$('prevSessionBtn').addEventListener('click', () => goTo(currentIndex - 1));
$('nextSessionBtn').addEventListener('click', () => goTo(currentIndex + 1));

document.addEventListener('keydown', e => {
  if (!isOpen()) return;
  if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
  else if (e.key === 'ArrowRight') goTo(currentIndex + 1);
});

$('searchInput').addEventListener('input', renderBookcase);
$('yearFilter').addEventListener('change', renderBookcase);
window.addEventListener('hashchange', syncWithHash);
window.addEventListener('popstate', syncWithHash);

populateYearFilter();
renderStats();
renderReadingTable();
renderBookcase();
syncWithHash();
