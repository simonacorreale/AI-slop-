/* Valutazione dei prompt e assegnazione dei pacchetti.
   shortcut: guarda la forma del testo, non il significato; serve un'AI per capirlo davvero. */
const DETTAGLI = /^(\d+|due|tre|quattro|cinque|dieci|ross\w|blu|verd\w|giall\w|ner\w|bianc\w+|rosa|viola|grigi\w?|aranci\w+|marron\w|azzurr\w|dorat\w|argent\w+|legno|lana|cotone|pelle|seta|metallo|acciaio|vetro|plastica|ceramica|carta|grand\w|piccol\w|mini|lung\w+|cort\w|alt[oaie]|larg\w+|morbid\w|cald\w|legger\w|elettric\w+|cm|metr\w|litr\w|kg|euro)$/;
const MOTIVO = /\b(perche|cosi|mi serve|mi servono|per (il |la |i |le )?(mio|mia|miei|mie)|per quando|per (?!piacere)\w+[aei]re)\b/;
const VINCOLI = /\b(ma|pero|senza|tranne|purche|almeno|massimo|solo|che non|non troppo)\b/;
const GENTILEZZA = /\b(per favore|per piacere|per cortesia|grazie|gentil\w+|vorrei|potresti)\b/;
const A_CASO = /([a-z])\1{3}|[bcdfghjklmnpqrstvwxz]{5}/;

function valuta(testo) {
  const t = testo.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""); // senza accenti
  const parole = t.match(/\w+/g) ?? [];
  const distinte = [...new Set(parole)];
  let punti = Math.min(distinte.length, 12) * 2.5;
  punti += [0, 10, 18, 25][Math.min(distinte.filter(p => DETTAGLI.test(p)).length, 3)];
  if (MOTIVO.test(t)) punti += 20;
  if (VINCOLI.test(t)) punti += 15;
  if (GENTILEZZA.test(t)) punti += 10;
  if (testo.length > 3 && testo === testo.toUpperCase() && testo !== testo.toLowerCase()) punti -= 10;
  if (parole.length > 3 && distinte.length < 12 && distinte.length < parole.length * 0.6) punti -= 10;
  if (A_CASO.test(t)) punti -= 10;
  return Math.max(0, Math.round(punti));
}

// Commento all'ultimo prompt: dentro un gruppo le frasi si alternano, così due vicini non ricevono la stessa.
function commenta(giocatori) {
  const gruppi = giocatori.map(g => COMMENTI.findLast(c => valuta(g.prompt) >= c.da));
  const gruppo = gruppi.at(-1);
  return gruppo.frasi[(gruppi.filter(x => x === gruppo).length - 1) % gruppo.frasi.length];
}

function mescola(lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Sotto questo punteggio un prompt è scarso: se lo sono tutti, si va a sorte.
const SUFFICIENZA = 30;
const tuttiScarsi = classifica => classifica.every(g => g.punti < SUFFICIENZA);

// Dal prompt migliore al peggiore, con i pacchetti dal più bello al più scarso.
// Si mescola prima di ordinare: a parità di punti o di fascia decide il caso.
function assegna(giocatori) {
  const pacchetti = mescola(Object.keys(REGALI).map(Number)).sort((a, b) => REGALI[b].fascia - REGALI[a].fascia);
  const ordine = mescola(giocatori.map(g => ({ ...g, punti: valuta(g.prompt) })));
  if (!tuttiScarsi(ordine)) ordine.sort((a, b) => b.punti - a.punti);
  return ordine.map((g, i) => ({ ...g, numero: pacchetti[i] }));
}
