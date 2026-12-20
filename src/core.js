/* ===== Moteur : données, calculs, documents (rapport, états), rendus ===== */
var Core = (function () {
  'use strict';
  var NB = ' ';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return isoOf(new Date()); }
  function addYear(iso) { var p = iso.split('-').map(Number); var d = new Date(p[0] + 1, p[1] - 1, p[2]); d.setDate(d.getDate() - 1); return isoOf(d); }
  function frDate(iso) { if (!iso) return ''; var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function moisLabel(ym) { var p = ym.split('-').map(Number); var m = MOIS[p[1] - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + p[0]; }
  function longDate(iso) { if (!iso) return ''; var p = iso.split('-').map(Number); return (p[2] === 1 ? '1er' : p[2]) + ' ' + MOIS[p[1] - 1] + ' ' + p[0]; }
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function jourDe(iso) { var p = iso.split('-').map(Number); return JOURS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  /* « dimanche 20 décembre », sans l'année. */
  function dateJour(iso) { if (!iso) return ''; var p = iso.split('-').map(Number); return jourDe(iso) + ' ' + (p[2] === 1 ? '1er' : p[2]) + ' ' + MOIS[p[1] - 1]; }
  /* « dimanche 20 décembre 2026 » */
  function dateCulte(iso) { return iso ? dateJour(iso) + ' ' + iso.slice(0, 4) : ''; }
  /* Même jour, n mois plus tard (le 31 janvier + 1 mois donne le 28 ou 29 février). */
  function moisApres(iso, n) { var p = iso.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1)), fin = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(p[2], fin)); return d.toISOString().slice(0, 10); }
  function grp(n, sep) { var v = Math.round(n || 0); var s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep); return (v < 0 ? '-' : '') + s; }
  function num(n) { return grp(n, NB); }
  function xaf(n) { return 'XAF' + NB + num(n); }
  function ordinal(n) { return n === 1 ? '1ère' : n + 'ème'; }
  function pct(r, b, dec) { if (!b) return '-'; var v = r / b * 100; return dec ? v.toFixed(2).replace('.', ',') : String(Math.round(v)); }
  function norm(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); }
  function byName(a, b) { return norm(a.nom) < norm(b.nom) ? -1 : norm(a.nom) > norm(b.nom) ? 1 : 0; }

  /* ---------- Configuration et données d'exemple ---------- */
  var ENTETE = [
    '*EGLISE PRESBYTERIENNE CAMEROUNAISE',
    "Département de l'Education Chrétienne",
    '*ASSOCIATION CHRETIENNE DES HOMMES',
    'Synodal BASSA Cameroun',
    'Presbytérien ESEKA',
    'PAROISSE ANTIOCHE DOUALA',
    '*Chapelle LUTHER BONAMOUSSADI'
  ].join('\n');
  var LOGO = 'data:image/jpeg;base64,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';
  var VERSET = "Alors il dit à ses disciples : La moisson est grande, mais il y a peu d'ouvriers. Priez donc le maître de la moisson d'envoyer des ouvriers dans sa moisson.";

  function defaultConfig() {
    return {
      tresorier: '',
      chapelle: 'Chapelle Luther Bonamoussadi',
      entete: ENTETE,
      verset: VERSET,
      versetRef: 'Matthieu 9 : 37-38',
      logo: 'deux',
      remerciements: 'Nous remercions le Seigneur de nous avoir permis de réaliser ces travaux. À lui soit rendue la gloire maintenant et éternellement.',
      soldeInitial: 0,
      dateInitial: today()
    };
  }

  // Rubriques proposées au premier démarrage, par ordre d'importance : [nom, type, détail nominatif dans le rapport]
  var RUBRIQUES = [
    ['Inscription', 'chapelle', false, 'r0'], ['Assessment', 'chapelle', false, 'r1'], ['Retraite spirituelle', 'chapelle', false, 'r9'],
    ['Opération construction', 'affecte', true, 'r12'],
    ['Visite prison', 'chapelle', false, 'r6'], ['Visite léproserie', 'chapelle', false, 'r5'], ['Rentrée scolaire', 'chapelle', false, 'r7'],
    ['Noël en partage', 'chapelle', false, 'r8'], ['Projet rentable', 'chapelle', false, 'r2'], ['Amendes', 'chapelle', false, 'r3'],
    ['Offrandes', 'chapelle', false, 'r4'], ['Soutien presbytérien congrès ACH', 'chapelle', false, 'r10']
  ];
  /* « Divers » n'est pas une rubrique : c'est une ligne du budget qui regroupe les recettes qu'on ne peut pas chiffrer
     à l'avance (rubriques marquées divers) et les dépenses spontanées (fonctionnement). */
  var DIVERS_INIT = ['AMENDES', 'OFFRANDES'];
  /* Contributions continues, sans date d'événement ; les autres rubriques en attendent une. */
  var SANS_DATE = ['INSCRIPTION', 'ASSESSMENT'];
  function dateAttendue(r) { return !r.vente && !r.divers && !r.sansDate && r.ouverte !== false && !prochainEvenement(r); }
  /* Remet les rubriques connues dans l'ordre d'importance ci-dessus ; les autres gardent leur rang à la suite. */
  function ordreImportance(st) {
    var pos = {}, cur = st.rubriques.slice().sort(function (a, b) { return a.ordre - b.ordre; });
    RUBRIQUES.forEach(function (r, k) { pos[norm(r[0])] = k; });
    var rang = function (r) { var p = pos[norm(r.nom)]; return p === undefined ? 1000 + cur.indexOf(r) : p; };
    cur.slice().sort(function (a, b) { return rang(a) - rang(b); }).forEach(function (r, k) { r.ordre = k; });
  }
  /* Tri d'opérations : rubrique par rubrique dans l'ordre d'importance, puis par date. */
  function parRubrique(st) {
    var pos = {}; rubsOrdered(st).forEach(function (r, k) { pos[r.id] = k; });
    return function (a, b) {
      var pa = pos[a.rubriqueId], pb = pos[b.rubriqueId]; pa = pa === undefined ? 1e6 : pa; pb = pb === undefined ? 1e6 : pb;
      return pa - pb || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    };
  }


  var LISTE_ETAT = ['INSCRIPTION', 'ASSESSMENT', 'PROJET RENTABLE', 'AMENDES', 'OFFRANDES'];
  function debutEccl(iso) { var y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)); return (m >= 11 ? y : y - 1) + '-11-01'; }
  function makeExercice(debut, libelle) {
    var y = Number(debut.slice(0, 4));
    return { id: uid(), libelle: libelle || (y + '-' + (y + 1)), debut: debut, fin: addYear(debut) };
  }

  var DEPV = 23, DEPV_MIN = 10;   // format courant, et plus ancien format de sauvegarde accepté
  var FONCTIONS = ['Président', 'Vice-président', 'Secrétaire', 'Vice-secrétaire', 'Trésorier', 'Commissaire aux comptes', 'Conseiller n°1', 'Conseiller n°2'];
  /* Caisse vide du premier démarrage : aucune donnée personnelle dans le code, tout vient de la saisie ou d'une sauvegarde. */
  function emptyState() {
    var ex = makeExercice(debutEccl(today()));
    var st = { v: 1, depV: DEPV, config: defaultConfig(), exercices: [ex], exerciceId: ex.id, membres: [], rubriques: [], seances: [], operations: [], trimestres: [], controles: [], bureaux: [], ventes: [], promesses: [], relances: [], budgetsDivers: {} };
    st.config.soldeInitialE = 0; st.config.soldeInitialOM = 0;
    RUBRIQUES.forEach(function (r, i) {
      st.rubriques.push({ id: r[3], nom: r[0], type: r[1], budgets: {}, detail: r[2], soldeInitial: 0, ouverte: true, ordre: i, montantDefaut: r[0] === 'Inscription' ? 2000 : 0,
        libDepense: r[0] === 'Assessment' ? 'Assessment de la paroisse' : '', liste: LISTE_ETAT.indexOf(norm(r[0])) >= 0 ? 'etat' : 'pd',
        collecte: r[0] === 'Offrandes' ? 'globale' : 'nominative', periode: r[2] ? 'duree' : 'exercice', divers: DIVERS_INIT.indexOf(norm(r[0])) >= 0, sansDate: SANS_DATE.indexOf(norm(r[0])) >= 0 });
    });
    st.bureaux.push({ debut: ex.debut, membres: FONCTIONS.map(function (f) { return { fonction: f, membreId: '' }; }) });
    return st;
  }

  function bureauPour(st, ex) {
    var bs = (st.bureaux || []).slice().sort(function (a, b) { return a.debut < b.debut ? -1 : 1; }), r = null;
    bs.forEach(function (b) { if (b.debut <= ex.debut) r = b; });
    return r || bs[0] || null;
  }
  function fonctionDe(st, ex, membreId) {
    var b = bureauPour(st, ex); if (!b || !membreId) return '';
    var f = b.membres.filter(function (x) { return x.membreId === membreId; })[0]; return f ? f.fonction : '';
  }
  /* Garde les adhérents, les rubriques et le bureau ; efface opérations, mensuelles, budgets et soldes. */
  function repartir(st) {
    st.operations = []; st.seances = []; st.trimestres = []; st.controles = []; st.controlesOM = []; st.ventes = []; st.promesses = []; st.relances = [];
    st.membres = st.membres.filter(function (m) { return !m.demo; });
    st.membres.forEach(function (m) { m.inscrits = []; });
    st.config.lastBackup = '';
    var ex = makeExercice(debutEccl(today()));
    st.exercices = [ex]; st.exerciceId = ex.id;
    (st.bureaux || []).forEach(function (b) { if (b.debut > ex.debut) b.debut = ex.debut; });
    st.rubriques.forEach(function (r) { r.budgets = {}; r.soldeInitial = 0; r.delai = ''; r.evenements = []; r.taux = 0; delete r.objectifs; delete r.reprise; }); st.budgetsDivers = {};
    st.config.soldeInitial = 0; st.config.soldeInitialE = 0; st.config.soldeInitialOM = 0; st.config.soldeInitialAR = 0; st.config.detInitial = ''; st.config.dateInitial = today();
    delete st.demo; delete st.demoV;
    return st;
  }

  /* ---------- Calculs ---------- */
  function rub(st, id) { return st.rubriques.filter(function (r) { return r.id === id; })[0]; }
  function membre(st, id) { return st.membres.filter(function (m) { return m.id === id; })[0]; }
  function exCourant(st) { return st.exercices.filter(function (e) { return e.id === st.exerciceId; })[0] || st.exercices[0]; }
  function exerciceAt(st, date) {
    var f = st.exercices.filter(function (e) { return e.debut <= date && date <= e.fin; });
    return f[0] || exCourant(st);
  }
  function rubsOrdered(st) { return st.rubriques.slice().sort(function (a, b) { return a.ordre - b.ordre; }); }
  function sgn(o) { return o.sens === 'R' ? o.montant : o.sens === 'D' ? -o.montant : 0; }
  function initMode(st, mode) {
    var c = st.config;
    if (mode === 'AR') return c.soldeInitialAR || 0;
    if (c.soldeInitialE === undefined) return mode === 'OM' ? 0 : (c.soldeInitial || 0);
    return mode === 'OM' ? (c.soldeInitialOM || 0) : (c.soldeInitialE || 0);
  }
  function majLots(st) {
    var used = {};
    st.operations.forEach(function (o) { if (o.lotId && o.sens === 'R') used[o.lotId] = (used[o.lotId] || 0) + o.montant; });
    st.operations.forEach(function (o) {
      if (o.lot) o.montant = Math.max(0, o.montantTotal - (used[o.id] || 0));
      else if (o.lotId) { var l = st.operations.filter(function (x) { return x.id === o.lotId; })[0]; if (!l) delete o.lotId; else o.mode = l.mode; }
    });
    return st;
  }
  function lotsOuverts(st) { return st.operations.filter(function (o) { return o.lot && o.montant > 0; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
  function aRecevoir(st, dateIncl) {
    var m = {}, c0 = st.config;
    if ((c0.soldeInitialAR || 0) > 0 && c0.dateInitial <= dateIncl) m[norm(c0.detInitial || '') || '?'] = { det: (c0.detInitial || '').trim() || 'Trésorier sortant', montant: c0.soldeInitialAR };
    st.operations.forEach(function (o) {
      if (!valid(st, o) || o.date > dateIncl) return;
      var v = 0, d = (o.det || '').trim();
      if (o.sens === 'T') { if (o.de === 'AR') v = -o.montant; else if (o.vers === 'AR') v = o.montant; }
      else if (o.mode === 'AR') v = sgn(o);
      if (!v) return;
      var k = norm(d) || '?'; m[k] = m[k] || { det: d || 'Non précisé', montant: 0 }; m[k].montant += v;
    });
    return Object.keys(m).map(function (k) { return m[k]; }).filter(function (x) { return x.montant !== 0; }).sort(function (a, b) { return b.montant - a.montant; });
  }
  function soldeMode(st, mode, dateIncl) {
    var s = initMode(st, mode);
    st.operations.forEach(function (o) {
      if (!valid(st, o) || o.date > dateIncl) return;
      if (o.sens === 'T') { if (o.vers === mode) s += o.montant; if (o.de === mode) s -= o.montant; }
      else if ((o.mode || 'E') === mode) s += sgn(o);
    });
    return s;
  }
  /* ---------- Ventes d'articles ----------
     Un article en vente est une rubrique marquée « vente ». st.ventes garde chaque remise d'exemplaires :
     { id, rubriqueId, date, membreId | null, nom (personne extérieure), qte, du }.
     Les paiements sont des encaissements ordinaires de cette rubrique : l'argent entre en caisse quand il est payé, pas avant. */
  function cleAcheteur(membreId, nom) { return membreId ? 'm:' + membreId : 'x:' + norm(nom || ''); }
  function ventesArticle(st, rid) {
    var by = {}, ordre = [];
    function ligne(membreId, nom) {
      var k = cleAcheteur(membreId, nom);
      if (!by[k]) { var m = membreId ? membre(st, membreId) : null; by[k] = { cle: k, membreId: m ? m.id : null, nom: m ? m.nom : (String(nom || '').trim() || 'Sans nom'), qte: 0, du: 0, paye: 0, prises: [], paiements: [] }; ordre.push(k); }
      return by[k];
    }
    (st.ventes || []).forEach(function (v) { if (v.rubriqueId !== rid) return; var l = ligne(v.membreId, v.nom); l.qte += v.qte || 0; l.du += v.du || 0; l.prises.push(v); });
    st.operations.forEach(function (o) {
      if (o.rubriqueId !== rid || o.sens !== 'R' || o.lot || !valid(st, o)) return;
      var l = ligne(o.membreId, o.acheteur || o.libelle); l.paye += o.montant; l.paiements.push(o);
    });
    var tot = { qte: 0, du: 0, paye: 0, reste: 0, nDoit: 0 };
    var lignes = ordre.map(function (k) {
      var l = by[k]; l.reste = l.du - l.paye;
      l.prises.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      tot.qte += l.qte; tot.du += l.du; tot.paye += l.paye; if (l.reste > 0) { tot.reste += l.reste; tot.nDoit++; }
      return l;
    });
    lignes.sort(function (a, b) { return (b.reste > 0) - (a.reste > 0) || byName(a, b); });
    tot.lignes = lignes; return tot;
  }
  /* Articles ouverts où il reste de l'argent à encaisser. */
  function ventesAEncaisser(st) {
    return rubsOrdered(st).filter(function (r) { return r.vente && r.ouverte !== false; }).map(function (r) { var t = ventesArticle(st, r.id); return { r: r, reste: t.reste, n: t.nDoit }; }).filter(function (x) { return x.reste > 0; });
  }
  /* Articles pris par un adhérent, avec ce qu'il doit encore. */
  function ventesMembre(st, mid) {
    var out = [];
    rubsOrdered(st).forEach(function (r) {
      if (!r.vente) return;
      var l = ventesArticle(st, r.id).lignes.filter(function (x) { return x.membreId === mid; })[0];
      if (l && l.qte) out.push({ r: r, ligne: l });
    });
    return out;
  }
  /* Lignes qui composent un solde (espèces, Orange Money, à recevoir) : le calcul de soldeMode, opération par opération. */
  function detailMode(st, mode, dateIncl) {
    var init = initMode(st, mode), rows = [], tot = init;
    st.operations.forEach(function (o, i) {
      if (!valid(st, o) || o.date > dateIncl) return;
      var v = 0;
      if (o.sens === 'T') { if (o.vers === mode) v += o.montant; if (o.de === mode) v -= o.montant; }
      else if ((o.mode || 'E') === mode) v = sgn(o);
      if (v) { rows.push({ o: o, v: v, i: i }); tot += v; }
    });
    rows.sort(function (a, b) { return a.o.date < b.o.date ? 1 : a.o.date > b.o.date ? -1 : b.i - a.i; });
    return { init: init, rows: rows, total: tot };
  }
  function valid(st, o) { return o.date >= st.config.dateInitial; }

  /* ---------- Promesses (rubriques contribuées le jour du culte) ----------
     Une promesse n'est pas de l'argent reçu : elle n'entre ni dans la caisse ni dans le rapport du trésorier.
     Les versements que le membre fait ensuite sur la rubrique, datés après la promesse, la soldent (la plus ancienne d'abord) ;
     ce qui dépasse est une contribution de plus. Le jour de la promesse, ce qu'il donne s'y ajoute (10 000 + 20 000 promesse). */
  function delaiPromesse(r) { var n = +(r && r.delaiPromesse); return n > 0 ? n : 1; }   // en mois
  function echeancePromesse(st, p) { return moisApres(p.date, delaiPromesse(rub(st, p.rubriqueId))); }
  function promessesRubrique(st, rid, date, from) {
    date = date || today(); from = from && from > st.config.dateInitial ? from : st.config.dateInitial;
    var out = {};
    (st.promesses || []).filter(function (p) { return p.rubriqueId === rid && p.membreId && p.date >= from && p.date <= date; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
      .forEach(function (p) { var x = out[p.membreId] = out[p.membreId] || { promis: 0, paye: 0, reste: 0, items: [] }; x.promis += p.montant; x.items.push({ p: p, reste: p.montant, echeance: echeancePromesse(st, p) }); });
    st.operations.filter(function (o) { return o.rubriqueId === rid && o.sens === 'R' && o.membreId && out[o.membreId] && valid(st, o) && o.date <= date; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
      .forEach(function (o) {
        var v = o.montant;
        out[o.membreId].items.forEach(function (it) { if (v > 0 && it.reste > 0 && o.date > it.p.date) { var u = Math.min(v, it.reste); it.reste -= u; v -= u; } });
      });
    Object.keys(out).forEach(function (k) { var x = out[k]; x.reste = x.items.reduce(function (a, it) { return a + it.reste; }, 0); x.paye = x.promis - x.reste; });
    return out;
  }
  /* ---------- Objectif par membre (catégories) et versé repris d'avant LB ACH ----------
     r.objectifs = { cats: { A: 500000, B: …, C: …, D: … }, m: { idMembre: 'A' } } : l'objectif d'un membre est le montant de sa catégorie,
     sinon le montant attendu par membre de la rubrique (r.taux).
     r.reprise = { date: 'AAAA-MM-JJ', m: { idMembre: montant } } : ce que chacun avait versé avant LB ACH, déjà remis ;
     ce montant compte dans le total du membre, jamais dans la caisse ni dans le rapport. */
  var CATS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  function catMembre(r, mid) { var o = r && r.objectifs; return o && o.m && o.m[mid] && o.cats && o.cats[o.m[mid]] ? o.m[mid] : ''; }
  /* r.objectifs.perso = { idMembre: montant } : objectif fixé pour un membre en particulier, qui remplace celui de sa catégorie. */
  function objPerso(r, mid) { var o = r && r.objectifs; return o && o.perso && o.perso[mid] || 0; }
  function attenduMembre(r, mid) { var pe = objPerso(r, mid); if (pe) return pe; var c = catMembre(r, mid); return c ? r.objectifs.cats[c] : (r && r.taux) || 0; }
  function aObjectifs(r) { var o = r && r.objectifs; return !!(o && ((o.m && Object.keys(o.m).length) || (o.perso && Object.keys(o.perso).length))); }
  function texteCategories(r) { var c = ((r && r.objectifs) || {}).cats || {}; return CATS.filter(function (k) { return c[k]; }).map(function (k) { return k + ' ' + num(c[k]); }).join(' · '); }
  /* Versé repris pour un membre, s'il entre dans la période regardée (toujours pour une campagne suivie sur sa durée). */
  function reprisMembre(r, mid, date, debut) {
    var p = r && r.reprise; if (!p || !p.m || !p.m[mid]) return 0;
    if (p.date && date && p.date > date) return 0;
    if (p.date && debut && r.periode !== 'duree' && p.date < debut) return 0;
    return p.m[mid];
  }
  /* Lecture de la liste collée : « NOM Prénom ; A ; 130 000 », une ligne par membre ; catégorie et montant facultatifs.
     Les lignes « Catégorie A : 500 000 » donnent le montant des catégories, « Situation au 29/11/2026 » la date du versé repris,
     et celles qui commencent par # sont des commentaires. */
  function parseObjectifs(st, texte) {
    var cats = {}, date = '', lignes = [];
    String(texte || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; }).forEach(function (brut) {
      var mc = brut.match(/^cat(?:é|e)gorie\s+([A-Ha-h])\s*[:=]?\s*([\d .\u00a0\u202f]+)\s*(?:f(?:cfa)?|xaf)?[^\d]*$/i);
      if (mc) { cats[mc[1].toUpperCase()] = (parseMontant(mc[2]) || {}).montant || 0; return; }
      var md = brut.match(/situation\s+(?:arr[êe]t[ée]e\s+)?au\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
      if (md) { date = md[3] + '-' + ('0' + md[2]).slice(-2) + '-' + ('0' + md[1]).slice(-2); return; }
      lignes.push(brut);
    });
    return { cats: cats, date: date, lignes: lignes.map(function (brut) {
      var l = brut.replace(/^\s*\d{1,3}\s*[.)\-:]\s+/, ''), parts = l.split(/\s*[;\t|]\s*/), nom, cat = '', montant = 0, objectif = 0;
      if (parts.length >= 2) {
        nom = parts[0];
        parts.slice(1).forEach(function (x) { var c = x.replace(/^cat(é|e)gorie\s*/i, '').trim(); if (/^[A-Ha-h]$/.test(c)) cat = c.toUpperCase(); else if (/^objectif/i.test(x)) objectif = (parseMontant(x) || {}).montant || 0; else if (/\d/.test(x)) montant = (parseMontant(x) || {}).montant || 0; });
      } else {
        var mm = l.match(/(\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d+)\s*(?:f(?:cfa)?|xaf)?\s*$/i); if (mm) { montant = (parseMontant(mm[1]) || {}).montant || 0; l = l.slice(0, mm.index); }
        var mc = l.match(/(?:^|\s)(?:cat(?:é|e)gorie\s*)?([A-H])\s*[,;:\-]?\s*$/); if (mc) { cat = mc[1]; l = l.slice(0, mc.index); }
        nom = l;
      }
      nom = String(nom || '').replace(/[,;:\-]+\s*$/, '').replace(/\s+/g, ' ').trim();
      var m = membreSur(st, nom), sugg = [];
      if (!m) { var tk = norm(nom).split(' ').filter(function (t) { return t.length > 1; }); sugg = st.membres.filter(function (x) { var mt = norm(x.nom).split(' '); return tk.some(function (t) { return t.length > 2 && mt.indexOf(t) >= 0; }); }).slice(0, 4).map(function (x) { return x.id; }); }
      return { brut: brut, nom: nom, cat: cat, montant: montant, objectif: objectif, membreId: m ? m.id : null, sugg: sugg };
    }) };
  }
  /* Contributions par phase : le versé repris (« Au 29/11/2026 »), puis une colonne par date de culte de la rubrique, et le total.
     Tous les adhérents figurent, à 0 s'ils n'ont rien donné. Un versement compte pour la première phase dont la date n'est pas dépassée. */
  function aPhases(r) { return !!(r && ((r.reprise && r.reprise.m && Object.keys(r.reprise.m).length) || (r.culte && evenements(r).length))); }
  function phasesRubrique(st, rid, opts) {
    opts = opts || {};
    var r = rub(st, rid), date = opts.date || today(), ex = exCourant(st);
    var from = r.periode === 'duree' || opts.portee === 'tout' ? st.config.dateInitial : ex.debut;
    var rep = r.reprise && r.reprise.m ? r.reprise : null, b0 = rep && rep.date || '', cols = [];
    if (rep && b0 && b0 <= date) cols.push({ lib: 'Au ' + frDate(b0), fin: b0, rep: true });
    evenements(r).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (e) { if (b0 && e.date <= b0) return; cols.push({ lib: (e.lib ? e.lib + ' ' : '') + frDate(e.date), fin: e.date }); });
    var fin = cols.length ? cols[cols.length - 1].fin : '';
    var apres = { lib: fin ? 'Après le ' + frDate(fin) : 'Versé', fin: '9999-12-31' };
    var v = {}, anon = [];
    var ajoute = function (mid, k, m) { var x = v[mid] = v[mid] || {}; x[k] = (x[k] || 0) + m; };
    if (rep && b0 && b0 <= date) Object.keys(rep.m).forEach(function (mid) { if (membre(st, mid) && rep.m[mid]) ajoute(mid, 0, rep.m[mid]); });
    var tous = cols.concat([apres]);
    st.operations.forEach(function (o) {
      if (o.rubriqueId !== r.id || o.sens !== 'R' || !valid(st, o) || o.date > date || o.date < from) return;
      var k = 0; while (k < tous.length - 1 && o.date > tous[k].fin) k++;
      if (o.membreId) ajoute(o.membreId, k, o.montant); else { anon[k] = (anon[k] || 0) + o.montant; }
    });
    // Colonnes gardées : le versé repris, les cultes passés, et toute colonne où il y a un montant
    var tot = tous.map(function (c, k) { var t = anon[k] || 0; Object.keys(v).forEach(function (mid) { t += v[mid][k] || 0; }); return t; });
    var garde = tous.map(function (c, k) { return k < cols.length ? (c.rep || c.fin <= date || tot[k] > 0) : tot[k] > 0; });
    if (!garde.some(Boolean)) garde[garde.length - 1] = true;
    var idx = []; garde.forEach(function (g, k) { if (g) idx.push(k); });
    var lignes = st.membres.map(function (m) { var x = v[m.id] || {}, vals = idx.map(function (k) { return x[k] || 0; }); return { nom: m.nom, vals: vals, total: vals.reduce(function (a, b) { return a + b; }, 0) }; });
    Object.keys(v).forEach(function (mid) { if (!membre(st, mid)) { var vals = idx.map(function (k) { return v[mid][k] || 0; }); lignes.push({ nom: 'Adhérent supprimé', vals: vals, total: vals.reduce(function (a, b) { return a + b; }, 0) }); } });
    if (anon.some(Boolean)) { var va = idx.map(function (k) { return anon[k] || 0; }); lignes.push({ nom: 'Collecte globale', vals: va, total: va.reduce(function (a, b) { return a + b; }, 0), glob: true }); }
    lignes.sort(opts.ordre === 'montant' ? function (a, b) { return (a.glob ? 1 : 0) - (b.glob ? 1 : 0) || b.total - a.total || byName(a, b); } : function (a, b) { return (a.glob ? 1 : 0) - (b.glob ? 1 : 0) || byName(a, b); });
    var totaux = idx.map(function (k) { return tot[k]; });
    return { cols: idx.map(function (k) { return tous[k].lib; }), lignes: lignes, totaux: totaux, total: totaux.reduce(function (a, b) { return a + b; }, 0) };
  }
  function promessesMembre(st, mid) {
    return rubsOrdered(st).map(function (r) { var x = promessesRubrique(st, r.id)[mid]; return x ? { r: r, x: x } : null; }).filter(Boolean);
  }

  function soldeCaisse(st, dateIncl) {
    var s = st.config.soldeInitial || 0;
    st.operations.forEach(function (o) { if (valid(st, o) && o.date <= dateIncl) s += sgn(o); });
    return s;
  }
  function soldeRubrique(st, r, dateIncl, from) {
    var s = (!from && r.type === 'affecte') ? (r.soldeInitial || 0) : 0;
    st.operations.forEach(function (o) { if (o.rubriqueId === r.id && valid(st, o) && o.date <= dateIncl && (!from || o.date >= from)) s += sgn(o); });
    return s;
  }
  /* Argent mis à part dans la caisse : fonds affectés et ventes d'articles (qui restent hors du rapport du trésorier). */
  function fondsAffectes(st, dateIncl) {
    return rubsOrdered(st).filter(function (r) { return r.type === 'affecte' || r.vente; })
      .map(function (r) { return { rub: r, solde: soldeRubrique(st, r, dateIncl) }; })
      .filter(function (x) { return x.solde !== 0; });
  }
  function totaux(st, r, from, to) {
    var t = { R: 0, D: 0 };
    st.operations.forEach(function (o) { if (o.rubriqueId === r.id && valid(st, o) && o.date >= from && o.date <= to) t[o.sens] += o.montant; });
    return t;
  }
  function seancesSorted(st) { return st.seances.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.numero - b.numero; }); }
  function seancePrev(st, se) {
    var prev = null;
    seancesSorted(st).forEach(function (s) { if (s.id !== se.id && s.date < se.date) prev = s; });
    return prev;
  }
  function nextNumero(st, date) {
    var ex = exerciceAt(st, date || today());
    var n = st.seances.filter(function (s) { return s.date >= ex.debut && s.date <= ex.fin; }).length;
    return n + 1;
  }
  function opsPeriode(st, from, to, fromExclusive) {
    return st.operations.filter(function (o) {
      return valid(st, o) && o.date <= to && (fromExclusive ? o.date > from : o.date >= from);
    });
  }
  function analyseBudget(st, ex, dateIncl) {
    var rows = [], tb = 0, tr = 0, td = 0;
    rubsOrdered(st).forEach(function (r) {
      var b = (r.budgets || {})[ex.id] || 0; if (!b || r.type === 'affecte' || r.vente || r.divers) return;
      var t = totaux(st, r, ex.debut, dateIncl);
      rows.push({ nom: r.nom, nomD: r.libDepense || r.nom, budget: b, R: t.R, D: t.D }); tb += b; tr += t.R; td += t.D;
    });
    var dv = totalDivers(st, ex, dateIncl);
    if (dv.budget) { rows.push({ nom: 'Divers', nomD: 'Divers', budget: dv.budget, R: dv.R, D: dv.D }); tb += dv.budget; tr += dv.R; td += dv.D; }
    return { rows: rows, budget: tb, R: tr, D: td };
  }

  /* Ligne « Divers » du budget : recettes des rubriques marquées divers, dépenses qui leur sont imputées et dépenses de fonctionnement. */
  function totalDivers(st, ex, dateIncl) {
    var R = 0, D = 0;
    st.rubriques.forEach(function (r) { if (!r.divers || r.vente || r.type === 'affecte') return; var t = totaux(st, r, ex.debut, dateIncl); R += t.R; D += t.D; });
    return { budget: (st.budgetsDivers || {})[ex.id] || 0, R: R, D: D + totalFonctionnement(st, ex.debut, dateIncl) };
  }
  function depLabel(st, o) {
    var r = o.rubriqueId ? rub(st, o.rubriqueId) : null, m = (o.libelle || '').trim();
    return r ? (r.libDepense || r.nom) : (m || 'Fonctionnement');
  }
  function totalFonctionnement(st, from, to) {
    var t = 0; st.operations.forEach(function (o) { if (o.sens === 'D' && !o.rubriqueId && valid(st, o) && o.date >= from && o.date <= to) t += o.montant; }); return t;
  }
  function motifs(st) {
    var c = {}, lab = {};
    st.operations.forEach(function (o) { if (o.sens !== 'D') return; var l = (o.libelle || '').trim(); if (!l) return; var k = norm(l); c[k] = (c[k] || 0) + 1; lab[k] = lab[k] || l; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).map(function (k) { return lab[k]; });
  }
  /* Les sauvegardes acceptées sont au format courant (voir lisible) ; on complète seulement les champs absents. */
  function migrate(st) {
    st.trimestres = st.trimestres || []; st.controles = st.controles || []; st.controlesOM = st.controlesOM || []; st.bureaux = st.bureaux || []; st.seances = st.seances || [];
    st.ventes = st.ventes || [];   // 13 : articles en vente
    st.promesses = st.promesses || [];   // 23 : promesses faites le jour du culte { id, rubriqueId, membreId, date, montant }
    st.relances = st.relances || [];   // relances envoyées : { rubriqueId, membreId, date, canal }
    // 11 : l'inscription est à 2 000 (le montant habituel proposé était resté à 1 000)
    if ((st.depV || 0) < 11) st.rubriques.forEach(function (r) { if (norm(r.nom) === 'INSCRIPTION' && r.montantDefaut === 1000) r.montantDefaut = 2000; });
    // 12 : rubriques rangées par ordre d'importance (inscription, assessment, retraite spirituelle…)
    if ((st.depV || 0) < 12) ordreImportance(st);
    // 14 : « Divers » devient une ligne du budget ; Amendes et Offrandes en font partie, la rubrique Divers vide disparaît
    st.budgetsDivers = st.budgetsDivers || {};
    // 22 : un versement Orange Money « frais non payés » crédite le membre du montant net (frais de retrait déduits)
    if ((st.depV || 0) < 22) st.operations.forEach(function (o) { if (o.sansFrais && o.sens === 'R' && o.mode === 'OM' && !o.brut) deduireFrais(st, o, o.montant); });
    // 21 : frais de retrait Orange Money = 1,2 % + 4 F (l'ancien réglage à 1,24 % était une approximation)
    if ((st.depV || 0) < 21 && (st.config.fraisOM === 1.24 || st.config.fraisOM === '1.24')) { st.config.fraisOM = 1.2; st.config.fraisOMFixe = 4; }
    // 20 : une rubrique datée (délai ou événement) sort une liste provisoire puis définitive, jamais un « état à date »
    if ((st.depV || 0) < 20) st.rubriques.forEach(function (r) { if (r.liste === 'etat' && !r.sansDate && !r.anniv && !r.vente && (r.delai || (r.evenements || []).length)) r.liste = 'pd'; });
    // 19 : nom du trésorier sous la forme courte « Prénom NOM » (« NOM POSTNOM Prénom » devient « Prénom NOM »)
    if ((st.depV || 0) < 19) {
      var w = String(st.config.tresorier || '').trim().split(/\s+/).filter(Boolean), maj = w.filter(function (x) { return x === x.toUpperCase() && /[A-Z]/.test(x); }), pre = w.filter(function (x) { return maj.indexOf(x) < 0; });
      if (maj.length >= 2 && pre.length) st.config.tresorier = pre.join(' ') + ' ' + maj[0];
    }
    // 18 : le gâteau devient un fonds affecté (reliquat réservé), avec une part par membre et par mensuelle
    if ((st.depV || 0) < 18) st.rubriques.forEach(function (r) { if (!r.anniv) return; r.type = 'affecte'; delete r.divers; if (r.part === undefined) r.part = r.taux || 1000; r.taux = 0; r.sansDate = true; });
    // 17 : un seul nom du trésorier ; la signature courte des messages, si elle a été saisie, devient ce nom
    if ((st.depV || 0) < 17) { if (st.config.signature && st.config.signature.trim()) st.config.tresorier = st.config.signature.trim(); delete st.config.signature; }
    // 16 : rubrique « Anniversaires » (gâteau de la mensuelle), 1 000 par membre, les fêtés ne cotisent pas, comptée dans Divers
    if ((st.depV || 0) < 16 && !st.rubriques.some(function (r) { return r.anniv; }) && st.membres.length)
      st.rubriques.push({ id: uid(), nom: 'Anniversaires', type: 'affecte', budgets: {}, detail: false, soldeInitial: 0, ouverte: true, ordre: st.rubriques.length, montantDefaut: 1000,
        libDepense: 'Gâteau d\'anniversaire', liste: 'etat', collecte: 'nominative', periode: 'exercice', sansDate: true, anniv: true, part: 1000, fetesCotisent: false });
    // 15 : Inscription et Assessment sont des contributions continues, sans date d'événement
    if ((st.depV || 0) < 15) st.rubriques.forEach(function (r) { if (SANS_DATE.indexOf(norm(r.nom)) >= 0) r.sansDate = true; });
    if ((st.depV || 0) < 14) {
      st.rubriques.forEach(function (r) { if (!r.vente && r.type !== 'affecte' && DIVERS_INIT.indexOf(norm(r.nom)) >= 0) r.divers = true; });
      st.rubriques.filter(function (r) { return norm(r.nom) === 'DIVERS' && !r.vente; }).forEach(function (r) {
        Object.keys(r.budgets || {}).forEach(function (k) { st.budgetsDivers[k] = (st.budgetsDivers[k] || 0) + r.budgets[k]; });
        r.budgets = {};
        var sert = st.operations.some(function (o) { return o.rubriqueId === r.id; }) || (st.ventes || []).some(function (x) { return x.rubriqueId === r.id; }) || (st.promesses || []).some(function (x) { return x.rubriqueId === r.id; });
        if (sert) r.divers = true; else st.rubriques = st.rubriques.filter(function (x) { return x !== r; });
      });
    }
    st.depV = Math.max(st.depV || 0, DEPV);
    return st;
  }
  /* Contrôle d'un fichier de sauvegarde : renvoie '' s'il est utilisable, sinon le motif du refus. */
  function lisible(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.membres) || !Array.isArray(d.rubriques) || !Array.isArray(d.operations) || !d.config || !Array.isArray(d.exercices) || !d.exercices.length) return 'Ce fichier n\'est pas une sauvegarde de la trésorerie.';
    if ((d.depV || 0) < DEPV_MIN) return 'Cette sauvegarde vient d\'une version plus ancienne. Rouvrez l\'ancienne application, rechargez la page, puis refaites la sauvegarde.';
    return '';
  }

  function rubAssessment(st) { return st.rubriques.filter(function (r) { return norm(r.nom) === 'ASSESSMENT'; })[0]; }
  function trimLabel(n) { return n === 1 ? '1er trimestre' : n + 'e trimestre'; }
  function assessParoisse(st, ex, date) {
    var r = rubAssessment(st); if (!r) return null;
    var ts = (st.trimestres || []).filter(function (t) { return t.exId === ex.id; }).sort(function (a, b) { return a.num - b.num; });
    var verse = 0, nx = st.exercices.filter(function (e) { return e.debut > ex.debut; }).sort(function (a, b) { return a.debut < b.debut ? -1 : 1; })[0];
    st.operations.forEach(function (o) { if (o.sens === 'D' && o.rubriqueId === r.id && valid(st, o) && o.date >= ex.debut && (!nx || o.date < nx.debut) && o.date <= date) verse += o.montant; });
    var rest = verse, fixe = 0;
    var rows = ts.map(function (t) {
      fixe += t.montant; var al = Math.min(t.montant, rest); rest -= al; var re = t.montant - al;
      return { t: t, alloue: al, reste: re, statut: re === 0 ? 'solde' : (t.date < date ? 'retard' : 'du') };
    });
    return { rub: r, rows: rows, fixe: fixe, verse: verse, reste: Math.max(0, fixe - verse), avance: Math.max(0, verse - fixe) };
  }

  /* ---------- Briques de documents ---------- */
  function T(text, o) { var r = { text: text }; if (o) { for (var k in o) r[k] = o[k]; } return r; }
  function P(runs, align, extra) { var b = { t: 'p', runs: runs, align: align || 'left' }; if (extra) for (var k in extra) b[k] = extra[k]; return b; }
  function gap(h) { return { t: 'gap', h: h || 3 }; }
  function entete(st) {
    var out = [], lm = st.config.logo || 'deux';
    if (lm !== 'aucun') out.push({ t: 'logos', mode: lm, src: LOGO });
    (st.config.entete || '').split('\n').forEach(function (l) {
      l = l.trim(); if (!l) return;
      var bold = l.charAt(0) === '*'; if (bold) l = l.slice(1).trim();
      out.push(P([T(l, { b: bold })], 'center', { tight: true }));
    });
    out.push(gap(4));
    return out;
  }
  function signature(st, motionFinale) {
    var out = [gap(3), P([T('A signé le Membre '), T(st.config.tresorier, { b: true }), T(',')]), P([T('Trésorier de la ' + st.config.chapelle)])];
    if (motionFinale) out.push(gap(2), P([T('Je formule la motion que ce rapport soit adopté tel que lu.')]), P([T('Motion !', { b: true })]));
    return out;
  }
  function sigEtat(st) {
    return [gap(5), P([T('Le Trésorier de la ' + st.config.chapelle)], 'right'), P([T(st.config.tresorier, { b: true })], 'right')];
  }

  /* ---------- Rapport du trésorier (mensuelle) ---------- */
  function rapportMensuel(st, seId) {
    var se = st.seances.filter(function (s) { return s.id === seId; })[0];
    var prev = seancePrev(st, se);
    // Les ventes d'articles sont suivies à part : ni leurs encaissements, ni leurs reversements, ni leur argent ne figurent au rapport
    var vts = st.rubriques.filter(function (r) { return r.vente; });
    var horsVente = function (o) { return !vts.some(function (r) { return r.id === o.rubriqueId; }); };
    var ouverture = prev ? soldeCaisse(st, prev.date) - vts.reduce(function (a, r) { return a + soldeRubrique(st, r, prev.date); }, 0) : (st.config.soldeInitial || 0);
    var ops = (prev ? opsPeriode(st, prev.date, se.date, true) : opsPeriode(st, st.config.dateInitial, se.date, false)).filter(horsVente);
    var rubs = rubsOrdered(st), ch = st.config.chapelle;
    var recettes = [], depenses = [], autres = [], totR = 0, totD = 0;

    rubs.forEach(function (r) {
      var lr = ops.filter(function (o) { return o.rubriqueId === r.id && o.sens === 'R'; });
      var sr = lr.reduce(function (a, o) { return a + o.montant; }, 0);
      totR += sr;
      if (sr) {
        var sub = [];
        if (r.detail) {
          var parM = {}, anon = 0, order = [];
          lr.forEach(function (o) { if (o.membreId) { if (!(o.membreId in parM)) { parM[o.membreId] = 0; order.push(o.membreId); } parM[o.membreId] += o.montant; } else anon += o.montant; });
          order.forEach(function (id) { var m = membre(st, id); sub.push({ level: 1, runs: [T((m ? m.nom : 'Adhérent supprimé') + ' : '), T(xaf(parM[id]))] }); });
          if (anon) sub.push({ level: 1, runs: [T('Collecte globale : '), T(xaf(anon))] });
        }
        var item = { r: r, total: sr, sub: sub };
        (r.type === 'affecte' ? autres : recettes).push(item);
      }
    });
    var depMap = {};
    ops.filter(function (o) { return o.sens === 'D'; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (o) {
      totD += o.montant;
      var dl = depLabel(st, o), key = o.rubriqueId ? o.rubriqueId : 'F|' + norm(o.libelle);
      if (!(key in depMap)) { depMap[key] = { lab: dl, total: 0 }; depenses.push(depMap[key]); }
      depMap[key].total += o.montant;
    });

    var blocks = entete(st);
    blocks.push(P([T(ordinal(se.numero) + ' CONFERENCE MENSUELLE de la ' + ch, { b: true, u: true })], 'center'));
    blocks.push(P([T('Rapport du trésorier de la ' + ch, { b: true, u: true })], 'center'));
    blocks.push(gap(4));
    blocks.push(P([T('Nous commençons et terminons nos travaux par la prière.')], 'justify'));
    blocks.push(P([T('« ' + st.config.verset + ' » ', { b: true }), T(st.config.versetRef + '.', { b: true })], 'justify'));
    blocks.push(P([T('Le présent rapport s\'articule autour de 06 principaux points à savoir : Recettes, Dépenses, Solde en caisse, Analyse du budget, Recommandation et remerciements.')], 'justify'));
    blocks.push(P([T('Nous débutons la mensuelle avec un solde de '), T(xaf(ouverture), { b: true }), T('.')]));

    // I. Recettes
    blocks.push({ t: 'h', num: 'I.', text: 'Recettes' });
    var items = [];
    recettes.forEach(function (it) {
      items.push({ level: 0, runs: [T(it.r.nom + ' : '), T(xaf(it.total), { b: true })] });
      it.sub.forEach(function (s) { items.push(s); });
    });
    if (autres.length === 1) {
      var a = autres[0];
      items.push({ level: 0, runs: [T('Autres recettes : ' + a.r.nom + ' '), T(xaf(a.total), { b: true })] });
      a.sub.forEach(function (s) { items.push(s); });
    } else if (autres.length > 1) {
      items.push({ level: 0, runs: [T('Autres recettes :')] });
      autres.forEach(function (a) {
        items.push({ level: 1, runs: [T(a.r.nom + ' : '), T(xaf(a.total), { b: true })] });
        a.sub.forEach(function (s) { items.push({ level: 2, runs: s.runs }); });
      });
    }
    var nonDet = ops.filter(function (o) { return o.lot && o.montant > 0; }).reduce(function (a, o) { return a + o.montant; }, 0);
    if (nonDet) { totR += nonDet; items.push({ level: 0, runs: [T('Recettes dont le détail est en attente : '), T(xaf(nonDet), { b: true })] }); }
    if (items.length) blocks.push({ t: 'bullets', items: items }); else blocks.push(P([T('Néant.')]));
    blocks.push(P([T('Total recettes : ' + xaf(totR), { b: true })]));

    // II. Dépenses
    blocks.push({ t: 'h', num: 'II.', text: 'Dépenses' });
    if (depenses.length) blocks.push({ t: 'bullets', items: depenses.map(function (d) { return { level: 0, runs: [T(d.lab + ' : '), T(xaf(d.total), { b: true })] }; }) });
    else blocks.push(P([T('Néant.')]));
    blocks.push(P([T('Total dépenses : ' + xaf(totD), { b: true })]));

    // III. Solde
    var solde = ouverture + totR - totD;
    blocks.push({ t: 'h', num: 'III.', text: 'Solde en caisse', tail: [T(' (' + xaf(ouverture) + ' + ' + xaf(totR) + ' - ' + xaf(totD) + ') = '), T(xaf(solde), { b: true })] });
    var fa = fondsAffectes(st, se.date).filter(function (x) { return !x.rub.vente; });
    if (fa.length) {
      var somme = fa.reduce(function (s, x) { return s + x.solde; }, 0);
      var det = fa.map(function (x) { return x.rub.nom + ' ' + xaf(x.solde); }).join(' + ');
      blocks.push(P([T('Solde réel : ', { b: true, u: true }), T(xaf(solde) + ' - (' + det + ') = '), T(xaf(solde - somme), { b: true })]));
    }

    // IV. Analyse du budget
    var ex = exerciceAt(st, se.date);
    var ab = analyseBudget(st, ex, se.date);
    blocks.push({ t: 'h', num: 'IV.', text: 'Analyse du budget' });
    if (ab.rows.length) {
      ['R', 'D'].forEach(function (k, i) {
        blocks.push({
          t: 'table', label: [T((i ? 'B. ' : 'A. ')), T(i ? 'Dépenses' : 'Recettes', { b: true, u: true })], caption: i ? 'Dépenses' : 'Recettes', widths: [0.38, 0.16, 0.16, 0.16, 0.14], align: ['left', 'right', 'right', 'right', 'right'],
          head: ['Désignation', 'Budget', 'Réalisations', 'Écart', 'Pourcentage'],
          body: ab.rows.map(function (r) { return [k === 'D' ? r.nomD : r.nom, num(r.budget), num(r[k]), num(r[k] - r.budget), pct(r[k], r.budget)]; }),
          foot: ['Total', num(ab.budget), num(ab[k]), num(ab[k] - ab.budget), pct(ab[k], ab.budget, true)]
        });
      });
      blocks.push(P([T('Le budget de la ' + ch + ' est équilibré en recettes et en dépenses à '), T(xaf(ab.budget), { b: true }),
        T(' et présente un taux de réalisation de '), T(pct(ab.R, ab.budget, true) + ' %', { b: true }), T(' en recettes et de '),
        T(pct(ab.D, ab.budget, true) + ' %', { b: true }), T(' en dépenses.')], 'justify'));
    } else {
      blocks.push(P([T('Le budget de l\'exercice ' + ex.libelle + ' n\'a pas encore été saisi.')]));
    }

    // V. Recommandation
    blocks.push({ t: 'h', num: 'V.', text: 'Recommandation' });
    var rec = (se.recommandation || '').trim();
    if (rec) rec.split(/\n+/).forEach(function (l) { if (l.trim()) blocks.push(P([T(l.trim())], 'justify')); });
    if ((se.motion || '').trim()) { blocks.push({ t: 'keep', h: 22 }); blocks.push(P([T(se.motion.trim(), { b: true })], 'justify')); blocks.push(P([T('Motion !', { b: true })])); }
    if (!rec && !(se.motion || '').trim()) blocks.push(P([T('Néant.')]));

    // VI. Remerciements
    blocks.push({ t: 'keep', h: 62 });
    blocks.push({ t: 'h', num: 'VI.', text: 'Remerciements' });
    blocks.push(P([T(st.config.remerciements)], 'justify'));
    blocks = blocks.concat(signature(st, true));
    return { title: 'Rapport trésorier ' + ordinal(se.numero) + ' mensuelle', file: 'Rapport tresorier ' + ordinal(se.numero) + ' mensuelle ' + se.date, blocks: blocks, chiffres: { ouverture: ouverture, R: totR, D: totD, solde: solde } };
  }

  /* ---------- État d'une rubrique ---------- */
  function caps(t) { return (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); }
  function dataRubrique(st, rubId, opts) {
    opts = opts || {};
    var r = rub(st, rubId), date = opts.date || today(), ex = exCourant(st);
    var tout = opts.portee === 'tout', from = tout ? st.config.dateInitial : ex.debut;
    var ops = opsPeriode(st, from, date, false).filter(function (o) { return o.rubriqueId === r.id; });
    var parM = {}, rang = {}, anon = 0, totR = 0, totD = 0, dep = [], mo = {}, tm = { E: 0, OM: 0, CH: 0, AR: 0 }, anonM = { E: 0, OM: 0, CH: 0, AR: 0 };
    var cle = function (o) { return o.mode === 'OM' ? 'OM' : o.mode === 'AR' ? 'AR' : o.mode === 'CH' ? 'CH' : 'E'; };
    ops.forEach(function (o, i) {
      if (o.sens === 'R') {
        totR += o.montant; tm[cle(o)] += o.montant;
        if (o.membreId) { parM[o.membreId] = (parM[o.membreId] || 0) + o.montant; var q = mo[o.membreId] = mo[o.membreId] || { E: 0, OM: 0, CH: 0, AR: 0 }; q[cle(o)] += o.montant; if (rang[o.membreId] === undefined) rang[o.membreId] = i; }
        else { anon += o.montant; anonM[cle(o)] += o.montant; }
      }
      else if (o.sens === 'D') { totD += o.montant; dep.push(o); }
    });
    // Promesses restant à verser : le membre qui n'a encore rien donné figure aussi, à sa place dans l'ordre d'enregistrement
    var pr = promessesRubrique(st, r.id, date, from), totP = 0;
    Object.keys(pr).forEach(function (id) {
      if (!pr[id].reste) return; totP += pr[id].reste;
      var t0 = saisieOp(pr[id].items[0].p), av = ops.filter(function (o) { return saisieOp(o) < t0; }).length, rp = isNaN(t0) ? ops.length + 0.5 : av - 0.5;
      if (parM[id] !== undefined) { if (rp < rang[id]) rang[id] = rp; return; }
      parM[id] = 0; mo[id] = { E: 0, OM: 0, CH: 0, AR: 0 }; rang[id] = rp;
    });
    // Versé avant LB ACH (déjà remis) : en tête, dans l'ordre de la liste reprise ; puis les membres classés qui n'ont encore rien versé
    var obj = aObjectifs(r), av = {}, totAvant = 0, repDate = r.reprise && r.reprise.date || '';
    Object.keys((r.reprise && r.reprise.m) || {}).forEach(function (id, j) {
      var a = reprisMembre(r, id, date, from); if (!a || !membre(st, id)) return;
      av[id] = a; totAvant += a;
      if (parM[id] === undefined) { parM[id] = 0; mo[id] = { E: 0, OM: 0, CH: 0, AR: 0 }; }
      rang[id] = -100000 + j;
    });
    if (obj) Object.keys(r.objectifs.m || {}).concat(Object.keys(r.objectifs.perso || {})).forEach(function (id) { if (parM[id] !== undefined || !membre(st, id) || !attenduMembre(r, id)) return; parM[id] = 0; mo[id] = { E: 0, OM: 0, CH: 0, AR: 0 }; rang[id] = 1e9; });
    var lignes = Object.keys(parM).map(function (id) {
      var m = membre(st, id), p = pr[id] ? pr[id].reste : 0, a = av[id] || 0, v = parM[id] + a, o = obj ? attenduMembre(r, id) : 0;
      return { nom: m ? m.nom : 'Adhérent supprimé', montant: v, recu: parM[id], avant: a, prom: p, total: v + p, rang: rang[id], modes: mo[id], cat: obj ? catMembre(r, id) + (objPerso(r, id) ? '*' : '') : '', obj: o, reste: o ? Math.max(0, o - v) : 0 };
    });
    // Par défaut, dans l'ordre où les contributions ont été enregistrées (premier versement de chacun)
    lignes.sort(opts.ordre === 'montant' ? function (a, b) { return b.total - a.total || a.rang - b.rang; } : opts.ordre === 'alpha' ? byName : function (a, b) { return a.rang - b.rang || byName(a, b); });
    var totObj = 0, totReste = 0; lignes.forEach(function (l) { totObj += l.obj; totReste += l.reste; });
    var init = (tout && r.type === 'affecte') ? (r.soldeInitial || 0) : 0;
    var nature = r.liste === 'etat' ? 'etat' : (opts.nature === 'provisoire' || opts.nature === 'definitive' ? opts.nature : (r.ouverte === false ? 'definitive' : 'provisoire'));
    var nModes = ['E', 'OM', 'CH', 'AR'].filter(function (k) { return tm[k]; }).length;
    return { r: r, date: date, ex: ex, tout: tout, lignes: lignes, anon: anon, anonM: anonM, tm: tm, parMode: nModes > 1, totR: totR, totD: totD, dep: dep, init: init, solde: init + totR - totD,
      totP: totP, totG: totR + totAvant + totP, obj: obj, situation: obj || totAvant > 0, totAvant: totAvant, repDate: repDate, totV: totR + totAvant, totObj: totObj, totReste: totReste,
      budget: (r.budgets || {})[ex.id] || 0, def: nature === 'definitive', nature: nature, glob: r.collecte === 'globale',
      collectes: (function () { var m = {}; ops.forEach(function (o) { if (o.sens === 'R') m[o.date] = (m[o.date] || 0) + o.montant; }); return Object.keys(m).sort().map(function (k) { return { date: k, montant: m[k] }; }); })() };
  }
  function modesTexte(tm) { return [['OM', 'Orange Money'], ['E', 'espèces'], ['CH', 'chèques'], ['AR', 'à recevoir']].filter(function (k) { return tm[k[0]]; }).map(function (k) { return k[1] + ' ' + xaf(tm[k[0]]); }).join(', '); }
  var LTIT = { etat: 'ETAT DES CONTRIBUTIONS', provisoire: 'LISTE PROVISOIRE DES CONTRIBUTIONS', definitive: 'LISTE DEFINITIVE DES CONTRIBUTIONS' };
  var LNOM = { etat: 'État ', provisoire: 'Liste provisoire ', definitive: 'Liste définitive ' };
  var LFIC = { etat: 'Etat ', provisoire: 'Liste provisoire ', definitive: 'Liste definitive ' };
  function etatRubrique(st, rubId, opts) {
    var d = dataRubrique(st, rubId, opts), r = d.r;
    var blocks = entete(st);
    blocks.push(P([T(LTIT[d.nature], d.nature === 'provisoire' ? { b: true, u: true, col: 'C00000' } : { b: true, u: true })], 'center'));
    blocks.push(P([T(caps(r.nom), { b: true, size: 13 })], 'center'));
    blocks.push(P([T((d.tout ? (d.r.periode === 'duree' ? 'Depuis l\'ouverture de la campagne' : 'Depuis l\'ouverture de la rubrique') : 'Exercice ' + d.ex.libelle) + (d.nature === 'etat' ? ', situation au ' : ', situation arrêtée au ') + longDate(d.date))], 'center'));
    if (d.nature === 'provisoire' && d.r.delai) blocks.push(P([T('Délai de contribution : ' + longDate(d.r.delai), { b: true, col: 'C00000' })], 'center'));
    if (opts && opts.phases && !d.glob) {
      var ph = phasesRubrique(st, rubId, opts), nC = ph.cols.length + 1, wC = nC <= 3 ? 0.16 : nC === 4 ? 0.14 : 0.12;
      blocks.push(gap(3));
      blocks.push({ t: 'table', caption: 'Contributions par phase (XAF)', coupe: true, widths: [0.07, 1 - 0.07 - nC * wC].concat(Array(nC).fill(wC)), align: ['center', 'left'].concat(Array(nC).fill('right')),
        head: ['N°', 'Noms et prénoms'].concat(ph.cols).concat(['Total']),
        body: ph.lignes.map(function (l, i) { return [l.glob ? '' : pad(i + 1), l.nom].concat(l.vals.map(num)).concat([num(l.total)]); }),
        foot: ['', 'Total'].concat(ph.totaux.map(num)).concat([num(ph.total)]) });
      blocks = blocks.concat(sigEtat(st));
      return { title: LNOM[d.nature] + r.nom, file: LFIC[d.nature] + r.nom + ' par phase ' + d.date, blocks: blocks, chiffres: { R: d.totR, D: d.totD, solde: d.solde, n: d.lignes.length } };
    }
    if (d.obj) blocks.push(P([T('Objectif par catégorie (XAF) : ' + texteCategories(d.r), { b: true })], 'center'));
    else if (d.r.taux) blocks.push(P([T('Montant de contribution attendu par membre : ' + xaf(d.r.taux), { b: true })], 'center'));
    blocks.push(gap(3));
    var body = d.lignes.map(function (l, i) { return [pad(i + 1), l.nom, num(l.montant)]; });
    if (d.anon) body.push(['', 'Collecte globale', num(d.anon)]);
    if (d.glob) { if (d.collectes.length) blocks.push({ t: 'table', caption: 'Collectes', widths: [0.1, 0.6, 0.3], align: ['center', 'left', 'right'], head: ['N°', 'Date de la collecte', 'Montant (XAF)'], body: d.collectes.map(function (c, i) { return [pad(i + 1), frDate(c.date), num(c.montant)]; }), foot: ['', 'Total collecté', num(d.totR)] }); else blocks.push(P([T('Aucune collecte enregistrée à ce jour.')])); }
    else if (body.length && d.situation) {
      // Situation par membre : catégorie, objectif, versé (repris compris), promesse, reste à verser en rouge foncé
      var cel0 = function (v) { return v ? num(v) : ''; }, hO = d.obj, hP = !!d.totP;
      var headS = ['N°', 'Noms et prénoms'].concat(hO ? ['Cat.', 'Objectif'] : []).concat(['Versé']).concat(hP ? ['Promesse'] : []).concat(hO ? ['Reste'] : []);
      var bodyS = d.lignes.map(function (l, i) { return [pad(i + 1), l.nom].concat(hO ? [l.cat, cel0(l.obj)] : []).concat([num(l.montant)]).concat(hP ? [cel0(l.prom)] : []).concat(hO ? [l.obj ? num(l.reste) : ''] : []); });
      if (d.anon) bodyS.push(['', 'Collecte globale'].concat(hO ? ['', ''] : []).concat([num(d.anon)]).concat(hP ? [''] : []).concat(hO ? [''] : []));
      var nNum = (hO ? 2 : 0) + 1 + (hP ? 1 : 0), wN = nNum >= 4 ? 0.14 : nNum === 3 ? 0.16 : nNum === 2 ? 0.17 : 0.22, wCat = hO ? 0.06 : 0;
      var wS = [0.06, 1 - 0.06 - wCat - nNum * wN].concat(hO ? [wCat, wN] : []).concat([wN]).concat(hP ? [wN] : []).concat(hO ? [wN] : []);
      blocks.push({ t: 'table', caption: 'Contributions', widths: wS, align: ['center', 'left'].concat(hO ? ['center', 'right'] : []).concat(['right']).concat(hP ? ['right'] : []).concat(hO ? ['right'] : []),
        head: headS, body: bodyS, rouge: hO ? headS.length - 1 : undefined, coupe: true,
        foot: ['', 'Total'].concat(hO ? ['', num(d.totObj)] : []).concat([num(d.totV)]).concat(hP ? [num(d.totP)] : []).concat(hO ? [num(d.totReste)] : []) });
    }
    else if (body.length && (d.parMode || d.totP)) {
      var ks = ['E', 'OM', 'CH', 'AR'].filter(function (k) { return d.tm[k]; }), lib = { E: 'Espèces', OM: 'Orange Money', CH: 'Chèques', AR: 'À recevoir' }, cel = function (v) { return v ? num(v) : ''; };
      var colsV = d.parMode ? ks : ['V'], nC = colsV.length + (d.totP ? 2 : 1);
      var vals = function (modes, v) { return d.parMode ? ks.map(function (k) { return cel(modes[k]); }) : [cel(v)]; };
      var bodyM = d.lignes.map(function (l, i) { return [pad(i + 1), l.nom].concat(vals(l.modes, l.montant)).concat(d.totP ? [cel(l.prom)] : []).concat([num(l.total)]); });
      if (d.anon) bodyM.push(['', 'Collecte globale'].concat(vals(d.anonM, d.anon)).concat(d.totP ? [''] : []).concat([num(d.anon)]));
      var wC = nC <= 3 ? 0.16 : nC === 4 ? 0.14 : nC === 5 ? 0.125 : 0.11;
      var wM = !d.totP && nC === 4 ? [0.07, 0.37, 0.14, 0.15, 0.13, 0.14] : !d.totP && nC === 3 ? [0.08, 0.44, 0.15, 0.16, 0.17] : [0.07, 1 - 0.07 - nC * wC].concat(Array(nC).fill(wC));
      blocks.push({ t: 'table', caption: 'Contributions', widths: wM, align: ['center', 'left'].concat(Array(nC).fill('right')), fs: nC >= 6 ? 8.5 : undefined,
        head: ['N°', 'Noms et prénoms'].concat(d.parMode ? ks.map(function (k) { return lib[k]; }) : ['Versé']).concat(d.totP ? ['Promesse'] : []).concat(['Total']), body: bodyM,
        foot: ['', d.totP ? 'Total' : 'Total collecté'].concat(d.parMode ? ks.map(function (k) { return num(d.tm[k]); }) : [num(d.totR)]).concat(d.totP ? [num(d.totP)] : []).concat([num(d.totG)]) });
    }
    else if (body.length) blocks.push({ t: 'table', caption: 'Contributions', widths: [0.1, 0.6, 0.3], align: ['center', 'left', 'right'], head: ['N°', 'Noms et prénoms', 'Montant (XAF)'], body: body, foot: ['', 'Total collecté', num(d.totR)] });
    else blocks.push(P([T('Aucune contribution enregistrée à ce jour.')]));
    if (d.def && d.dep.length) {
      blocks.push(gap(2));
      blocks.push({ t: 'table', caption: 'Dépenses', widths: [0.2, 0.5, 0.3], align: ['center', 'left', 'right'], head: ['Date', 'Libellé', 'Montant (XAF)'], body: d.dep.map(function (o) { return [frDate(o.date), o.libelle || r.libDepense || r.nom, num(o.montant)]; }), foot: ['', 'Total dépensé', num(d.totD)] });
    }
    blocks.push(gap(2));
    var items = [];
    if (d.def && d.init) items.push({ level: 0, runs: [T('Solde reporté : '), T(xaf(d.init), { b: true })] });
    var nVerse = d.lignes.filter(function (l) { return l.montant > 0; }).length;
    if (!d.glob && d.obj) items.push({ level: 0, runs: [T('Membres suivis : '), T(String(d.lignes.length), { b: true }), T(', dont ' + nVerse + ' ayant versé')] });
    else if (!d.glob) items.push({ level: 0, runs: [T('Nombre de contributeurs : '), T(String(d.lignes.length), { b: true })] });
    if (d.totAvant) {
      items.push({ level: 0, runs: [T('Versé jusqu\'au ' + longDate(d.repDate) + ', déjà remis : '), T(xaf(d.totAvant), { b: true })] });
      items.push({ level: 0, runs: [T('Reçu depuis : '), T(xaf(d.totR), { b: true })].concat(d.parMode ? [T(' (' + modesTexte(d.tm) + ')')] : []) });
      items.push({ level: 0, runs: [T('Total versé : '), T(xaf(d.totV), { b: true })] });
    }
    else items.push({ level: 0, runs: [T(d.totP ? 'Total reçu : ' : 'Total collecté : '), T(xaf(d.totR), { b: true })].concat(d.parMode ? [T(' (' + modesTexte(d.tm) + ')')] : []) });
    if (d.totP) {
      items.push({ level: 0, runs: [T('Promesses restant à verser : '), T(xaf(d.totP), { b: true })] });
      items.push({ level: 0, runs: [T('Total général, promesses comprises : '), T(xaf(d.totG), { b: true })] });
    }
    if (d.obj && d.lignes.some(function (l) { return /\*/.test(l.cat); })) items.push({ level: 0, runs: [T('* Objectif fixé individuellement.')] });
    if (d.obj) {
      items.push({ level: 0, runs: [T('Objectif total : '), T(xaf(d.totObj), { b: true }), T(', soit un taux de réalisation de '), T(pct(d.totV, d.totObj, true) + ' %', { b: true })] });
      items.push({ level: 0, runs: [T('Reste à verser pour atteindre les objectifs : '), T(xaf(d.totReste), { b: true, col: '8B0000' })] });
    }
    if (d.budget && (!d.tout || d.r.type === 'affecte')) items.push({ level: 0, runs: [T(d.r.type === 'affecte' ? 'Objectif de la collecte : ' : 'Objectif de l\'exercice : '), T(xaf(d.budget), { b: true }), T(', soit un taux de réalisation de '), T(pct(d.totR, d.budget, true) + ' %', { b: true })] });
    if (d.def) {
      items.push({ level: 0, runs: [T('Total dépensé : '), T(xaf(d.totD), { b: true })] });
      items.push({ level: 0, runs: [T('Solde de la rubrique : '), T(xaf(d.solde), { b: true })] });
    }
    blocks.push({ t: 'bullets', items: items });
    blocks = blocks.concat(sigEtat(st));
    return { title: LNOM[d.nature] + r.nom, file: LFIC[d.nature] + r.nom + ' ' + d.date, blocks: blocks, chiffres: { R: d.totR, D: d.totD, solde: d.solde, n: d.lignes.length } };
  }
  /* Numéro Orange Money du trésorier pour les versements, écrit « 6XX XX XX XX » ; vide s'il n'est pas renseigné. */
  function numeroOM(st) {
    var d = String(st.config.numeroOM || '').replace(/\D/g, '').replace(/^237(?=\d{9}$)/, '');
    return /^6\d{8}$/.test(d) ? d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 7) + ' ' + d.slice(7) : '';
  }
  /* Ligne de paiement des messages privés ; avec le numéro Orange Money, on demande le justificatif en réponse (WhatsApp) ou le SMS de confirmation (SMS). */
  function ligneVersement(st, g, sms, tu) {
    var n = numeroOM(st); if (!n) return tu ? 'Merci de te rapprocher du trésorier.' : 'Merci de vous rapprocher du trésorier.';
    return (tu ? 'Tu peux verser par Orange Money au ' + g(n) + ', frais de retrait inclus, ou te rapprocher du trésorier.\n' : 'Vous pouvez verser par Orange Money au ' + g(n) + ', frais de retrait inclus, ou vous rapprocher du trésorier.\n') +
      (sms ? 'Après un transfert, merci de faire suivre le SMS de confirmation à ce numéro.' : 'Après un transfert, merci d\'envoyer la capture ou le reçu en réponse à ce message.');
  }
  /* Frais de retrait Orange Money estimés (taux réglable dans Réglages, 1,24 % par défaut : 124 F pour 10 000 F). */
  /* Frais de retrait Orange Money : 1 % + 0,2 % de taxe = 1,2 %, plus 4 F fixes (124 F pour 10 000, 1 204 F pour 100 000). */
  function tauxFraisOM(st) { var t = st.config.fraisOM; return t === undefined || t === null || t === '' || isNaN(+t) ? 1.2 : +t; }
  function fixeFraisOM(st) { var f = st.config.fraisOMFixe; return f === undefined || f === null || f === '' || isNaN(+f) ? 4 : +f; }
  function fraisRetrait(st, montant) { return montant > 0 ? Math.round(montant * tauxFraisOM(st) / 100 + fixeFraisOM(st)) : 0; }
  /* Versement reçu par Orange Money sans les frais de retrait : le membre est crédité du montant reçu moins ces frais
     (10 000 reçus, 124 de frais, 9 876 crédités). Les frais retenus restent sur le compte pour payer le retrait. */
  function deduireFrais(st, o, brut) { var f = fraisRetrait(st, brut); o.brut = brut; o.fraisRetenus = f; o.montant = Math.max(0, brut - f); delete o.sansFrais; return o; }
  function sansDeduction(o) { if (o.brut) o.montant = o.brut; delete o.brut; delete o.fraisRetenus; delete o.sansFrais; return o; }
  /* Versements reçus par Orange Money pour lesquels le membre n'a pas ajouté les frais de retrait. */
  function sansFraisOM(st, date) {
    var l = st.operations.filter(function (o) { return o.sens === 'R' && o.mode === 'OM' && o.sansFrais && valid(st, o) && o.date <= (date || today()); });
    return { ops: l, n: l.length, frais: l.reduce(function (a, o) { return a + fraisRetrait(st, o.montant); }, 0) };
  }
  /* Moment de la saisie d'une opération, lu dans son identifiant (horodaté à la création) ; NaN si inconnu. */
  function saisieOp(o) { var t = parseInt(String(o.id || '').slice(0, 8), 36); return t > 1.5e12 && t < 4e12 ? t : NaN; }
  /* Suivi du compte Orange Money depuis le dernier contrôle : votre part ne bouge pas avec les opérations de la chapelle,
     sauf les frais de retrait non payés par les membres sur les versements saisis depuis. Le solde attendu suit les saisies. */
  function suiviOM(st, date) {
    var l = st.controlesOM || [], lo = l[l.length - 1]; if (!lo) return null;
    var part0 = lo.solde - lo.chapelle - (lo.frais || 0), u = 0;
    if (lo.at) st.operations.forEach(function (o) { if (o.sens === 'R' && o.mode === 'OM' && o.sansFrais && valid(st, o) && saisieOp(o) > lo.at) u += fraisRetrait(st, o.montant); });
    var ch = soldeMode(st, 'OM', date || today()), fr = fraisRetrait(st, ch), part = part0 - u;
    // Dette envers la chapelle : l'argent de la chapelle qui manquait au contrôle (les frais de retrait à couvrir viennent en plus)
    var dette = part < 0 ? Math.max(0, Math.min(lo.chapelle - lo.solde, -part)) : 0;
    return { controle: lo, chapelle: ch, frais: fr, part: part, dette: dette, attendu: part + ch + fr, change: ch !== lo.chapelle || u > 0, sansFrais: u };
  }
  /* Un seul nom du trésorier, tel qu'il est saisi dans Réglages, pour les documents comme pour les messages. */
  function nomTresorier(st) { return (st.config.tresorier || '').trim(); }
  function texteListe(st, rubId, opts) {
    var d = dataRubrique(st, rubId, opts), out = [];
    out.push('*' + LTIT[d.nature] + '*');
    out.push('*' + caps(d.r.nom) + '*');
    out.push(st.config.chapelle);
    out.push((d.tout ? (d.r.periode === 'duree' ? 'Depuis l\'ouverture de la campagne' : 'Depuis l\'ouverture de la rubrique') : 'Exercice ' + d.ex.libelle) + ', situation au ' + frDate(d.date));
    if (d.nature === 'provisoire' && d.r.delai) out.push('*Délai de contribution : ' + frDate(d.r.delai) + '*');
    if (opts && opts.phases && !d.glob) {
      var ph = phasesRubrique(st, rubId, opts);
      out.push('(' + ph.cols.concat(['Total']).join(' + ').replace(/ \+ Total$/, ' = Total') + ')', '');
      ph.lignes.forEach(function (l, i) { out.push((l.glob ? '' : (i + 1) + '. ') + l.nom + ' : ' + (l.vals.length > 1 ? l.vals.map(num).join(' + ') + ' = ' : '') + num(l.total)); });
      out.push('');
      ph.cols.forEach(function (c, k) { out.push('*' + c + ' : ' + xaf(ph.totaux[k]) + '*'); });
      out.push('*Total : ' + xaf(ph.total) + '*', '', 'Le Trésorier', nomTresorier(st));
      return out.join('\n');
    }
    if (d.obj) out.push('Objectif par catégorie : ' + texteCategories(d.r));
    else if (d.r.taux) out.push('Montant de contribution attendu par membre : ' + xaf(d.r.taux));
    out.push('');
    if (d.glob) { if (d.collectes.length) d.collectes.forEach(function (c, i) { out.push((i + 1) + '. ' + frDate(c.date) + ' : ' + num(c.montant)); }); else out.push('Aucune collecte enregistrée à ce jour.'); }
    else {
      var mt = function (m) { var p = [['OM', 'OM'], ['E', 'espèces'], ['CH', 'chèque'], ['AR', 'à recevoir']].filter(function (k) { return m[k[0]]; }); return !d.parMode || !p.length ? '' : p.length === 1 ? ' (' + p[0][1] + ')' : ' (' + p.map(function (k) { return k[1] + ' ' + num(m[k[0]]); }).join(' + ') + ')'; };
      var pm = function (l) { return l.prom ? (l.montant ? ' + ' : '') + num(l.prom) + ' promesse' : ''; };
      if (d.lignes.length && d.situation) d.lignes.forEach(function (l, i) { out.push((i + 1) + '. ' + l.nom + (l.cat ? ' (' + l.cat + ')' : '') + ' : ' + num(l.montant) + (l.prom ? ' + ' + num(l.prom) + ' promesse' : '') + (l.obj ? (l.reste ? ', reste ' + num(l.reste) : ', objectif atteint') : '')); });
      else if (d.lignes.length) d.lignes.forEach(function (l, i) { out.push((i + 1) + '. ' + l.nom + ' : ' + (l.montant || !l.prom ? num(l.montant) + mt(l.modes) : '') + pm(l)); });
      else out.push('Aucune contribution enregistrée à ce jour.');
      if (d.anon) out.push('Collecte globale : ' + num(d.anon));
    }
    out.push('');
    if (d.parMode) [['OM', 'Total Orange Money'], ['E', 'Total espèces'], ['CH', 'Total chèques'], ['AR', 'Total à recevoir']].forEach(function (k) { if (d.tm[k[0]]) out.push('*' + k[1] + ' : ' + xaf(d.tm[k[0]]) + '*'); });
    if (d.totAvant) out.push('*Versé jusqu\'au ' + frDate(d.repDate) + ' (déjà remis) : ' + xaf(d.totAvant) + '*', '*Reçu depuis : ' + xaf(d.totR) + '*', '*Total versé : ' + xaf(d.totV) + '*');
    if (d.totP) { if (!d.totAvant) out.push('*Total reçu : ' + xaf(d.totR) + '*'); out.push('*Total promesses : ' + xaf(d.totP) + '*', '*Total général : ' + xaf(d.totG) + '*'); }
    else if (!d.totAvant) out.push('*Total collecté : ' + xaf(d.totR) + '*');
    if (d.obj) out.push('*Objectif total : ' + xaf(d.totObj) + '*', '*Reste à verser : ' + xaf(d.totReste) + '*');
    if (d.budget && (!d.tout || d.r.type === 'affecte')) out.push('Objectif : ' + xaf(d.budget) + ', soit ' + pct(d.totR, d.budget, true) + ' %');
    if (d.def) { out.push('Total dépensé : ' + xaf(d.totD)); out.push('Solde de la rubrique : ' + xaf(d.solde)); }
    out.push('');
    out.push('Le Trésorier');
    out.push(nomTresorier(st));
    return out.join('\n');
  }

  /* ---------- Listes d'un article en vente ---------- */
  var VTIT = { doit: 'RESTE A PAYER', paye: 'PAIEMENTS RECUS', tous: 'POINT DES VENTES' };
  var VNOM = { doit: 'Reste à payer ', paye: 'Ont payé ', tous: 'Point des ventes ' };
  function dataVentes(st, rid, opts) {
    opts = opts || {};
    var f = VTIT[opts.filtre] ? opts.filtre : 'doit', tv = ventesArticle(st, rid);
    var lignes = tv.lignes.filter(function (l) { return l.qte && (f === 'tous' || (f === 'doit' ? l.reste > 0 : l.reste <= 0)); }).sort(byName);
    var t = { qte: 0, du: 0, paye: 0, reste: 0 }, r = rub(st, rid);
    lignes.forEach(function (l) { t.qte += l.qte; t.du += l.du; t.paye += l.paye; t.reste += Math.max(0, l.reste); });
    var rev = st.operations.filter(function (o) { return o.rubriqueId === rid && o.sens === 'D' && valid(st, o); }).reduce(function (a, o) { return a + o.montant; }, 0);
    return { r: r, f: f, date: opts.date || today(), lignes: lignes, t: t, tv: tv, rev: rev, ben: r.type === 'affecte' ? (r.beneficiaire || '') : '' };
  }
  function etatVentes(st, rid, opts) {
    var d = dataVentes(st, rid, opts), blocks = entete(st);
    blocks.push(P([T(VTIT[d.f], { b: true, u: true })], 'center'));
    blocks.push(P([T(caps(d.r.nom), { b: true, size: 13 })], 'center'));
    blocks.push(P([T('Situation au ' + longDate(d.date))], 'center'));
    if (d.r.montantDefaut) blocks.push(P([T('Prix de l\'exemplaire : ' + xaf(d.r.montantDefaut), { b: true })], 'center'));
    blocks.push(gap(3));
    if (!d.lignes.length) blocks.push(P([T(d.f === 'doit' ? 'Tout le monde a payé.' : d.f === 'paye' ? 'Aucun paiement complet à ce jour.' : 'Aucun exemplaire remis à ce jour.')]));
    else if (d.f === 'paye') blocks.push({ t: 'table', caption: 'Ont payé', widths: [0.08, 0.5, 0.17, 0.25], align: ['center', 'left', 'center', 'right'], head: ['N°', 'Noms et prénoms', 'Exemplaires', 'Payé (XAF)'],
      body: d.lignes.map(function (l, i) { return [pad(i + 1), l.nom, String(l.qte), num(l.paye)]; }), foot: ['', 'Total', String(d.t.qte), num(d.t.paye)] });
    else blocks.push({ t: 'table', caption: d.f === 'doit' ? 'Reste à payer' : 'Exemplaires remis', widths: [0.07, 0.33, 0.17, 0.15, 0.13, 0.15], align: ['center', 'left', 'center', 'right', 'right', 'right'], head: ['N°', 'Noms et prénoms', 'Exemplaires', 'Dû', 'Payé', 'Reste'],
      body: d.lignes.map(function (l, i) { return [pad(i + 1), l.nom, String(l.qte), num(l.du), num(l.paye), num(Math.max(0, l.reste))]; }), foot: ['', 'Total', String(d.t.qte), num(d.t.du), num(d.t.paye), num(d.t.reste)] });
    blocks.push(gap(2));
    blocks.push({ t: 'bullets', items: [
      { level: 0, runs: [T('Exemplaires remis : '), T(String(d.tv.qte), { b: true })] },
      { level: 0, runs: [T('Total encaissé : '), T(xaf(d.tv.paye), { b: true })] },
      { level: 0, runs: [T('Reste à encaisser : '), T(xaf(d.tv.reste), { b: true }), T(d.tv.nDoit ? ' (' + d.tv.nDoit + ' personne' + (d.tv.nDoit > 1 ? 's' : '') + ')' : '')] }]
      .concat(d.f === 'tous' && d.r.type === 'affecte' ? [
        { level: 0, runs: [T('Reversé' + (d.ben ? ' à ' + d.ben : '') + ' : '), T(xaf(d.rev), { b: true })] },
        { level: 0, runs: [T('Reste à reverser : '), T(xaf(d.tv.paye - d.rev), { b: true })] }] : []) });
    blocks = blocks.concat(sigEtat(st));
    return { title: VNOM[d.f] + d.r.nom, file: VNOM[d.f] + d.r.nom + ' ' + d.date, blocks: blocks, chiffres: d.t };
  }
  function texteVentes(st, rid, opts) {
    var d = dataVentes(st, rid, opts), out = [];
    out.push('*' + VTIT[d.f] + '*'); out.push('*' + caps(d.r.nom) + '*'); out.push(st.config.chapelle); out.push('Situation au ' + frDate(d.date));
    if (d.r.montantDefaut) out.push('Prix de l\'exemplaire : ' + xaf(d.r.montantDefaut));
    out.push('');
    if (d.f === 'doit' && d.lignes.length) { out.push('Les personnes ci-dessous sont priées de régler leur exemplaire auprès du trésorier :'); out.push(''); }
    if (!d.lignes.length) out.push(d.f === 'doit' ? 'Tout le monde a payé.' : d.f === 'paye' ? 'Aucun paiement complet à ce jour.' : 'Aucun exemplaire remis à ce jour.');
    d.lignes.forEach(function (l, i) {
      var q = l.qte > 1 ? ' (' + l.qte + ' exemplaires)' : '';
      if (d.f === 'doit') out.push((i + 1) + '. ' + l.nom + q + ' : ' + num(l.reste) + (l.paye ? ' (déjà payé ' + num(l.paye) + ')' : ''));
      else if (d.f === 'paye') out.push((i + 1) + '. ' + l.nom + q + ' : ' + num(l.paye));
      else out.push((i + 1) + '. ' + l.nom + q + ' : ' + (l.reste > 0 ? (l.paye ? 'payé ' + num(l.paye) + ', reste ' : 'doit ') + num(l.reste) : 'payé'));
    });
    out.push('');
    if (d.f === 'doit') out.push('*Reste à payer : ' + xaf(d.t.reste) + '*');
    else if (d.f === 'paye') out.push('*Total payé : ' + xaf(d.t.paye) + '*');
    else {
      out.push('Exemplaires remis : ' + d.tv.qte); out.push('*Total encaissé : ' + xaf(d.tv.paye) + '*'); out.push('Reste à encaisser : ' + xaf(d.tv.reste));
      if (d.r.type === 'affecte') { out.push('Reversé' + (d.ben ? ' à ' + d.ben : '') + ' : ' + xaf(d.rev)); out.push('Reste à reverser : ' + xaf(d.tv.paye - d.rev)); }
    }
    out.push(''); out.push('Le Trésorier'); out.push(nomTresorier(st));
    return out.join('\n');
  }

  /* ---------- Relances des contributions ---------- */
  /* Numéro camerounais complet au format international sans « + » (237 et 9 chiffres), sinon ''. */
  function telWa(tel) {
    var d = String(tel || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.length === 9) d = '237' + d;
    return /^237[236]\d{8}$/.test(d) ? d : '';
  }
  /* Tous les adhérents, inscrits ou non, qui n'ont rien versé à la rubrique, ou moins que le montant attendu par membre. */
  function aRelancer(st, rid, opts) {
    opts = opts || {};
    var r = rub(st, rid), e = exCourant(st), p = r.periode === 'duree' ? { debut: st.config.dateInitial, fin: '9999-12-31' } : e, tot = {}, rel = {};
    st.operations.forEach(function (o) { if (o.rubriqueId === rid && o.sens === 'R' && o.membreId && valid(st, o) && o.date >= p.debut && o.date <= p.fin) tot[o.membreId] = (tot[o.membreId] || 0) + o.montant; });
    // Historique des relances : nombre, et dernière date et canal
    (st.relances || []).forEach(function (x) {
      if (x.rubriqueId !== rid) return;
      var p = rel[x.membreId] || { n: 0, date: '' }; p.n++; if (x.date >= p.date) { p.date = x.date; p.canal = x.canal; } rel[x.membreId] = p;
    });
    var et = etapeRelance(r, null, st, r.culte ? 'culte' : null);
    // Rubrique contribuée le jour du culte : ceux qui ont une promesse à verser, et, tant que le culte est à venir, ceux qui n'ont rien donné
    var pr = r.culte ? promessesRubrique(st, rid) : {}, etP = r.culte ? etapeRelance(r, null, st, 'promesse') : null, avant = !r.culte || !!prochainEvenement(r);
    // La séance à venir commence après la séance précédente (ou après la situation reprise) : qui a donné depuis n'est plus relancé,
    // quel que soit le montant, car l'objectif n'est pas une obligation
    var evP = r.culte ? prochainEvenement(r) : null, borne = '', seance = {};
    if (evP) {
      evenements(r).forEach(function (x) { if (x.date < evP.date && x.date > borne) borne = x.date; });
      if (r.reprise && r.reprise.date && r.reprise.date < evP.date && r.reprise.date > borne) borne = r.reprise.date;
      st.operations.forEach(function (o) { if (o.rubriqueId === rid && o.sens === 'R' && o.membreId && valid(st, o) && o.date > borne) seance[o.membreId] = (seance[o.membreId] || 0) + o.montant; });
    }
    return st.membres.filter(function (m) { return !m.exempt; }).map(function (m) {
      var v = (tot[m.id] || 0) + reprisMembre(r, m.id, today(), p.debut), rl = rel[m.id] || null, q = pr[m.id], at = attenduMembre(r, m.id);
      if (q && q.reste > 0) return { m: m, verse: v, promis: q.promis, reste: q.reste, motif: 'promesse', tel: telWa(m.tel), relance: rl, aFaire: !rl || !!(etP && rl.date < etP.date) };
      if (!avant) return null;
      if (r.culte) { if (seance[m.id] || (at && v >= at)) return null; }
      else if (!(!v || (at && v < at))) return null;
      return { m: m, verse: v, attendu: at, cat: catMembre(r, m.id), perso: objPerso(r, m.id) > 0, reste: at ? Math.max(0, at - v) : 0, motif: r.culte ? 'culte' : 'contribution', tel: telWa(m.tel), relance: rl, aFaire: !rl || !!(et && rl.date < et.date) };
    }).filter(Boolean)
      .sort(function (a, b) { return (b.aFaire ? 1 : 0) - (a.aFaire ? 1 : 0) || byName(a.m, b.m); });
  }
  /* Relances prévues : nombre de jours avant le délai (14 et 3 par défaut). */
  var RELANCES_DEFAUT = [14, 3];
  function joursAvant(iso, n) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] - n)).toISOString().slice(0, 10); }
  /* Dates de l'événement (une, ou plusieurs comme les grandes quêtes de l'Opération construction), dans l'ordre. */
  function evenements(r) { return (r.evenements || []).filter(function (e) { return e && e.date; }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
  function prochainEvenement(r, date) { date = date || today(); return evenements(r).filter(function (e) { return e.date >= date; })[0] || null; }
  /* Relances prévues, en jours avant l'échéance (0 = le jour même) : le délai de contribution s'il est fixé,
     sinon chacune des dates de l'événement. */
  /* Rubrique contribuée le jour du culte : relances avant chaque culte, puis, avec st, avant l'échéance des promesses non soldées. */
  function datesRelance(r, st) {
    var js = (r.relances || RELANCES_DEFAUT).filter(function (n) { return n >= 0; }).sort(function (a, b) { return b - a; });
    var refs = r.culte ? evenements(r).map(function (e) { return { date: e.date, lib: e.lib || '', kind: 'culte' }; }) : r.delai ? [{ date: r.delai, lib: '', delai: true }] : evenements(r), out = [];
    if (r.culte && st) {
      var vu = {}, pr = promessesRubrique(st, r.id, '9999-12-31');
      Object.keys(pr).forEach(function (k) { var m = membre(st, k); if (!m || m.exempt) return; pr[k].items.forEach(function (it) { if (it.reste > 0 && !vu[it.echeance]) { vu[it.echeance] = 1; refs.push({ date: it.echeance, lib: '', kind: 'promesse' }); } }); });
      refs.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    }
    refs.forEach(function (rf) { js.forEach(function (n, i) { out.push({ n: i + 1, jours: n, date: joursAvant(rf.date, n), ref: rf.date, lib: rf.lib || '', delai: !!rf.delai, kind: rf.kind || 'contribution' }); }); });
    return out;
  }
  /* Relance en cours : la dernière date prévue déjà atteinte, tant que son échéance n'est pas dépassée. */
  function etapeRelance(r, date, st, kind) {
    date = date || today(); var e = null;
    datesRelance(r, st).forEach(function (x) { if ((!kind || x.kind === kind) && x.ref >= date && x.date <= date && (!e || x.date >= e.date)) e = x; });
    return e;
  }
  /* Rendez-vous d'agenda des relances prévues à venir : 8 h 00 (heure de Douala, UTC+1), notification à l'heure du rendez-vous. */
  function agendaRelances(st, rid, url) {
    var r = rub(st, rid), auj = today(), avant8h = new Date().getHours() < 8;
    // Seulement les relances encore à venir : celle du jour n'est gardée qu'avant 8 h
    return datesRelance(r, st).filter(function (x) { return x.date > auj || (x.date === auj && avant8h); }).map(function (x) {
      var d = x.date.replace(/-/g, ''), pm = x.kind === 'promesse', ord = x.n === 1 ? '1re' : x.n + 'e';
      return { n: x.n, date: x.date, kind: x.kind, debut: d + 'T070000Z', fin: d + 'T071500Z', uid: 'relance-' + r.id + '-' + (pm ? 'p' : '') + x.n + '-' + d + '@lb-ach',
        titre: pm ? ord + ' relance des promesses : ' + r.nom + ' (échéance du ' + frDate(x.ref) + ')' : ord + ' relance : ' + r.nom + (x.delai ? '' : x.kind === 'culte' ? ' (culte du ' + frDate(x.ref) + ')' : ' (échéance du ' + frDate(x.ref) + ')'),
        texte: (pm ? 'Promesses attendues au plus tard le ' + frDate(x.ref) : x.delai ? 'Clôture des contributions le ' + frDate(r.delai) : (x.kind === 'culte' ? 'Culte' : 'Échéance') + (x.lib ? ' « ' + x.lib + ' »' : '') + ' le ' + frDate(x.ref)) + '. Ouvrir LB ACH, rubrique « ' + r.nom + ' », partie Relance.' + (url ? ' ' + url : '') };
    });
  }
  /* Fichier agenda : un événement de 8 h par entrée, avec une alerte à l'heure ; rrule pour un rappel annuel. */
  function icsFichier(prodid, evs) {
    var esc = function (t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); };
    var now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LB ACH//' + prodid + '//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    evs.forEach(function (e) {
      l.push('BEGIN:VEVENT', 'UID:' + e.uid, 'DTSTAMP:' + now, 'DTSTART:' + e.debut, 'DTEND:' + e.fin);
      if (e.rrule) l.push('RRULE:' + e.rrule);
      l.push('SUMMARY:' + esc(e.titre), 'DESCRIPTION:' + esc(e.texte), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.titre), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    l.push('END:VCALENDAR');
    // Lignes longues repliées (une espace en tête de la suite), comme le veut le format des agendas
    var plie = function (x) { var o = []; while (x.length > 30) { o.push(x.slice(0, 30)); x = ' ' + x.slice(30); } o.push(x); return o.join('\r\n'); };
    return l.map(plie).join('\r\n') + '\r\n';
  }
  function icsRelances(st, rid, url) { return icsFichier('Relances', agendaRelances(st, rid, url)); }
  /* Rubriques dont une relance prévue est atteinte et qui ont encore des membres à relancer pour celle-ci. */
  function relancesAFaire(st, date) {
    return rubsOrdered(st).filter(function (r) { return r.ouverte !== false && !r.vente && !r.divers && !r.anniv && r.collecte !== 'globale'; }).map(function (r) {
      var e = etapeRelance(r, date, st); if (!e) return null;
      var n = aRelancer(st, r.id).filter(function (x) { return x.aFaire; }).length;
      return n ? { r: r, etape: e, n: n } : null;
    }).filter(Boolean);
  }
  /* gras : objet et date entourés d'astérisques, que WhatsApp affiche en gras (pas dans un SMS). */
  function phraseDelai(r, gras) {
    var g = function (t) { return gras ? '*' + t + '*' : t; };
    if (!r.delai) {
      var ev = prochainEvenement(r);
      return ev ? 'La prochaine échéance des contributions « ' + g(r.nom) + ' » est fixée au ' + g(frDate(ev.date)) + (ev.lib ? ' (' + ev.lib + ')' : '') + '.' : 'Les contributions « ' + g(r.nom) + ' » sont en cours.';
    }
    return r.delai < today() ? 'Le délai des contributions « ' + g(r.nom) + ' » était fixé au ' + g(frDate(r.delai)) + '.' : 'Les contributions « ' + g(r.nom) + ' » se clôturent le ' + g(frDate(r.delai)) + '.';
  }
  /* SMS : caractères hors de l'alphabet des SMS remplacés, pour payer le moins de SMS possible. */
  function gsm7(t) {
    var map = { 'ô': 'o', 'ê': 'e', 'â': 'a', 'î': 'i', 'û': 'u', 'ç': 'c', 'ë': 'e', 'ï': 'i', 'Ô': 'O', 'Ê': 'E', 'Â': 'A', 'Î': 'I', 'Û': 'U', 'È': 'E', 'À': 'A', '«': '"', '»': '"', '’': "'", '\u00a0': ' ', '\u202f': ' ' };
    return String(t).replace(/«\s*/g, '"').replace(/\s*»/g, '"').replace(/[ôêâîûçëïÔÊÂÎÛÈÀ’\u00a0\u202f]/g, function (c) { return map[c]; });
  }
  /* « de l'Opération construction », ou « de la contribution « Retraite » » pour un nom qui ne commence pas par une voyelle. */
  var VOY = /^[aeiouyhàâäéèêëîïôöûüAEIOUYHÀÂÄÉÈÊËÎÏÔÖÛÜ]/;
  function deRub(r) { return VOY.test(r.nom) ? 'de l\'' + r.nom : 'de la contribution « ' + r.nom + ' »'; }
  function pourRub(r) { return VOY.test(r.nom) ? 'pour l\'' + r.nom : 'pour la contribution « ' + r.nom + ' »'; }
  /* « La clôture de l'Opération construction pour l'année 2026 » ; le libellé de la date dit de quelle phase il s'agit. */
  function sujetCulte(r, ev) {
    var lib = (ev.lib || '').trim().replace(/^(la|le|les)\s+/i, '').replace(/^l'/i, '');
    return (lib ? 'La ' + lib.charAt(0).toLowerCase() + lib.slice(1) + ' ' + deRub(r) : 'La contribution « ' + r.nom + ' »') + ' pour l\'année ' + ev.date.slice(0, 4);
  }
  function phraseCulte(r, gras) {
    var g = function (t) { return gras ? '*' + t + '*' : t; }, ev = prochainEvenement(r);
    if (!ev) return phraseDelai(r, gras);
    return sujetCulte(r, ev) + (ev.date === today() ? ' a lieu aujourd\'hui, lors du culte du ' : ' aura lieu lors du culte du ') + g(dateCulte(ev.date)) + '.';
  }
  /* Rappel d'une promesse : quand elle a été faite, ce qui a été reçu depuis, ce qui reste et pour quand. */
  function lignesPromesse(st, r, mid, g, tu) {
    var q = promessesRubrique(st, r.id)[mid]; if (!q || !q.reste) return [];
    var its = q.items.filter(function (it) { return it.reste > 0; }), it0 = its[0], ev = evenements(r).filter(function (e) { return e.date === it0.p.date; })[0];
    var promis = its.reduce(function (a, it) { return a + it.p.montant; }, 0), deja = promis - q.reste, ech = longDate(it0.echeance), l = [];
    var af = tu ? 'tu as fait' : 'vous avez fait';
    if (its.length > 1) l.push((tu ? 'Tu as fait' : 'Vous avez fait') + ' des promesses ' + pourRub(r) + ' pour un total de ' + xaf(promis) + '.');
    else if (ev) l.push('Lors de ' + sujetCulte(r, ev).replace(/^La /, 'la ') + ', au culte du ' + dateCulte(ev.date) + ', ' + af + ' une promesse de ' + xaf(promis) + '.');
    else l.push('Le ' + dateCulte(it0.p.date) + ', ' + af + ' une promesse de ' + xaf(promis) + ' ' + pourRub(r) + '.');
    if (deja > 0) l.push('Sauf erreur de notre part, nous en avons déjà reçu ' + xaf(deja) + '. Il reste ' + g(xaf(q.reste)) + ', attendus au plus tard le ' + g(ech) + '.');
    else l.push(its.length > 1 ? 'Sauf erreur de notre part, nous ne les avons pas encore reçues. Elles sont attendues au plus tard le ' + g(ech) + '.' : 'Sauf erreur de notre part, nous ne l\'avons pas encore reçue. Elle est attendue au plus tard le ' + g(ech) + '.');
    return l;
  }
  /* Objectif du membre (catégorie ou montant attendu), ce qu'il a versé et ce qui lui reste. */
  function lignesObjectif(x, g, tu) {
    if (!x.attendu) return [];
    var l = [x.perso ? (tu ? 'Ton' : 'Votre') + ' objectif pour l\'année est de ' + xaf(x.attendu) + '.' : x.cat ? (tu ? 'Ta' : 'Votre') + ' catégorie est la ' + x.cat + ' (' + xaf(x.attendu) + ' pour l\'année).' : 'Le montant attendu par membre est de ' + xaf(x.attendu) + '.'];
    // Pas de « il reste » : l'objectif n'est pas une obligation
    l.push(x.verse ? 'Sauf erreur de notre part, ' + (tu ? 'tu as' : 'vous avez') + ' déjà versé ' + xaf(x.verse) + '.' : 'Sauf erreur de notre part, nous n\'avons pas encore enregistré de versement de ' + (tu ? 'ta' : 'votre') + ' part.');
    return l;
  }
  /* Message privé de relance, au nom de l'adhérent. */
  function messageRelance(st, rid, mid, sms) {
    var r = rub(st, rid), m = membre(st, mid), x = aRelancer(st, rid).filter(function (y) { return y.m.id === mid; })[0] || { verse: 0 };
    // Le président du bureau en cours est salué par sa fonction ; le reste du message est le même
    var pres = norm(fonctionDe(st, exCourant(st), m.id) || '') === 'PRESIDENT';
    var g = function (t) { return sms ? t : '*' + t + '*'; }, n = numeroOM(st), preuve = sms ? 'Après le transfert, merci de faire suivre le SMS de confirmation à ce numéro.' : 'Après le transfert, merci d\'envoyer la capture ou le reçu en réponse à ce message.';
    // Entre membres on se tutoie ; le président est vouvoyé
    var tu = !pres, l = [pres ? 'Bonjour Président,' : 'Bonjour membre ' + m.nom + ','], t;
    if (x.motif === 'promesse') {
      l = l.concat(lignesPromesse(st, r, mid, g, tu));
      l.push(n ? (tu ? 'Tu peux' : 'Vous pouvez') + ' verser ce montant par Orange Money au ' + g(n) + ', frais de retrait inclus, ou le remettre au trésorier.' : 'Merci de le remettre au trésorier.');
      if (n) l.push(preuve);
      l.push('Le Trésorier, ' + nomTresorier(st)); t = l.join('\n'); return sms ? gsm7(t) : t;
    }
    if (r.culte && prochainEvenement(r)) {
      l.push(phraseCulte(r, !sms));
      l = l.concat(lignesObjectif(x, g, tu));
      l.push(tu ? (n ? 'Si tu ne peux pas venir au culte, tu peux envoyer ta contribution par Orange Money au ' + g(n) + ', frais de retrait inclus, ou la remettre au trésorier avant le culte.' : 'Si tu ne peux pas venir au culte, merci de remettre ta contribution au trésorier avant le culte.')
        : (n ? 'Si vous ne pouvez pas venir au culte, vous pouvez envoyer votre contribution par Orange Money au ' + g(n) + ', frais de retrait inclus, ou la remettre au trésorier avant le culte.' : 'Si vous ne pouvez pas venir au culte, merci de remettre votre contribution au trésorier avant le culte.'));
      if (n) l.push(preuve);
      l.push('Le Trésorier, ' + nomTresorier(st)); t = l.join('\n'); return sms ? gsm7(t) : t;
    }
    l.push(phraseDelai(r, !sms));
    if (x.cat || x.perso) l = l.concat(lignesObjectif(x, g, tu));
    else if (x.attendu && x.verse) l.push('Sauf erreur de notre part, nous avons enregistré ' + xaf(x.verse) + ' sur les ' + xaf(x.attendu) + ' attendus par membre. Il reste ' + xaf(x.reste) + '.');
    else l.push('Sauf erreur de notre part, nous n\'avons pas encore enregistré ' + (tu ? 'ta' : 'votre') + ' contribution' + (x.attendu ? ' (' + xaf(x.attendu) + ' attendus par membre)' : '') + '.');
    l.push(ligneVersement(st, function (t) { return sms ? t : '*' + t + '*'; }, sms, tu));
    l.push('Le Trésorier, ' + nomTresorier(st));
    var t = l.join('\n');
    return sms ? gsm7(t) : t;
  }
  /* Rappel pour le groupe, avec ou sans les noms. */
  function texteRappel(st, rid, opts) {
    opts = opts || {};
    if ((rub(st, rid) || {}).culte) { var tc = rappelCulte(st, rub(st, rid), opts); if (tc) return tc; }
    var r = rub(st, rid), list = aRelancer(st, rid, opts), ech = r.delai || (prochainEvenement(r) || {}).date, passe = ech && ech < today(), out = [];
    out.push('*RAPPEL*'); out.push('*' + caps(r.nom) + '*'); out.push(st.config.chapelle); out.push('');
    out.push(phraseDelai(r, true));
    if (aObjectifs(r)) out.push('Objectif par catégorie : ' + texteCategories(r) + '.');
    else if (r.taux) out.push('Montant attendu par membre : ' + xaf(r.taux) + '.');
    out.push('');
    var fin = 'se rapprocher du trésorier' + (ech && !passe ? ' avant cette date.' : '.'), avecObj = r.taux || aObjectifs(r);
    if (opts.noms && list.length) {
      out.push('Sauf erreur de notre part, les membres suivants n\'ont pas encore ' + (avecObj ? 'versé toute leur contribution' : 'contribué') + ' :');
      list.slice().sort(function (a, b) { return byName(a.m, b.m); }).forEach(function (x, i) { out.push((i + 1) + '. ' + x.m.nom + (x.attendu && x.verse ? ' (reste ' + num(x.reste) + ')' : '')); });
      out.push(''); out.push('Ils sont priés de ' + fin);
    } else out.push('Les membres qui n\'ont pas encore contribué sont priés de ' + fin);
    if (numeroOM(st)) out.push('Versement possible par Orange Money au *' + numeroOM(st) + '*, frais de retrait inclus.', 'Après un transfert, merci d\'envoyer la capture ou le reçu au trésorier, en privé.');
    out.push('Merci à tous ceux qui ont déjà contribué.');
    out.push(''); out.push('Le Trésorier'); out.push(nomTresorier(st));
    return out.join('\n');
  }

  /* Rappel pour le groupe d'une rubrique contribuée le jour du culte : avant le culte, l'annonce ; ensuite, les promesses à verser. */
  function phaseCulte(st, r) {
    var ev = prochainEvenement(r), etC = etapeRelance(r, null, st, 'culte');
    var dus = aRelancer(st, r.id).filter(function (x) { return x.motif === 'promesse'; });
    return ev && (etC || !dus.length) ? 'culte' : dus.length ? 'promesse' : ev ? 'culte' : '';
  }
  function rappelCulte(st, r, opts) {
    var ph = phaseCulte(st, r); if (!ph) return '';
    var n = numeroOM(st), out = ['*RAPPEL*', '*' + caps(r.nom) + '*', st.config.chapelle, ''];
    if (ph === 'culte') {
      out.push(phraseCulte(r, true));
      if (n) out.push('Les membres qui seront absents peuvent envoyer leur contribution par Orange Money au *' + n + '*, frais de retrait inclus, ou la remettre au trésorier avant le culte.', 'Après le transfert, merci d\'envoyer la capture ou le reçu au trésorier, en privé.');
      else out.push('Les membres qui seront absents sont priés de remettre leur contribution au trésorier avant le culte.');
    } else {
      var dus = aRelancer(st, r.id).filter(function (x) { return x.motif === 'promesse'; }), pr = promessesRubrique(st, r.id), its = [];
      dus.forEach(function (x) { pr[x.m.id].items.forEach(function (it) { if (it.reste > 0) its.push(it); }); });
      var auj = today(), echs = its.map(function (it) { return it.echeance; }).sort(), ech = echs.filter(function (d) { return d >= auj; })[0] || echs[echs.length - 1];
      var jours = its.map(function (it) { return it.p.date; }).filter(function (d, i, a) { return a.indexOf(d) === i; }), ev = jours.length === 1 ? evenements(r).filter(function (e) { return e.date === jours[0]; })[0] : null;
      out.push((ev ? 'Les promesses faites lors de ' + sujetCulte(r, ev).replace(/^La /, 'la ') + ', au culte du ' + dateCulte(ev.date) + ',' : 'Les promesses faites ' + pourRub(r)) + ' sont attendues au plus tard le *' + longDate(ech) + '*.');
      if (opts.noms) {
        out.push('', 'Sauf erreur de notre part, il reste à verser :');
        dus.slice().sort(function (a, b) { return byName(a.m, b.m); }).forEach(function (x, i) { out.push((i + 1) + '. ' + x.m.nom + ' : ' + num(x.reste)); });
        out.push('');
      } else out.push('Les membres qui ont fait une promesse sont priés de la verser avant cette date.');
      if (n) out.push('Versement possible par Orange Money au *' + n + '*, frais de retrait inclus, ou auprès du trésorier.', 'Après un transfert, merci d\'envoyer la capture ou le reçu au trésorier, en privé.');
      else out.push('Versement auprès du trésorier.');
      out.push('Merci à tous ceux qui ont déjà honoré leur promesse.');
    }
    out.push('', 'Le Trésorier', nomTresorier(st));
    return out.join('\n');
  }

  function bilanRubrique(st, r, date) {
    date = date || today();
    var e = exerciceAt(st, date) || exCourant(st), debut = r.periode === 'duree' ? st.config.dateInitial : e.debut, t = totaux(st, r, debut, date);
    var report = r.type === 'affecte' && r.periode !== 'duree' ? soldeRubrique(st, r, joursAvant(debut, 1)) : r.type === 'affecte' ? (r.soldeInitial || 0) : 0;
    return { debut: debut, campagne: r.periode === 'duree', report: report, R: t.R, D: t.D, reste: report + t.R - t.D, reserve: r.type === 'affecte' };
  }
  /* ---------- Remise de l'argent d'une rubrique au bénéficiaire ----------
     Tous les frais Orange Money sont pris sur l'argent de la collecte (à la charge du bénéficiaire), jamais sur l'argent du trésorier.
     Sur le compte, l'argent Orange Money de la rubrique comprend les frais de retrait versés par les membres (ou retenus sur leurs versements). */
  var ENVOI_OM = { taux: 0.2, fixe: 4 }; // frais d'envoi Orange Money : 0,2 % + 4 F (250 500 F : 505 F)
  function fraisEnvoi(st, montant) { return montant > 0 ? Math.round(montant * ENVOI_OM.taux / 100 + ENVOI_OM.fixe) : 0; }
  function prepRemise(st, r, mode, fraisAffiches) {
    var b = bilanRubrique(st, r), inOM = 0, inE = 0, inAR = 0, inCH = 0, prov = 0, dOM = 0, dE = 0, dCH = 0, auj = today();
    st.operations.forEach(function (o) {
      if (o.rubriqueId !== r.id || !valid(st, o) || o.date < b.debut || o.date > auj) return;
      if (o.sens === 'R') { if (o.mode === 'OM') { inOM += o.montant; prov += o.fraisRetenus !== undefined ? o.fraisRetenus : o.sansFrais ? 0 : fraisRetrait(st, o.montant); } else if (o.mode === 'AR') inAR += o.montant; else if (o.mode === 'CH') inCH += o.montant; else inE += o.montant; }
      else if (o.sens === 'D') { if (o.mode === 'OM') dOM += o.montant; else if (o.mode === 'CH') dCH += o.montant; else dE += o.montant; }
    });
    var O = Math.max(0, inOM - dOM), E = Math.max(0, inE - dE), P = inOM ? Math.round(prov * O / inOM) : 0, CH = Math.max(0, inCH - dCH), res = { O: O, E: E, P: P, AR: inAR, CH: CH, mode: mode, rien: !O && !E && !CH };
    var tr = tauxFraisOM(st) / 100, fr = fixeFraisOM(st), te = ENVOI_OM.taux / 100, fe = ENVOI_OM.fixe, fa = fraisAffiches > 0 ? fraisAffiches : 0;
    if (mode === 'especes') { res.W = O ? Math.floor((O + P - fr) / (1 + tr)) : 0; res.fraisRetrait = O ? O + P - res.W : 0; res.remis = res.W + E; }
    else {
      var T = O + P + (mode === 'om' ? E : 0);
      res.S = !T ? 0 : fa ? T - fa : Math.floor((T - fe) / (1 + te)); res.t = T - res.S; res.netBenef = res.S - fraisRetrait(st, res.S); res.especes = mode === 'om' ? 0 : E;
    }
    return res;
  }
  /* ---------- État général : chaque adhérent, chaque rubrique, à une date ---------- */
  function etatGeneral(st, date) {
    date = date || today();
    var ex = exerciceAt(st, date) || exCourant(st), tot = {}, a = {};
    var debutR = function (r) { return r.periode === 'duree' ? st.config.dateInitial : ex.debut; };
    st.operations.forEach(function (o) {
      if (o.sens !== 'R' || !o.membreId || !valid(st, o) || o.date > date) return;
      var r = rub(st, o.rubriqueId); if (!r || r.vente || r.collecte === 'globale' || o.date < debutR(r)) return;
      a[o.rubriqueId] = true; var k = o.membreId + '|' + o.rubriqueId; tot[k] = (tot[k] || 0) + o.montant;
    });
    rubsOrdered(st).forEach(function (r) {
      if (r.vente || r.collecte === 'globale' || !r.reprise || !r.reprise.m) return;
      Object.keys(r.reprise.m).forEach(function (mid) { var v = reprisMembre(r, mid, date, debutR(r)); if (!v) return; a[r.id] = true; var k = mid + '|' + r.id; tot[k] = (tot[k] || 0) + v; });
    });
    var rs = rubsOrdered(st).filter(function (r) { return !r.vente && r.collecte !== 'globale' && (a[r.id] || ((r.taux || aObjectifs(r)) && r.ouverte !== false)); });
    var ms = st.membres.filter(function (m) { return !m.exempt || rs.some(function (r) { return tot[m.id + '|' + r.id]; }); }).sort(byName), body = [], rouge = {}, totR = rs.map(function () { return 0; }), grand = 0, avecTaux = false;
    ms.forEach(function (m, mi) {
      var t = 0, row = [String(mi + 1), m.nom];
      rs.forEach(function (r, ri) {
        var v = tot[m.id + '|' + r.id] || 0; t += v; totR[ri] += v;
        var at = attenduMembre(r, m.id);
        if (at) avecTaux = true;
        if (at && !m.exempt && v > 0 && v < at) rouge[mi + ':' + (ri + 2)] = true;
        row.push(v ? num(v) : '');
      });
      grand += t; row.push(t ? num(t) : ''); body.push(row);
    });
    var nc = rs.length + 3, wNom = 0.2, wNum = 0.035, wCol = (1 - wNom - wNum) / (rs.length + 1);
    var blocks = entete(st);
    blocks.push(P([T('ÉTAT GÉNÉRAL DES CONTRIBUTIONS', { b: true, u: true })], 'center'));
    blocks.push(P([T('Exercice ' + ex.libelle + ', situation au ' + frDate(date), { i: true })], 'center'));
    if (avecTaux) blocks.push(P([T('Montants en XAF. En rouge : montant attendu par membre pas encore atteint.', { size: 9 })], 'center'));
    else blocks.push(P([T('Montants en XAF.', { size: 9 })], 'center'));
    blocks.push({ t: 'table', caption: 'Contributions par adhérent', fs: rs.length > 8 ? 7.5 : 8.5,
      widths: [wNum, wNom].concat(rs.map(function () { return wCol; })).concat([wCol]),
      align: ['center', 'left'].concat(rs.map(function () { return 'right'; })).concat(['right']),
      head: ['N°', 'Adhérent'].concat(rs.map(function (r) { return r.nom; })).concat(['Total']),
      body: body, rougeCells: rouge, coupe: true, foot: ['', 'Total'].concat(totR.map(function (v) { return num(v); })).concat([num(grand)]) });
    blocks = blocks.concat(sigEtat(st));
    return { title: 'État général des contributions', file: 'Etat general des contributions ' + date, paysage: true, blocks: blocks, chiffres: { total: grand, rubriques: rs.length, membres: ms.length } };
  }
  /* Liste des adhérents : tous, inscrits ou non, par ordre alphabétique ; fonction au bureau et inscription de l'exercice. */
  function telLisible(tel) { var d = String(tel || '').replace(/\D/g, '').replace(/^(00)?237(?=\d{9}$)/, ''); return d.length === 9 ? d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 7) + ' ' + d.slice(7) : String(tel || ''); }
  function listeAdherents(st, opts) {
    opts = opts || {};
    var ex = exCourant(st), tel = !!opts.tel, lexo = ex.libelle.replace(' (exemple)', ''), nIns = 0;
    var ms = st.membres.slice().sort(byName);
    var body = ms.map(function (m, i) {
      var ins = (m.inscrits || []).indexOf(ex.id) >= 0; if (ins) nIns++;
      return [pad(i + 1), m.nom, fonctionDe(st, ex, m.id) || '', ins ? 'Oui' : 'Non'].concat(tel ? [telLisible(m.tel)] : []);
    });
    var blocks = entete(st);
    blocks.push(P([T('LISTE DES ADHÉRENTS', { b: true, u: true })], 'center'));
    blocks.push(P([T('Situation au ' + longDate(today()))], 'center'));
    blocks.push(gap(3));
    blocks.push({ t: 'table', caption: 'Adhérents', coupe: true, widths: tel ? [0.07, 0.4, 0.2, 0.13, 0.2] : [0.08, 0.52, 0.24, 0.16], align: ['center', 'left', 'left', 'center'].concat(tel ? ['left'] : []),
      head: ['N°', 'Noms et prénoms', 'Fonction', 'Inscrit ' + lexo].concat(tel ? ['Téléphone'] : []), body: body });
    blocks.push({ t: 'bullets', items: [{ level: 0, runs: [T('Nombre d\'adhérents : '), T(String(ms.length), { b: true })] }, { level: 0, runs: [T('Inscrits pour l\'exercice ' + lexo + ' : '), T(String(nIns), { b: true })] }] });
    blocks = blocks.concat(sigEtat(st));
    return { title: 'Liste des adhérents', file: 'Liste des adherents ' + today(), blocks: blocks };
  }
  function texteAdherents(st, opts) {
    opts = opts || {};
    var ex = exCourant(st), out = ['*LISTE DES ADHÉRENTS*', st.config.chapelle, 'Situation au ' + frDate(today()), ''];
    st.membres.slice().sort(byName).forEach(function (m, i) {
      var f = fonctionDe(st, ex, m.id), t = opts.tel ? telLisible(m.tel) : '';
      out.push((i + 1) + '. ' + m.nom + (f ? ' (' + f + ')' : '') + (t ? ' : ' + t : ''));
    });
    out.push('', 'Nombre d\'adhérents : ' + st.membres.length, '', 'Le Trésorier', nomTresorier(st));
    return out.join('\n');
  }
  /* Texte WhatsApp de l'état général : une ligne par adhérent ; « versé/attendu » quand le montant attendu n'est pas atteint. */
  function texteGeneral(st, date) {
    date = date || today();
    var d = etatGeneral(st, date), t = d.blocks.filter(function (b) { return b.t === 'table'; })[0], rs = t.head.slice(2, -1), out = [];
    var rubs = rubsOrdered(st).filter(function (r) { return rs.indexOf(r.nom) >= 0; });
    out.push('*ÉTAT GÉNÉRAL DES CONTRIBUTIONS*', st.config.chapelle, 'Exercice ' + (exerciceAt(st, date) || exCourant(st)).libelle + ', situation au ' + frDate(date), '');
    t.body.forEach(function (row) {
      var parts = [];
      rs.forEach(function (nm, i) { var c = row[i + 2]; if (!c) return; var r = rubs.filter(function (x) { return x.nom === nm; })[0]; var mm = st.membres.filter(function (x) { return x.nom === row[1]; })[0], at = r && mm ? attenduMembre(r, mm.id) : 0; parts.push(nm + ' ' + c + (at && t.rougeCells[(+row[0] - 1) + ':' + (i + 2)] ? '/' + num(at) : '')); });
      out.push(row[0] + '. ' + row[1] + ' : ' + (parts.length ? parts.join(' · ') + ' · *Total ' + row[row.length - 1] + '*' : 'aucune contribution'));
    });
    out.push('', '*Total général : ' + xaf(d.chiffres.total) + '*', '', 'Le Trésorier', nomTresorier(st));
    return out.join('\n');
  }
  /* Une cellule d'une colonne « rouge » s'écrit en rouge quand elle porte un montant non nul. */
  function enRouge(b, i, c, ri) { if (b.rougeCells) return ri !== undefined && !!b.rougeCells[ri + ':' + i]; return b.rouge === i && c !== '' && c !== '0' && c !== undefined; }
  /* ---------- Relevé d'un adhérent ---------- */
  function releveMembre(st, membreId, opts) {
    opts = opts || {};
    var m = membre(st, membreId), date = opts.date || today(), ex = exCourant(st);
    var ops = opsPeriode(st, ex.debut, date, false).filter(function (o) { var r = rub(st, o.rubriqueId); return o.membreId === m.id && o.sens === 'R' && !(r && r.vente); }).sort(parRubrique(st));
    var tot = 0, parR = {};
    ops.forEach(function (o) { tot += o.montant; (parR[o.rubriqueId] = parR[o.rubriqueId] || []).push(o); });
    // Versé avant LB ACH, en tête de sa rubrique
    rubsOrdered(st).forEach(function (r) { var a = r.vente ? 0 : reprisMembre(r, m.id, date, ex.debut); if (!a) return; tot += a; (parR[r.id] = parR[r.id] || []).unshift({ date: r.reprise.date || '', montant: a, avant: true }); });
    var dt = function (o) { return o.avant ? (o.date ? 'au ' + frDate(o.date) : 'avant') : frDate(o.date); }, nomR = function (r) { var c = catMembre(r, m.id); return r.nom + (c ? ' (cat. ' + c + ')' : ''); };
    // Versé au regard du montant attendu : sur l'exercice, ou sur toute la campagne pour une rubrique suivie sur sa durée
    var verseCible = function (r) { var p = r.periode === 'duree' ? { debut: st.config.dateInitial, fin: date } : { debut: ex.debut, fin: date }, v = 0;
      st.operations.forEach(function (o) { if (o.rubriqueId === r.id && o.sens === 'R' && o.membreId === m.id && valid(st, o) && o.date >= p.debut && o.date <= p.fin) v += o.montant; }); return v + reprisMembre(r, m.id, date, ex.debut); };
    var rubsR = rubsOrdered(st).filter(function (r) { return !r.vente && (parR[r.id] || (!m.exempt && attenduMembre(r, m.id) && r.ouverte !== false && r.collecte !== 'globale')); });
    var avecReste = !m.exempt && rubsR.some(function (r) { return attenduMembre(r, m.id); }), body = [], gras = [], totReste = 0;
    rubsR.forEach(function (r) {
      var l = parR[r.id] || [], somme = l.reduce(function (a, o) { return a + o.montant; }, 0), at = attenduMembre(r, m.id), reste = at && !m.exempt ? Math.max(0, at - verseCible(r)) : null;
      if (reste !== null) totReste += reste;
      var cr = function (v) { return avecReste ? [v] : []; };
      if (!l.length) body.push([nomR(r), '', '0'].concat(cr(num(reste))));
      else if (l.length === 1) body.push([nomR(r), dt(l[0]), num(l[0].montant)].concat(cr(reste === null ? '' : num(reste))));
      else {
        l.forEach(function (o) { body.push([nomR(r), dt(o), num(o.montant)].concat(cr(''))); });
        gras.push(body.length); body.push(['Sous-total ' + nomR(r), '', num(somme)].concat(cr(reste === null ? '' : num(reste))));
      }
    });
    var blocks = entete(st);
    blocks.push(P([T('RELEVE DES CONTRIBUTIONS', { b: true, u: true })], 'center'));
    blocks.push(P([T(m.nom, { b: true, size: 13 })], 'center'));
    blocks.push(P([T('Exercice ' + ex.libelle + ', situation au ' + longDate(date))], 'center'));
    blocks.push(gap(3));
    if (body.length) {
      blocks.push(avecReste
        ? { t: 'table', caption: 'Versements', widths: [0.44, 0.16, 0.2, 0.2], align: ['left', 'center', 'right', 'right'], head: ['Rubrique', 'Date', 'Montant (XAF)', 'Reste (XAF)'], body: body, bold: gras, rouge: 3, foot: ['Total', '', num(tot), num(totReste)] }
        : { t: 'table', caption: 'Versements', widths: [0.5, 0.2, 0.3], align: ['left', 'center', 'right'], head: ['Rubrique', 'Date', 'Montant (XAF)'], body: body, bold: gras, foot: ['Total', '', num(tot)] });
    }
    if (!ops.length) blocks.push(P([T('Aucun versement enregistré sur l\'exercice.')]));
    // Promesses faites le jour du culte : montant promis et ce qui reste à verser
    var pms = []; promessesMembre(st, m.id).forEach(function (y) { y.x.items.forEach(function (it) { pms.push([y.r.nom, frDate(it.p.date), num(it.p.montant), num(it.reste)]); }); });
    if (pms.length) {
      var pmT = promessesMembre(st, m.id).reduce(function (a, y) { return { p: a.p + y.x.promis, r: a.r + y.x.reste }; }, { p: 0, r: 0 });
      blocks.push(gap(2));
      blocks.push({ t: 'table', caption: 'Promesses', widths: [0.44, 0.16, 0.2, 0.2], align: ['left', 'center', 'right', 'right'], head: ['Rubrique', 'Date', 'Promis (XAF)', 'Reste (XAF)'], body: pms, rouge: 3, foot: ['Total', '', num(pmT.p), num(pmT.r)] });
    }
    var vm = ventesMembre(st, m.id);
    if (vm.length) {
      var tv = { du: 0, paye: 0, reste: 0 };
      vm.forEach(function (x) { tv.du += x.ligne.du; tv.paye += x.ligne.paye; tv.reste += x.ligne.reste; });
      blocks.push(gap(2));
      blocks.push({ t: 'table', caption: 'Articles pris', widths: [0.31, 0.17, 0.18, 0.16, 0.18], align: ['left', 'center', 'right', 'right', 'right'], head: ['Article', 'Exemplaires', 'Dû', 'Payé', 'Reste'],
        body: vm.map(function (x) { return [x.r.nom, String(x.ligne.qte), num(x.ligne.du), num(x.ligne.paye), num(x.ligne.reste)]; }), foot: ['Total', '', num(tv.du), num(tv.paye), num(tv.reste)] });
    }
    blocks = blocks.concat(sigEtat(st));
    return { title: 'Relevé ' + m.nom, file: 'Releve ' + m.nom + ' ' + date, blocks: blocks, chiffres: { total: tot } };
  }

  /* ---------- Situation de caisse ---------- */
  function situation(st, opts) {
    opts = opts || {};
    var date = opts.date || today(), ex = exCourant(st);
    var caisse = soldeCaisse(st, date), fa = fondsAffectes(st, date);
    var somme = fa.reduce(function (s, x) { return s + x.solde; }, 0);
    var body = [], tr = 0, td = 0;
    rubsOrdered(st).forEach(function (r) {
      var t = totaux(st, r, ex.debut, date); if (!t.R && !t.D) return;
      tr += t.R; td += t.D;
      body.push([r.nom + (r.vente ? ' (vente)' : r.type === 'affecte' ? ' (fonds affecté)' : ''), num(t.R), num(t.D), num(t.R - t.D)]);
    });
    var tf = totalFonctionnement(st, ex.debut, date);
    if (tf) { td += tf; body.push(['Fonctionnement', num(0), num(tf), num(-tf)]); }
    var nd = st.operations.filter(function (o) { return o.lot && o.date >= ex.debut && o.date <= date; }).reduce(function (a, o) { return a + o.montant; }, 0);
    if (nd) { tr += nd; body.push(['Détail en attente', num(nd), num(0), num(nd)]); }
    var blocks = entete(st);
    blocks.push(P([T('SITUATION DE LA CAISSE', { b: true, u: true })], 'center'));
    blocks.push(P([T('Exercice ' + ex.libelle + ', au ' + longDate(date))], 'center'));
    blocks.push(gap(3));
    var items = [{ level: 0, runs: [T('Solde en caisse : '), T(xaf(caisse), { b: true })] },
      { level: 1, runs: [T('en espèces : '), T(xaf(soldeMode(st, 'E', date)))] },
      { level: 1, runs: [T('sur Orange Money : '), T(xaf(soldeMode(st, 'OM', date)))] }].concat(soldeMode(st, 'CH', date) ? [{ level: 1, runs: [T('en chèques à remettre : '), T(xaf(soldeMode(st, 'CH', date)))] }] : []).concat(aRecevoir(st, date).map(function (x) { return { level: 1, runs: [T('à recevoir de ' + x.det + ' : '), T(xaf(x.montant))] }; }));
    if (fa.length) {
      items.push({ level: 0, runs: [T((fa.some(function (x) { return x.rub.vente; }) ? 'Fonds affectés et ventes d\'articles' : 'Fonds affectés') + ' compris dans ce solde :')] });
      fa.forEach(function (x) { items.push({ level: 1, runs: [T(x.rub.nom + ' : '), T(xaf(x.solde))] }); });
      items.push({ level: 0, runs: [T('Solde réel disponible : '), T(xaf(caisse - somme), { b: true })] });
    }
    var ap = assessParoisse(st, ex, date);
    if (ap && ap.rows.length) {
      items.push({ level: 0, runs: [T((ap.rub.libDepense || 'Assessment de la paroisse') + ' : fixé '), T(xaf(ap.fixe), { b: true }), T(', versé '), T(xaf(ap.verse), { b: true }), T(', reste à verser '), T(xaf(ap.reste), { b: true })] });
    }
    blocks.push({ t: 'bullets', items: items });
    if (body.length) {
      blocks.push(gap(2));
      blocks.push({ t: 'table', caption: 'Mouvements de l\'exercice', widths: [0.43, 0.19, 0.19, 0.19], align: ['left', 'right', 'right', 'right'], head: ['Rubrique', 'Encaissé', 'Dépensé', 'Écart'], body: body, foot: ['Total', num(tr), num(td), num(tr - td)] });
    }
    blocks = blocks.concat(sigEtat(st));
    return { title: 'Situation de caisse', file: 'Situation caisse ' + date, blocks: blocks, chiffres: { caisse: caisse, disponible: caisse - somme } };
  }

  /* ---------- Rendu HTML (aperçu) ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function runsHtml(runs) {
    return runs.map(function (r) {
      var s = esc(r.text);
      if (r.b) s = '<strong>' + s + '</strong>';
      if (r.i) s = '<em>' + s + '</em>';
      if (r.u) s = '<u>' + s + '</u>';
      if (r.size) s = '<span style="font-size:' + (r.size / 11) + 'em">' + s + '</span>';
      if (r.col) s = '<span style="color:#' + r.col + '">' + s + '</span>';
      return s;
    }).join('');
  }
  function toHtml(doc) {
    var h = '';
    doc.blocks.forEach(function (b) {
      if (b.t === 'p') h += '<p class="d-p' + (b.tight ? ' d-tight' : '') + '" style="text-align:' + b.align + '">' + runsHtml(b.runs) + '</p>';
      else if (b.t === 'gap') h += '<div style="height:' + b.h + 'mm"></div>';
      else if (b.t === 'sig2') h += '<div class="d-sig2"><div>' + b.left.map(function (l, i) { return i ? '<strong>' + esc(l) + '</strong>' : esc(l); }).join('<br><br><br>') + '</div><div style="text-align:right">' + b.right.map(function (l, i) { return i ? '<strong>' + esc(l) + '</strong>' : esc(l); }).join('<br><br><br>') + '</div></div>';
      else if (b.t === 'logos') h += '<div class="d-logos" style="justify-content:' + (b.mode === 'deux' ? 'space-between' : 'center') + '"><img src="' + b.src + '" alt="Logo de l\'Église presbytérienne camerounaise">' + (b.mode === 'deux' ? '<img src="' + b.src + '" alt="">' : '') + '</div>';
      else if (b.t === 'h') h += '<p class="d-h"><strong>' + b.num + ' <u>' + esc(b.text) + '</u> :</strong>' + (b.tail ? runsHtml(b.tail) : '') + '</p>';
      else if (b.t === 'bullets') h += '<div class="d-ul">' + b.items.map(function (it) { return '<div class="d-li" style="padding-left:' + (1.2 + (it.level || 0) * 1.4) + 'em"><span class="d-bul">•</span>' + runsHtml(it.runs) + '</div>'; }).join('') + '</div>';
      else if (b.t === 'table') {
        if (b.label) h += '<p class="d-p">' + runsHtml(b.label) + '</p>';
        h += '<div class="d-tw"><table class="d-t"><thead><tr><th colspan="' + b.head.length + '" class="d-cap">' + esc(b.caption || '') + '</th></tr><tr>' + b.head.map(function (c, i) { return '<th style="text-align:' + (b.align[i] === 'right' ? 'right' : 'left') + '">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.body.map(function (row, ri) { var g = b.bold && b.bold.indexOf(ri) >= 0; return '<tr>' + row.map(function (c, i) { return '<td style="text-align:' + b.align[i] + (g ? ';font-weight:700' : '') + (enRouge(b, i, c, ri) ? ';color:#c00000' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>' +
          (b.foot ? '<tfoot><tr>' + b.foot.map(function (c, i) { return '<td style="text-align:' + b.align[i] + (enRouge(b, i, c) ? ';color:#c00000' : '') + '">' + esc(c) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
      }
    });
    return h;
  }

  /* ---------- Rendu PDF (jsPDF) ---------- */
  function toPdf(doc) {
    var jsPDF = (globalThis.jspdf || {}).jsPDF;
    var pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: doc.paysage ? 'landscape' : 'portrait' });
    var M = doc.paysage ? 14 : 20, PW = doc.paysage ? 297 : 210, PH = doc.paysage ? 210 : 297, W = PW - 2 * M, FS = 11, LH = 5.1, y = M + 4;
    function style(r, size) { pdf.setFont('helvetica', r.b && r.i ? 'bolditalic' : r.b ? 'bold' : r.i ? 'italic' : 'normal'); pdf.setFontSize(size || r.size || FS); }
    function ensure(h) { if (y + h > PH - M) { pdf.addPage(); y = M + 4; } }
    function clean(s) { return s.replace(/ /g, ' '); }
    function flow(runs, x, maxW, align, firstEnsured) {
      var toks = [];
      runs.forEach(function (r) { r.text.split(/( +)/).forEach(function (p) { if (p) toks.push({ r: r, text: p, sp: /^ +$/.test(p) }); }); });
      var lines = [], cur = [], cw = 0;
      function push() { while (cur.length && cur[cur.length - 1].sp) cw -= cur.pop().w; if (cur.length) lines.push({ toks: cur, w: cw }); cur = []; cw = 0; }
      toks.forEach(function (t) {
        style(t.r); t.w = pdf.getTextWidth(clean(t.text));
        if (t.sp) { if (cur.length) { cur.push(t); cw += t.w; } return; }
        if (cw + t.w > maxW && cur.length) push();
        cur.push(t); cw += t.w;
      });
      push();
      lines.forEach(function (ln, li) {
        var size = Math.max.apply(null, ln.toks.map(function (t) { return t.r.size || FS; }));
        var lh = LH * size / FS;
        if (!(li === 0 && firstEnsured)) ensure(lh);
        var last = li === lines.length - 1;
        var nsp = ln.toks.filter(function (t) { return t.sp; }).length;
        var extra = (align === 'justify' && !last && nsp) ? (maxW - ln.w) / nsp : 0;
        var xx = align === 'center' ? x + (maxW - ln.w) / 2 : align === 'right' ? x + maxW - ln.w : x;
        ln.toks.forEach(function (t, ti) {
          var w = t.w + (t.sp ? extra : 0);
          style(t.r);
          var cl = t.r.col ? '#' + t.r.col : '#000000'; pdf.setTextColor(cl); pdf.setDrawColor(cl);
          if (!t.sp) pdf.text(clean(t.text), xx, y);
          var nxt = ln.toks[ti + 1];
          if (t.r.u && (!t.sp || (nxt && nxt.r.u))) { pdf.setLineWidth(0.25); pdf.line(xx, y + 0.9, xx + w, y + 0.9); }
          xx += w;
        });
        pdf.setTextColor('#000000'); pdf.setDrawColor('#000000');
        y += lh;
      });
    }
    function tableEst(b) { return (b.body.length + (b.foot ? 3 : 2)) * 6.4 + (b.label ? LH + 4 : 0); }
    doc.blocks.forEach(function (b, bi) {
      if (b.t === 'gap') { y += b.h; return; }
      if (b.t === 'keep') { ensure(b.h); return; }
      if (b.t === 'sig2') {
        ensure(LH * 6); style({});
        pdf.text(clean(b.left[0]), M, y); pdf.text(clean(b.right[0]), PW - M, y, { align: 'right' });
        y += LH * 4; style({ b: true });
        pdf.text(clean(b.left[1]), M, y); pdf.text(clean(b.right[1]), PW - M, y, { align: 'right' });
        y += LH; return;
      }
      if (b.t === 'logos') {
        var lw = 27, ly = M - 6;
        if (b.mode === 'deux') { var lx = doc.paysage ? PW / 2 - 62 - lw : M, rx = doc.paysage ? PW / 2 + 62 : PW - M - lw; pdf.addImage(b.src, 'JPEG', lx, ly, lw, lw); pdf.addImage(b.src, 'JPEG', rx, ly, lw, lw); }
        else pdf.addImage(b.src, 'JPEG', (PW - lw) / 2, ly, lw, lw);
        y = ly + lw + 6; return;
      }
      if (b.t === 'p') { flow(b.runs, M, W, b.align); if (!b.tight) y += 1.6; return; }
      if (b.t === 'h') {
        y += 2.5;
        var nx = doc.blocks[bi + 1], need = LH * 2;
        if (nx && nx.t === 'table') { var te = tableEst(nx); if (te < PH - 2 * M - 12) need = LH + 4 + te; }
        ensure(need);
        var runs = [T(b.num + ' ', { b: true }), T(b.text, { b: true, u: true }), T(' :', { b: true })].concat(b.tail || []);
        flow(runs, M, W, 'left', true); y += 1.6; return;
      }
      if (b.t === 'bullets') {
        b.items.forEach(function (it) {
          var ind = 6 + (it.level || 0) * 7;
          ensure(LH); style({}); pdf.text('•', M + ind - 4, y);
          flow(it.runs, M + ind, W - ind, 'left', true); y += 0.6;
        });
        y += 1.4; return;
      }
      if (b.t === 'table') {
        var est = tableEst(b);
        if (!b.coupe && y + est > PH - M && est < PH - 2 * M) { pdf.addPage(); y = M + 4; }
        if (b.label) { flow(b.label, M, W, 'left'); y += 4; }
        var cols = {}; b.align.forEach(function (a, i) { cols[i] = { halign: a, cellWidth: W * b.widths[i] }; });
        pdf.autoTable({
          startY: y - 3, margin: { left: M, right: M, top: M, bottom: M }, theme: 'grid',
          head: [[{ content: clean(b.caption || ''), colSpan: b.head.length, styles: { halign: 'center' } }], b.head.map(function (c, i) { return { content: c, styles: { halign: b.align[i] === 'right' ? 'right' : 'left' } }; })],
          body: b.body.map(function (r, ri) { var g = b.bold && b.bold.indexOf(ri) >= 0; return r.map(function (c, i) { var st2 = {}, rg = enRouge(b, i, c, ri); if (g) st2.fontStyle = 'bold'; if (rg) st2.textColor = [192, 0, 0]; return g || rg ? { content: clean(c), styles: st2 } : clean(c); }); }),
          foot: b.foot ? [b.foot.map(function (c, i) { return { content: clean(c), styles: enRouge(b, i, c) ? { halign: b.align[i], textColor: [192, 0, 0] } : { halign: b.align[i] } }; })] : undefined, showFoot: 'lastPage', showHead: 'everyPage',
          styles: { font: 'helvetica', fontSize: b.fs || 9.5, cellPadding: b.fs ? 1 : 1.4, lineColor: [0, 0, 0], lineWidth: 0.2, textColor: [0, 0, 0], valign: 'middle' },
          headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
          footStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [255, 255, 255] },
          columnStyles: cols
        });
        y = pdf.lastAutoTable.finalY + 7; return;
      }
    });
    return pdf;
  }

  function b64Bytes(b64) {
    if (typeof atob === 'function') { var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  /* ---------- Rendu Word (docx) ---------- */
  function toDocx(doc) {
    var D = globalThis.docx;
    var TW = doc.paysage ? 14570 : 9638; // 17 cm utiles en portrait, 25,7 cm en paysage
    function runs(rs, extra) {
      return rs.map(function (r) {
        var o = { text: r.text, bold: !!(r.b || (extra && extra.b)), italics: !!r.i, size: (r.size || 11) * 2, font: 'Arial' };
        if (r.col) o.color = r.col;
        if (r.u || (extra && extra.u)) o.underline = {};
        return new D.TextRun(o);
      });
    }
    var AL = { left: D.AlignmentType.LEFT, center: D.AlignmentType.CENTER, right: D.AlignmentType.RIGHT, justify: D.AlignmentType.JUSTIFIED };
    var kids = [];
    function cellP(text, align, bold, rouge, fs) { return new D.Paragraph({ alignment: AL[align] || AL.left, children: [new D.TextRun({ text: text, bold: !!bold, size: fs ? Math.round(fs * 2) : 19, font: 'Arial', color: rouge ? 'C00000' : undefined })] }); }
    doc.blocks.forEach(function (b) {
      if (b.t === 'sig2') {
        [0, 1].forEach(function (k) {
          kids.push(new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: TW }], spacing: { before: k ? 720 : 120 }, children: [new D.TextRun({ text: b.left[k], bold: k === 1, size: 22, font: 'Arial' }), new D.TextRun({ children: [new D.Tab()] }), new D.TextRun({ text: b.right[k], bold: k === 1, size: 22, font: 'Arial' })] }));
        });
        return;
      }
      if (b.t === 'logos') {
        var bytes = b64Bytes(b.src.split(',')[1]);
        function img() { return new D.ImageRun({ type: 'jpg', data: bytes, transformation: { width: 102, height: 102 }, altText: { title: 'Logo', description: 'Logo de l\'Église presbytérienne camerounaise', name: 'logo' } }); }
        kids.push(b.mode === 'deux'
          ? (function () { var ind = doc.paysage ? Math.round(TW / 2 - (62 + 27) * 56.7) : 0; return new D.Paragraph({ indent: { left: ind, right: ind }, tabStops: [{ type: D.TabStopType.RIGHT, position: TW - ind }], spacing: { after: 120 }, children: [img(), new D.TextRun({ children: [new D.Tab()] }), img()] }); })()
          : new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: 120 }, children: [img()] }));
        return;
      }
      if (b.t === 'gap') { kids.push(new D.Paragraph({ spacing: { after: 0 }, children: [new D.TextRun({ text: '', size: Math.max(2, Math.round(b.h * 4)) })] })); return; }
      if (b.t === 'p') { kids.push(new D.Paragraph({ alignment: AL[b.align] || AL.left, spacing: { after: b.tight ? 0 : 100 }, children: runs(b.runs) })); return; }
      if (b.t === 'h') {
        kids.push(new D.Paragraph({ spacing: { before: 160, after: 100 }, keepNext: true, children: [new D.TextRun({ text: b.num + ' ', bold: true, size: 22, font: 'Arial' }), new D.TextRun({ text: b.text, bold: true, underline: {}, size: 22, font: 'Arial' }), new D.TextRun({ text: ' :', bold: true, size: 22, font: 'Arial' })].concat(b.tail ? runs(b.tail) : []) }));
        return;
      }
      if (b.t === 'bullets') { b.items.forEach(function (it, ii) { kids.push(new D.Paragraph({ numbering: { reference: 'puces', level: it.level || 0 }, spacing: { after: ii === b.items.length - 1 ? 140 : 40 }, children: runs(it.runs) })); }); return; }
      if (b.t === 'table') {
        if (b.label) kids.push(new D.Paragraph({ spacing: { before: 80, after: 80 }, keepNext: true, children: runs(b.label) }));
        var widths = b.widths.map(function (w) { return Math.round(TW * w); });
        function row(cells, bold, ri) { return new D.TableRow({ children: cells.map(function (c, i) { return new D.TableCell({ width: { size: widths[i], type: D.WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 }, children: [cellP(c, b.align[i], bold, enRouge(b, i, c, ri), b.fs)] }); }) }); }
        var rows = [new D.TableRow({ tableHeader: true, children: [new D.TableCell({ columnSpan: b.head.length, width: { size: TW, type: D.WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 }, children: [cellP(b.caption || '', 'center', true)] })] }),
          new D.TableRow({ tableHeader: true, children: b.head.map(function (c, i) { return new D.TableCell({ width: { size: widths[i], type: D.WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 }, children: [cellP(c, b.align[i] === 'right' ? 'right' : 'left', true, false, b.fs)] }); }) })];
        b.body.forEach(function (r, ri) { rows.push(row(r, !!(b.bold && b.bold.indexOf(ri) >= 0), ri)); });
        if (b.foot) rows.push(row(b.foot, true));
        kids.push(new D.Table({ width: { size: TW, type: D.WidthType.DXA }, columnWidths: widths, rows: rows }));
        kids.push(new D.Paragraph({ spacing: { after: 120 }, children: [] }));
      }
    });
    var lv = [0, 1, 2].map(function (l) { return { level: l, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 567 + l * 397, hanging: 283 } } } }; });
    return new D.Document({
      creator: 'Trésorerie Chapelle Luther', title: doc.title,
      styles: { default: { document: { run: { font: 'Arial', size: 22 } } } },
      numbering: { config: [{ reference: 'puces', levels: lv }] },
      sections: [{ properties: { page: { size: doc.paysage ? { orientation: D.PageOrientation.LANDSCAPE } : undefined, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: kids }]
    });
  }

  /* ---------- Import d'une liste (texte lu par une IA) ---------- */
  function parseMontant(s) {
    var m = s.match(/(\d{1,3}(?:[ .  ]\d{3})+|\d+)(?!.*\d)/);
    if (!m) return null;
    return { montant: Number(m[1].replace(/[^\d]/g, '')), reste: s.slice(0, m.index) + s.slice(m.index + m[0].length) };
  }
  function matchMembre(st, nom) {
    var tk = norm(nom).split(' ').filter(function (t) { return t.length > 1; });
    if (!tk.length) return null;
    var best = null, bs = 0;
    st.membres.forEach(function (m) {
      var mt = norm(m.nom).split(' ');
      var hit = tk.filter(function (t) { return mt.indexOf(t) >= 0; }).length;
      if (!hit || tk.indexOf(mt[0]) < 0) return;
      var sc = hit / Math.max(tk.length, mt.length) + (norm(m.nom) === norm(nom) ? 1 : 0);
      if (sc > bs) { bs = sc; best = m; }
    });
    return bs >= 0.5 ? best : null;
  }
  function parseListe(st, texte) {
    return texte.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var p = parseMontant(l.replace(/(F\s*CFA|FCFA|XAF|F)\s*$/i, ''));
      var nom = (p ? p.reste : l).replace(/^[\s\d.)\-•*]+(?=[A-Za-zÀ-ÿ])/, '').replace(/[;:=\-–,]+\s*$/, '').replace(/\s+/g, ' ').trim();
      var m = matchMembre(st, nom);
      var mt = p ? p.montant : 0;
      return { brut: l, nom: nom, montant: mt, membreId: m ? m.id : (nom && mt ? 'nouveau' : 'ignorer') };
    });
  }

  /* ---------- Anniversaires des membres (m.anniv = 'MM-JJ') ---------- */
  function annivTexte(a) { return a ? a.slice(3) + '/' + a.slice(0, 2) : ''; }
  function annivDuMois(st, mois) {
    return st.membres.filter(function (m) { return m.anniv && m.anniv.slice(0, 2) === mois; }).sort(function (a, b) { return a.anniv < b.anniv ? -1 : a.anniv > b.anniv ? 1 : byName(a, b); });
  }
  /* Adhérent retenu d'office seulement si chaque mot écrit se retrouve dans son nom (sinon : à vérifier). */
  function membreSur(st, nom) {
    var mm = matchMembre(st, nom); if (!mm) return null;
    var mots = norm(mm.nom).split(' ');
    return norm(nom).split(' ').filter(function (t) { return /[A-Z]/.test(t) && STOP.indexOf(t) < 0; }).every(function (t) { return mots.indexOf(t) >= 0; }) ? mm : null;
  }
  /* Liste collée : une personne par ligne, date « JJ/MM » ou « JJ mois » avant ou après le nom. */
  function parseAnniversaires(st, texte) {
    var mois = MOIS.map(norm);
    return String(texte || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var sans = l.replace(/^\s*(?:\d{1,3}\s*[.)\-]\s+|\d{1,3}\s+(?=\d{1,2}\s*[\/.-]\s*\d)|[-•*–]\s*)/, ''), j = 0, mo = 0, nom = sans;
      var m1 = sans.match(/(^|\s)(\d{1,2})\s*[\/.-]\s*(\d{1,2})(?=\s|$)/);
      if (m1) { j = +m1[2]; mo = +m1[3]; nom = sans.replace(m1[0], ' '); }
      else {
        var m2 = norm(sans).match(/(^|\s)(\d{1,2})\s+(JANVIER|FEVRIER|MARS|AVRIL|MAI|JUIN|JUILLET|AOUT|SEPTEMBRE|OCTOBRE|NOVEMBRE|DECEMBRE)(?=\s|$)/);
        if (m2) { j = +m2[2]; mo = mois.indexOf(m2[3]) + 1; nom = sans.replace(new RegExp('(^|\\s)' + m2[2] + '\\s+\\S+'), ' '); }
      }
      nom = nom.replace(/[;:=\-–,]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!/[A-Za-zÀ-ÿ]/.test(nom)) return null;
      var ok = mo >= 1 && mo <= 12 && j >= 1 && j <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
      var toks = nom.split(' ').map(norm).filter(function (t) { return t && STOP.indexOf(t) < 0; });
      var mm = membreSur(st, nom), mx = matchMembre(st, nom), fm = trouveMembre(st, toks), sg = (fm ? fm.sugg : []).slice();
      if (fm && fm.m && sg.indexOf(fm.m.id) < 0) sg.unshift(fm.m.id);
      [mx, mm].forEach(function (c) { if (c) { sg = sg.filter(function (id) { return id !== c.id; }); sg.unshift(c.id); } });
      // proposer aussi les adhérents qui portent le même nom de famille
      var fam = norm(nom).split(' ')[0];
      st.membres.forEach(function (m) { if (norm(m.nom).split(' ')[0] === fam && sg.indexOf(m.id) < 0) sg.push(m.id); });
      return { brut: l, nom: nom, anniv: ok ? pad(mo) + '-' + pad(j) : '', membreId: mm ? mm.id : '', sugg: sg.slice(0, 4) };
    }).filter(Boolean);
  }
  /* ---------- Gâteau des anniversaires : une cotisation par mensuelle ----------
     Chaque mensuelle fête les anniversaires de son mois et ceux des mois précédents restés sans mensuelle.
     Une part par membre et par mensuelle (les fêtés exemptés sauf réglage), non reportée si elle n'est pas payée.
     La rubrique est un fonds affecté : le reliquat reste réservé aux anniversaires suivants. */
  function rubAnniv(st) { return st.rubriques.filter(function (r) { return r.anniv && r.ouverte !== false; })[0] || null; }
  function moisSuivant(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) + 1; if (m > 12) { m = 1; y++; } return y + '-' + pad(m); }
  /* Mois (AAAA-MM) après « apres » jusqu'à « jusqua » compris ; sans « apres », le seul mois « jusqua ». Douze au plus. */
  function moisEntre(apres, jusqua) { var out = [], ym = apres ? moisSuivant(apres) : jusqua; while (ym <= jusqua && out.length < 12) { out.push(ym); ym = moisSuivant(ym); } return out; }
  function periodesGateau(st, auj) {
    auj = auj || today();
    var se = seancesSorted(st), res = [];
    se.forEach(function (x, i) { var p = i ? se[i - 1] : null; res.push({ id: x.id, seance: x, debut: p ? p.date : '', fin: x.date, mois: moisEntre(p ? p.date.slice(0, 7) : '', x.date.slice(0, 7)) }); });
    var last = se[se.length - 1];
    if (!last || last.date < auj) { var mo = moisEntre(last ? last.date.slice(0, 7) : '', auj.slice(0, 7)); if (mo.length) res.push({ id: 'prochaine', seance: null, debut: last ? last.date : '', fin: '', mois: mo }); }
    return res;
  }
  /* Période du gâteau en cours : la prochaine mensuelle (créée à l'avance ou pas encore), sinon la dernière tenue. */
  function periodeCourante(st, auj) {
    auj = auj || today(); var ps = periodesGateau(st, auj);
    return ps.filter(function (p) { return !p.fin || p.fin >= auj; })[0] || ps[ps.length - 1] || null;
  }
  function libPeriode(p) { return p.seance ? 'mensuelle du ' + frDate(p.fin) : 'prochaine mensuelle'; }
  function moisPeriode(p) { return listeNoms(p.mois.map(function (ym) { return MOIS[+ym.slice(5) - 1]; })); }
  function gateauPeriode(st, p, auj) {
    var r = rubAnniv(st); if (!r || !p) return null;
    auj = auj || today();
    var mm = p.mois.map(function (ym) { return ym.slice(5); }), part = r.part || 0, tot = {}, rel = {}, enc = 0, dep = 0;
    var dans = function (d) { return d > p.debut && (!p.fin || d <= p.fin); };
    var fetes = st.membres.filter(function (m) { return m.anniv && mm.indexOf(m.anniv.slice(0, 2)) >= 0; })
      .sort(function (a, b) { return (mm.indexOf(a.anniv.slice(0, 2)) - mm.indexOf(b.anniv.slice(0, 2))) || (a.anniv < b.anniv ? -1 : a.anniv > b.anniv ? 1 : byName(a, b)); });
    var ids = fetes.map(function (m) { return m.id; });
    st.operations.forEach(function (o) { if (o.rubriqueId !== r.id || !valid(st, o) || !dans(o.date)) return; if (o.sens === 'R') { enc += o.montant; if (o.membreId) tot[o.membreId] = (tot[o.membreId] || 0) + o.montant; } else if (o.sens === 'D') dep += o.montant; });
    (st.relances || []).forEach(function (x) { if (x.rubriqueId === r.id && dans(x.date)) { var q = rel[x.membreId] || { n: 0, date: '' }; q.n++; if (x.date >= q.date) { q.date = x.date; q.canal = x.canal; } rel[x.membreId] = q; } });
    var lignes = !fetes.length ? [] : st.membres.filter(function (m) { return !m.exempt && (r.fetesCotisent || ids.indexOf(m.id) < 0); }).map(function (m) {
      var v = tot[m.id] || 0; return { m: m, verse: v, reste: Math.max(0, part - v), tel: telWa(m.tel), relance: rel[m.id] || null, paye: part ? v >= part : v > 0 };
    }).sort(function (a, b) { return (a.paye ? 1 : 0) - (b.paye ? 1 : 0) || byName(a.m, b.m); });
    return { r: r, p: p, fetes: fetes, lignes: lignes, part: part, attendu: part * lignes.length, encaisse: enc, depense: dep, nPaye: lignes.filter(function (x) { return x.paye; }).length,
      tenue: !!(p.fin && p.fin < auj), reserve: soldeRubrique(st, r, auj) };
  }
  function gateauCourant(st, auj) { return gateauPeriode(st, periodeCourante(st, auj), auj); }
  function listeNoms(noms) { return noms.length < 2 ? noms.join('') : noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1]; }
  function messageGateau(st, mid, sms) {
    var gm = gateauCourant(st), m = membre(st, mid), x = gm.lignes.filter(function (y) { return y.m.id === mid; })[0] || { verse: 0 };
    var g = function (t) { return sms ? t : '*' + t + '*'; };
    var pres = norm(fonctionDe(st, exCourant(st), m.id) || '') === 'PRESIDENT';
    var l = [pres ? 'Bonjour Président,' : 'Bonjour membre ' + m.nom + ',',
      'Lors de la ' + libPeriode(gm.p) + ', nous fêterons ' + (gm.fetes.length > 1 ? 'les anniversaires de ' : 'l\'anniversaire de ') + g(listeNoms(gm.fetes.map(function (f) { return f.nom; }))) + '.',
      x.verse && gm.part ? 'Sauf erreur de notre part, nous avons enregistré ' + xaf(x.verse) + ' sur les ' + g(xaf(gm.part)) + ' de participation au gâteau. Il reste ' + xaf(gm.part - x.verse) + '.'
        : 'Sauf erreur de notre part, nous n\'avons pas encore enregistré ' + (pres ? 'votre' : 'ta') + ' participation au gâteau' + (gm.part ? ' (' + g(xaf(gm.part)) + ')' : '') + '.',
      ligneVersement(st, g, sms, !pres), 'Le Trésorier, ' + nomTresorier(st)];
    var t = l.join('\n'); return sms ? gsm7(t) : t;
  }
  /* ---------- Vœux du Bureau le jour de l'anniversaire ---------- */
  function annivJour(st, date) { var mj = (date || today()).slice(5); return st.membres.filter(function (m) { return m.anniv === mj; }).sort(byName); }
  function voeuxDu(st, mid, date) { return (st.voeux || []).filter(function (v) { return v.membreId === mid && v.date === date; })[0] || null; }
  function messageVoeux(st, mid, sms) {
    var m = membre(st, mid), g = function (t) { return sms ? t : '*' + t + '*'; };
    var pres = norm(fonctionDe(st, exCourant(st), m.id) || '') === 'PRESIDENT';
    var t = [g('Joyeux anniversaire, ' + (pres ? 'Président' : 'membre ' + m.nom) + ' !'),
      'En ce jour, le Bureau de l\'ACH de la ' + st.config.chapelle + (pres ? ' vous adresse' : ' t\'adresse') + ' ses vœux les plus fraternels.',
      pres ? 'Que le Seigneur vous bénisse, vous garde et vous accorde une nouvelle année de santé, de paix et de joie.' : 'Que le Seigneur te bénisse, te garde et t\'accorde une nouvelle année de santé, de paix et de joie.',
      'Pour le Bureau,', 'Le Trésorier, ' + nomTresorier(st)].join('\n');
    return sms ? gsm7(t) : t;
  }
  /* Agenda : un rappel chaque année à 8 h le jour de l'anniversaire de chaque membre qui a une date. */
  function icsAnniversaires(st, url) {
    var an = today().slice(0, 4);
    return icsFichier('Anniversaires', st.membres.filter(function (m) { return m.anniv; }).sort(byName).map(function (m) {
      var d = an + m.anniv.replace('-', '');
      return { uid: 'anniv-' + m.id + '@lb-ach', debut: d + 'T070000Z', fin: d + 'T071500Z', rrule: 'FREQ=YEARLY',
        titre: 'Anniversaire : ' + m.nom, texte: 'Envoyer les vœux du Bureau : ouvrir LB ACH, écran Caisse, carte « Anniversaire du jour ». ' + url };
    }));
  }
  function texteAnniversaires(st) {
    var p = periodeCourante(st), out = [], ra = rubAnniv(st);
    if (!p) return '';
    var l = st.membres.filter(function (m) { return m.anniv && p.mois.some(function (ym) { return ym.slice(5) === m.anniv.slice(0, 2); }); })
      .sort(function (a, b) { var mm = p.mois.map(function (ym) { return ym.slice(5); }); return (mm.indexOf(a.anniv.slice(0, 2)) - mm.indexOf(b.anniv.slice(0, 2))) || (a.anniv < b.anniv ? -1 : 1); });
    out.push('*ANNIVERSAIRES ' + (p.mois.length === 1 && /^[aeiouy]/i.test(MOIS[+p.mois[0].slice(5) - 1]) ? 'D\'' : 'DE ') + caps(moisPeriode(p)) + '*'); out.push(st.config.chapelle); out.push('');
    if (!l.length) out.push('Aucun anniversaire à fêter.');
    else {
      out.push('Lors de la ' + libPeriode(p) + ', nous fêterons ' + (l.length > 1 ? 'les anniversaires de :' : 'l\'anniversaire de :'));
      l.forEach(function (m) { out.push('• ' + annivTexte(m.anniv) + ' : ' + m.nom); });
      if (ra && ra.part) out.push('', 'Participation au gâteau : *' + xaf(ra.part) + '* par membre' + (ra.fetesCotisent ? '' : ' (les membres fêtés ne cotisent pas)') + '.');
      out.push(''); out.push('Joyeux anniversaire à chacun !');
    }
    out.push(''); out.push('Le Trésorier'); out.push(nomTresorier(st));
    return out.join('\n');
  }

  /* Liste collée de personnes qui ont pris un article : une personne par ligne, montant dû facultatif en fin de ligne.
     Un nom qui ne correspond pas sûrement à un adhérent reste à vérifier : adhérent proposé ou personne extérieure. */
  function parseVentes(st, texte, prix) {
    return String(texte || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var sans = l.replace(/^\s*(?:\d{1,3}\s*[.)\-]|\d{1,3}\s+(?=[A-Za-zÀ-ÿ])|[-•*–])\s*/, '');
      var p = parseMontant(sans.replace(/\s*(?:F\s*CFA|FCFA|XAF|francs?|F)\s*$/i, ''));
      var nom = (p ? p.reste : sans).replace(/[;:=\-–,]+\s*$/, '').replace(/\s+/g, ' ').trim();
      if (!/[A-Za-zÀ-ÿ]/.test(nom)) return null;
      var toks = nom.split(' ').map(norm).filter(function (t) { return t && STOP.indexOf(t) < 0; });
      // Adhérent retenu d'office seulement si le nom de famille est écrit pareil ; sinon il est proposé, à confirmer
      var mm = matchMembre(st, nom), fm = trouveMembre(st, toks), sg = (fm ? fm.sugg : []).slice();
      if (fm && fm.m && sg.indexOf(fm.m.id) < 0) sg.unshift(fm.m.id);
      if (mm) { sg = sg.filter(function (id) { return id !== mm.id; }); sg.unshift(mm.id); }
      return { brut: l, nom: nom, du: p ? p.montant : (prix || 0), membreId: mm ? mm.id : '', ext: false, sugg: sg.slice(0, 3) };
    }).filter(Boolean);
  }

  /* ---------- Dictée et listes : analyse du texte ---------- */
  var NW = { zero: 0, 'zéro': 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
    vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, mille: 1000 };
  function motsEnChiffres(txt) {
    var re = /(?:^|[^a-zà-ÿ])((?:(?:z[eé]ro|une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingts?|trente|quarante|cinquante|soixante|cents?|mille|et)(?:[\s-]+|(?=[^a-zà-ÿ])|$))+)/gi;
    return txt.replace(re, function (all, seq) {
      var pre = all.slice(0, all.length - seq.length);
      var ws = seq.toLowerCase().split(/[\s-]+/).filter(Boolean), nums = ws.filter(function (w) { return w !== 'et'; });
      if (!nums.length || (nums.length === 1 && (nums[0] === 'un' || nums[0] === 'une'))) return all;
      var total = 0, cur = 0, prev = '';
      nums.forEach(function (w) {
        if (w.indexOf('cent') === 0) cur = (cur || 1) * 100;
        else if (w === 'mille') { total += (cur || 1) * 1000; cur = 0; }
        else if (w.indexOf('vingt') === 0 && prev === 'quatre') cur = cur - 4 + 80;
        else cur += NW[w];
        prev = w;
      });
      var trail = /\s$/.test(seq) ? ' ' : '';
      return pre + String(total + cur) + trail;
    });
  }
  function lev(a, b) {
    if (a === b) return 0; var m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    var p = [], c, i, j; for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) { c = [i]; for (j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[n];
  }
  function sim(a, b) {
    if (a === b) return 1;
    var mn = Math.min(a.length, b.length);
    if (mn >= 5 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 0.9;
    return 1 - lev(a, b) / Math.max(a.length, b.length);
  }
  var STOP = ['DE', 'DU', 'DES', 'LA', 'LE', 'LES', 'ET', 'POUR', 'A', 'AU', 'AUX', 'EN', 'D', 'L', 'F', 'FCFA', 'CFA', 'FRANCS', 'FRANC', 'XAF', 'DONNE', 'VERSE', 'PAYE', 'COTISE',
    'MONSIEUR', 'MADAME', 'MR', 'MME', 'M', 'FRERE', 'SOEUR', 'MEMBRE', 'SON', 'SA', 'SES', 'UN', 'UNE'];
  var AMT = /\d{1,3}(?:[ .,  ]\d{3})+|\d+/g;
  function trouveRubrique(st, toks) {
    var best = null, bs = 0, tie = false, used = [], ouvertes = st.rubriques.filter(function (r) { return r.ouverte !== false; });
    function sig(r) { return norm(r.nom).split(' ').filter(function (t) { return t.length > 2 && STOP.indexOf(t) < 0; }); }
    var freq = {}, fam = {};
    ouvertes.forEach(function (r) { sig(r).forEach(function (t) { freq[t] = (freq[t] || 0) + 1; }); });
    st.membres.forEach(function (m) { m.nom.split(/\s+/).forEach(function (w) { if (w === w.toUpperCase() && norm(w).length > 2) fam[norm(w)] = 1; }); });
    function famLike(t) { if (fam[t]) return true; for (var f in fam) if (simNom(t, f) >= 0.8) return true; return false; }
    ouvertes.forEach(function (r) {
      var rt = sig(r);
      if (!rt.length) return;
      var hit = 0, u = [], uniq = 0;
      rt.forEach(function (t) { var bi = -1, bv = 0; toks.forEach(function (x, i) { var s = sim(t, x); if (s > bv) { bv = s; bi = i; } }); if (bv >= 0.8) { hit++; u.push(bi); if (freq[t] === 1 && !famLike(t) && t.length >= 5) uniq++; } });
      var sc = hit / rt.length + uniq * 0.05 + hit * 0.01;
      if (!hit || (hit / rt.length < 0.5 && !uniq)) return;
      if (sc > bs + 1e-9) { bs = sc; best = r; tie = false; used = u; } else if (Math.abs(sc - bs) < 1e-9) tie = true;
    });
    return best && !tie ? { r: best, used: used } : null;
  }
  function phon(t, sansDiph) {
    var s = (t || '').replace(/[^A-Z]/g, '');
    s = s.replace(/^M(?=[BP])/, '').replace(/^N(?=[DGKTSZJ])/, '');
    s = s.replace(/PH/g, 'F').replace(/QU/g, 'K').replace(/CK/g, 'K').replace(/TCH/g, 'J').replace(/TJ/g, 'J').replace(/DJ/g, 'J').replace(/DZ/g, 'J').replace(/CH/g, 'J')
      .replace(/C(?=[EIY])/g, 'S').replace(/C/g, 'K').replace(/Q/g, 'K').replace(/GU(?=[EI])/g, 'G').replace(/GN/g, 'N')
      .replace(/EAU|AU/g, 'O').replace(/OU/g, 'U').replace(sansDiph ? /$^/ : /AI|EI/g, 'E').replace(/Y/g, 'I').replace(/H/g, '').replace(/W/g, 'U').replace(/X/g, 'KS').replace(/Z/g, 'S');
    return s.replace(/(.)\1+/g, '$1');
  }
  function simNom(a, b) {
    var d = sim(a, b), pa = phon(a), pb = phon(b), qa = phon(a, true), qb = phon(b, true);
    if (pa && pb) d = Math.max(d, sim(pa, pb));
    if (qa && qb) d = Math.max(d, sim(qa, qb));
    return d;
  }
  function trouveMembre(st, toks) {
    var cands = [], prox = [];
    st.membres.forEach(function (m) {
      var raw = m.nom.split(/\s+/).filter(Boolean), mt = [], fam = [];
      raw.forEach(function (w) { var n = norm(w); if (n.length > 1) { mt.push(n); fam.push(w === w.toUpperCase()); } });
      var hit = 0, sum = 0, famHit = false, best = 0;
      mt.forEach(function (t, k) {
        var bv = 0; toks.forEach(function (x) { var s = simNom(t, x); if (s > bv) bv = s; });
        if (fam[k] || mt.length === 1) best = Math.max(best, bv);
        if (bv >= 0.78) { hit++; sum += bv; if (fam[k] && t.length >= 3) famHit = true; }
      });
      if (hit && (hit >= 2 || famHit)) cands.push({ m: m, hit: hit, sum: sum, ratio: hit / mt.length });
      if (toks.length) prox.push({ m: m, s: best + 0.08 * Math.max(0, hit - 1), hit: hit });
    });
    prox.sort(function (a, b) { return b.s - a.s; });
    var sugg = prox.filter(function (x) { return x.s >= 0.5; }).slice(0, 3).map(function (x) { return x.m.id; });
    cands.sort(function (a, b) { return b.hit - a.hit || b.ratio - a.ratio || b.sum - a.sum; });
    if (!cands.length) {
      if (prox.length && prox[0].s >= 0.62 && (toks.length === 1 || prox[0].hit >= 1)) return { m: prox[0].m, douteux: true, sugg: sugg };
      return sugg.length ? { m: null, douteux: true, sugg: sugg } : null;
    }
    var c0 = cands[0], c1 = cands[1];
    var douteux = !!c1 && c1.hit === c0.hit && !(c0.ratio === 1 && c1.ratio < 1);
    if (sugg.indexOf(c0.m.id) < 0) sugg.unshift(c0.m.id);
    return { m: c0.m, douteux: douteux, sugg: sugg.slice(0, 3) };
  }
  function analyseSegment(st, head, montant, defRub, brut) {
    var words = head.replace(/[;:=,.!?()«»"'’]+/g, ' ').split(/\s+/).filter(Boolean);
    var toks = words.map(function (w) { return norm(w); });
    var fr = trouveRubrique(st, toks), r = fr ? fr.r : rub(st, defRub);
    var restIdx = toks.map(function (t, i) { return i; }).filter(function (i) { return !(fr && fr.used.indexOf(i) >= 0) && toks[i] && STOP.indexOf(toks[i]) < 0 && !/^\d+$/.test(toks[i]); });
    var restToks = restIdx.map(function (i) { return toks[i]; });
    var nom = restIdx.map(function (i) { return words[i]; }).join(' ');
    var glob = r && r.collecte === 'globale';
    var fm = glob ? null : trouveMembre(st, restToks);
    if (!montant && r && r.montantDefaut) montant = r.montantDefaut;
    return {
      brut: brut, nom: nom, montant: montant || 0, rubriqueId: r ? r.id : '', rubDefaut: !fr, glob: glob,
      membreId: glob ? '' : (fm && fm.m ? fm.m.id : (nom && montant ? 'nouveau' : 'ignorer')), douteux: !!(fm && fm.douteux), sugg: fm ? fm.sugg : []
    };
  }
  /* Dépense dictée ou collée : « dépense transport du pasteur 10 000 ». Imputée à une rubrique si le motif la nomme, sinon au fonctionnement. */
  function depenseSegment(st, texte, montant, brut) {
    var words = String(texte || '').replace(/[;:=,.!?()«»"]+/g, ' ').split(/\s+/).filter(Boolean);
    while (words.length && /^(?:de|du|des|d'|pour|le|la|les|l')$/i.test(words[0])) words.shift();
    var fr = words.length ? trouveRubrique(st, words.map(norm)) : null, lib = words.join(' ');
    return { brut: brut, sens: 'D', nom: '', libelle: lib.charAt(0).toUpperCase() + lib.slice(1), montant: montant, rubriqueId: fr ? fr.r.id : '', rubDefaut: false, glob: false, membreId: '', douteux: false };
  }
  function parseSaisie(st, texte, defRub) {
    var out = [], cur = defRub, secD = false, TITRE = /\b(contributions?|cotisations?|liste|montants?|fcfa|cfa)\b/i;
    out.totalAnnonce = 0; out.entete = ''; out.rubEntete = '';
    var t0 = (texte || '').replace(/(\d[\d .,  ]*\d|\d)\s*mille\b/gi, function (a, n) { return String(Number(n.replace(/[^\d]/g, '')) * 1000); });
    motsEnChiffres(t0).split(/\n+/).forEach(function (ligne) {
      ligne = ligne.replace(/^\s*\d{1,2}\s*[.)-]\s+/, '').replace(/^\s*[-•*]\s+/, '');
      var incertain = /\d\s*(?:\(\s*\?\s*\)|\?)\s*$/.test(ligne), n0 = out.length;
      if (incertain) ligne = ligne.replace(/\s*(?:\(\s*\?\s*\)|\?)\s*$/, '');
      if (/^\s*(?:sous[\s-]?)?(?:montant\s+)?total\b/i.test(ligne)) {
        var tm = ligne.match(/(\d{1,3}(?:[ .,  ]\d{3})+|\d+)/); if (tm && !secD && !/d[ée]pense/i.test(ligne)) out.totalAnnonce += Number(tm[1].replace(/[^\d]/g, ''));
        return;
      }
      AMT.lastIndex = 0; var aMontant = AMT.test(ligne); AMT.lastIndex = 0;
      if (!aMontant && /[A-Za-zÀ-ÿ]{2,}/.test(ligne)) {
        if (/^\s*(?:les\s+)?d[ée]penses?\s*:?\s*$/i.test(ligne)) { secD = true; return; }   // titre de section : les lignes suivantes sont des dépenses
        secD = false;
        var tk = ligne.replace(/[;:=,.!?()«»"'’]+/g, ' ').split(/\s+/).filter(Boolean).map(norm);
        var fr = trouveRubrique(st, tk);
        if (fr && (TITRE.test(ligne) || !out.length)) { cur = fr.r.id; out.rubEntete = fr.r.id; if (!out.entete) out.entete = ligne.trim(); return; }
        if (TITRE.test(ligne) || !out.length) { if (!out.entete) out.entete = ligne.trim(); return; }
      }
      var last = 0, m;
      while ((m = AMT.exec(ligne))) {
        var head = ligne.slice(last, m.index), val = Number(m[0].replace(/[^\d]/g, ''));
        var brut = (head + m[0]).replace(/^[\s,;.]+/, '').trim();
        last = AMT.lastIndex;
        var tail = ligne.slice(last).match(/^\s*(?:f\s*cfa|fcfa|cfa|francs?|xaf|f)\b\.?/i);
        if (tail) { brut += tail[0]; last += tail[0].length; AMT.lastIndex = last; }
        var dm = head.match(/^[\s,;.]*(?:et\s+)?(?:une\s+)?d[ée]penses?(?![A-Za-zÀ-ÿ])[\s:;,.-]*/i);
        if ((dm || secD) && (dm || /[A-Za-zÀ-ÿ]/.test(head))) { out.push(depenseSegment(st, dm ? head.slice(dm[0].length) : head, val, brut.replace(/^et\s+/i, ''))); continue; }
        if (!/[A-Za-zÀ-ÿ]/.test(head) && out.length && !out[out.length - 1].montant) { out[out.length - 1].montant = val; out[out.length - 1].brut += ' ' + m[0]; continue; }
        if (!/[A-Za-zÀ-ÿ]/.test(head)) {
          if (/\?/.test(head)) out.push({ brut: brut, nom: '', montant: val, rubriqueId: cur || '', rubDefaut: true, glob: false, membreId: 'ignorer', douteux: true });
          continue;
        }
        out.push(analyseSegment(st, head.replace(/^\s*et\s+/i, ''), val, cur, brut.replace(/^et\s+/i, '')));
      }
      var rest = ligne.slice(last), pvD = out.length > n0 ? out[out.length - 1] : null;
      if (pvD && pvD.sens === 'D') {   // « dépense 10 000 transport du pasteur » : le motif suit le montant
        var md = depenseSegment(st, rest.replace(/\b(?:f\s*cfa|fcfa|cfa|francs?|xaf)\b/gi, ' '), 0, '');
        if (md.libelle && !pvD.libelle) { pvD.libelle = md.libelle; pvD.rubriqueId = md.rubriqueId; pvD.brut += ' ' + rest.trim(); }
      }
      else if (/[A-Za-zÀ-ÿ]{2,}/.test(rest.replace(/\b(?:f\s*cfa|fcfa|cfa|francs?|xaf)\b/gi, ''))) {
        var sg = analyseSegment(st, rest, 0, cur, rest.replace(/^[\s,;.]+/, '').trim()), pv = out[out.length - 1];
        if (!sg.nom && !sg.rubDefaut && pv && pv.rubDefaut && pv.montant) { pv.rubriqueId = sg.rubriqueId; pv.rubDefaut = false; pv.glob = sg.glob; pv.brut += ' ' + sg.brut; }
        else if (sg.montant) out.push(sg);
      }
      if (incertain) for (var q = n0; q < out.length; q++) out[q].verif = true;
    });
    if (out.rubEntete) out.forEach(function (r) { if (r.rubDefaut && r.rubriqueId === out.rubEntete) r.rubDefaut = false; });
    return out;
  }

  /* ---------- État de passation ---------- */
  function passation(st, opts) {
    opts = opts || {};
    var date = opts.date || today(), ex = exCourant(st), ch = st.config.chapelle;
    var caisse = soldeCaisse(st, date), fa = fondsAffectes(st, date), somme = fa.reduce(function (s, x) { return s + x.solde; }, 0);
    var blocks = entete(st);
    blocks.push(P([T('ETAT DE PASSATION DE LA TRESORERIE', { b: true, u: true })], 'center'));
    blocks.push(P([T(ch + ', arrêté au ' + longDate(date))], 'center'));
    blocks.push(gap(4));
    blocks.push(P([T('Le présent état arrête les fonds remis par le trésorier sortant au trésorier entrant, ainsi que les engagements en cours de la ' + ch + '.')], 'justify'));
    blocks.push({ t: 'h', num: 'I.', text: 'Fonds remis' });
    blocks.push({ t: 'bullets', items: [
      { level: 0, runs: [T('Solde en caisse : '), T(xaf(caisse), { b: true })] },
      { level: 1, runs: [T('en espèces : '), T(xaf(soldeMode(st, 'E', date)))] },
      { level: 1, runs: [T('sur Orange Money : '), T(xaf(soldeMode(st, 'OM', date)))] }].concat(soldeMode(st, 'CH', date) ? [{ level: 1, runs: [T('en chèques à remettre : '), T(xaf(soldeMode(st, 'CH', date)))] }] : []).concat(aRecevoir(st, date).map(function (x) { return { level: 1, runs: [T('à recevoir de ' + x.det + ' : '), T(xaf(x.montant))] }; })) });
    blocks.push({ t: 'h', num: 'II.', text: 'Fonds affectés' });
    if (fa.length) {
      var it = fa.map(function (x) { return { level: 0, runs: [T(x.rub.nom + ' : '), T(xaf(x.solde), { b: true })] }; });
      it.push({ level: 0, runs: [T('Solde réel disponible : '), T(xaf(caisse - somme), { b: true })] });
      blocks.push({ t: 'bullets', items: it });
    } else blocks.push(P([T('Néant.')]));
    blocks.push({ t: 'h', num: 'III.', text: 'Assessment de la paroisse' });
    var ap = assessParoisse(st, ex, date);
    if (ap && ap.rows.length) {
      var ia = ap.rows.map(function (x) { return { level: 0, runs: [T(trimLabel(x.t.num) + ' : fixé ' + xaf(x.t.montant) + ', '), T(x.reste ? 'reste ' + xaf(x.reste) : 'soldé', { b: true })] }; });
      ia.push({ level: 0, runs: [T('Reste à verser à la paroisse : '), T(xaf(ap.reste), { b: true })] });
      blocks.push({ t: 'bullets', items: ia });
    } else blocks.push(P([T('Néant.')]));
    blocks.push({ t: 'h', num: 'IV.', text: 'Mouvements de l\'exercice ' + ex.libelle });
    var body = [], tr = 0, td = 0;
    rubsOrdered(st).forEach(function (r) { var t = totaux(st, r, ex.debut, date); if (!t.R && !t.D) return; tr += t.R; td += t.D; body.push([r.nom, num(t.R), num(t.D), num(t.R - t.D)]); });
    var tf = totalFonctionnement(st, ex.debut, date); if (tf) { td += tf; body.push(['Fonctionnement', num(0), num(tf), num(-tf)]); }
    var nd2 = st.operations.filter(function (o) { return o.lot && o.date >= ex.debut && o.date <= date; }).reduce(function (a, o) { return a + o.montant; }, 0);
    if (nd2) { tr += nd2; body.push(['Détail en attente', num(nd2), num(0), num(nd2)]); }
    if (body.length) blocks.push({ t: 'table', caption: 'Mouvements', widths: [0.43, 0.19, 0.19, 0.19], align: ['left', 'right', 'right', 'right'], head: ['Rubrique', 'Encaissé', 'Dépensé', 'Écart'], body: body, foot: ['Total', num(tr), num(td), num(tr - td)] });
    else blocks.push(P([T('Néant.')]));
    blocks.push({ t: 'h', num: 'V.', text: 'Adhérents et mensuelles' });
    var nIns = st.membres.filter(function (m) { return (m.inscrits || []).indexOf(ex.id) >= 0; }).length;
    var last = null; seancesSorted(st).forEach(function (s) { if (s.date <= date) last = s; });
    var iv = [{ level: 0, runs: [T('Adhérents enregistrés : '), T(String(st.membres.length), { b: true }), T(', dont '), T(String(nIns), { b: true }), T(' inscrits pour l\'exercice ' + ex.libelle)] }];
    if (last) iv.push({ level: 0, runs: [T('Dernière mensuelle : '), T(ordinal(last.numero) + ' du ' + frDate(last.date), { b: true })] });
    blocks.push({ t: 'bullets', items: iv });
    blocks.push(gap(6));
    blocks.push({ t: 'sig2', left: ['Le Trésorier sortant', st.config.tresorier], right: ['Le Trésorier entrant', (opts.entrant || '').trim() || '……………………………'] });
    blocks.push(gap(10));
    blocks.push(P([T('Visa du Président de la ' + ch)], 'center'));
    var bp = bureauPour(st, ex), pres = bp && bp.membres.filter(function (x) { return x.fonction === 'Président'; })[0], pm = pres && membre(st, pres.membreId);
    if (pm) { blocks.push(gap(14)); blocks.push(P([T(pm.nom, { b: true })], 'center')); }
    return { title: 'État de passation', file: 'Etat de passation ' + date, blocks: blocks, chiffres: { caisse: caisse } };
  }
  function seanceCouvrant(st, date, ref) {
    var ss = seancesSorted(st);
    for (var i = 0; i < ss.length; i++) if (ss[i].date >= date) return ss[i].date < (ref || today()) ? ss[i] : null;
    return null;
  }

  return {
    uid: uid, today: today, addYear: addYear, frDate: frDate, longDate: longDate, moisLabel: moisLabel, num: num, xaf: xaf, ordinal: ordinal, pct: pct, norm: norm, byName: byName, esc: esc,
    defaultConfig: defaultConfig, emptyState: emptyState, repartir: repartir, lisible: lisible, DEPV: DEPV, FONCTIONS: FONCTIONS, makeExercice: makeExercice, debutEccl: debutEccl, bureauPour: bureauPour, fonctionDe: fonctionDe,
    rub: rub, membre: membre, exCourant: exCourant, exerciceAt: exerciceAt, rubsOrdered: rubsOrdered,
    soldeCaisse: soldeCaisse, soldeMode: soldeMode, detailMode: detailMode, cleAcheteur: cleAcheteur, ventesArticle: ventesArticle, ventesAEncaisser: ventesAEncaisser, ventesMembre: ventesMembre, parseVentes: parseVentes, pad: pad, annivTexte: annivTexte, annivDuMois: annivDuMois, parseAnniversaires: parseAnniversaires, texteAnniversaires: texteAnniversaires, rubAnniv: rubAnniv, periodesGateau: periodesGateau, periodeCourante: periodeCourante, libPeriode: libPeriode, moisPeriode: moisPeriode, gateauPeriode: gateauPeriode, gateauCourant: gateauCourant, annivJour: annivJour, voeuxDu: voeuxDu, messageVoeux: messageVoeux, icsAnniversaires: icsAnniversaires, nomTresorier: nomTresorier, prepRemise: prepRemise, fraisEnvoi: fraisEnvoi, modesTexte: modesTexte, dataRubrique: dataRubrique, bilanRubrique: bilanRubrique, etatGeneral: etatGeneral, texteGeneral: texteGeneral, tauxFraisOM: tauxFraisOM, fixeFraisOM: fixeFraisOM, suiviOM: suiviOM, saisieOp: saisieOp, fraisRetrait: fraisRetrait, sansFraisOM: sansFraisOM, deduireFrais: deduireFrais, sansDeduction: sansDeduction, numeroOM: numeroOM, messageGateau: messageGateau, MOIS: MOIS, etatVentes: etatVentes, texteVentes: texteVentes, telWa: telWa, aRelancer: aRelancer, datesRelance: datesRelance, evenements: evenements, prochainEvenement: prochainEvenement, dateAttendue: dateAttendue, agendaRelances: agendaRelances, icsRelances: icsRelances, etapeRelance: etapeRelance, relancesAFaire: relancesAFaire, messageRelance: messageRelance, texteRappel: texteRappel, aRecevoir: aRecevoir, majLots: majLots, lotsOuverts: lotsOuverts, soldeRubrique: soldeRubrique, fondsAffectes: fondsAffectes, totaux: totaux,
    seancesSorted: seancesSorted, seancePrev: seancePrev, nextNumero: nextNumero, analyseBudget: analyseBudget, totalDivers: totalDivers, parRubrique: parRubrique,
    depLabel: depLabel, totalFonctionnement: totalFonctionnement, motifs: motifs, migrate: migrate,
    assessParoisse: assessParoisse, trimLabel: trimLabel, rubAssessment: rubAssessment,
    rapportMensuel: rapportMensuel, etatRubrique: etatRubrique, texteListe: texteListe, releveMembre: releveMembre, situation: situation,
    parseObjectifs: parseObjectifs, objPerso: objPerso, phasesRubrique: phasesRubrique, aPhases: aPhases, catMembre: catMembre, attenduMembre: attenduMembre, aObjectifs: aObjectifs, reprisMembre: reprisMembre, texteCategories: texteCategories, CATS: CATS,
    listeAdherents: listeAdherents, texteAdherents: texteAdherents, promessesRubrique: promessesRubrique, promessesMembre: promessesMembre, echeancePromesse: echeancePromesse, delaiPromesse: delaiPromesse, dateJour: dateJour, moisApres: moisApres, phaseCulte: phaseCulte, sujetCulte: sujetCulte,
    toHtml: toHtml, toPdf: toPdf, toDocx: toDocx, parseListe: parseListe, matchMembre: matchMembre, parseSaisie: parseSaisie, motsEnChiffres: motsEnChiffres, phon: phon, passation: passation, seanceCouvrant: seanceCouvrant
  };
})();
if (typeof module !== 'undefined') module.exports = Core;
