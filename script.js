const chat = document.querySelector("#chat");
const modulo = document.querySelector("#modulo");
const campo = document.querySelector("#campo");
const etichetta = document.querySelector("#etichetta");
const CHIAVE = "ai-slop";
const TOTALE = Object.keys(REGALI).length;

// giocatori: { nome, prompt } di chi ha già scritto; classifica: il risultato, null finché il giro è aperto
let stato = { giocatori: [], classifica: null };
let nome = ""; // chi sta scrivendo adesso, vuoto finché non si presenta

const attendi = ms => new Promise(r => setTimeout(r, ms));

// Il salvataggio conserva il giro e la classifica se la pagina si ricarica.
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); } catch {}
}
function carica() {
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE));
    if (s && Array.isArray(s.giocatori)) return s;
  } catch {}
  return null;
}

function crea(tag, classe, testo) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (testo !== undefined) el.textContent = testo;
  return el;
}
function aggiungi(el) {
  chat.append(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}
const bot = testo => aggiungi(crea("p", "msg bot", testo));
const utente = testo => aggiungi(crea("p", "msg utente", testo));

function pulsante(testo, azione) {
  const azioni = crea("div", "azioni");
  const b = crea("button", "", testo);
  b.type = "button";
  b.onclick = azione;
  azioni.append(b);
  return azioni;
}

function preparaCampo() {
  modulo.hidden = false;
  etichetta.textContent = nome ? "Il tuo prompt" : "Il tuo nome";
  campo.placeholder = nome ? "Scrivi il tuo prompt" : "Scrivi il tuo nome";
  chat.scrollTop = chat.scrollHeight;
}

async function elabora(frasi) {
  const riga = aggiungi(crea("p", "elabora", ""));
  for (const frase of frasi) {
    riga.textContent = frase;
    chat.scrollTop = chat.scrollHeight;
    await attendi(1400);
  }
  riga.remove();
}

function riceviNome(testo) {
  testo = testo.replace(/\s+/g, " ");
  if (stato.giocatori.some(g => g.nome.toLowerCase() === testo.toLowerCase())) {
    bot("Ho già un partecipante che si chiama " + testo + ". Aggiungi l'iniziale del cognome.");
    return;
  }
  chat.replaceChildren(); // via il saluto iniziale
  nome = testo;
  utente(nome);
  bot("Piacere, " + nome + ". Descrivi il regalo che vorresti. Se poi non ti piace, il problema è il prompt.");
  preparaCampo();
}

async function riceviPrompt(testo) {
  utente(testo);
  stato.giocatori.push({ nome, prompt: testo });
  salva();
  modulo.hidden = true;
  await elabora([mescola(ELABORAZIONI)[0], "Valuto il tuo prompt…"]);
  bot("Qualità del prompt: " + valuta(testo) + "%.");
  bot(commenta(stato.giocatori));
  bot("Il tuo pacchetto lo scopri alla fine, " + nome + ", quando avranno scritto tutti.");
  if (stato.giocatori.length === TOTALE) proponiClassifica();
  else aggiungi(pulsante("Passa al prossimo giocatore", prossimo));
}

function proponiClassifica() {
  modulo.hidden = true;
  bot("Avete scritto tutti. Ora tocca a me giudicarvi.");
  aggiungi(pulsante("Vedi la classifica", chiudiGiro));
}

async function chiudiGiro() {
  // Si assegna e si salva subito: ricaricare la pagina non cambia i pacchetti.
  stato.classifica = assegna(stato.giocatori);
  salva();
  chat.replaceChildren();
  modulo.hidden = true;
  await elabora([...mescola(ELABORAZIONI).slice(0, 3), "Valuto i vostri prompt…"]);
  mostraClassifica();
}

function mostraClassifica() {
  modulo.hidden = true;
  if (tuttiScarsi(stato.classifica)) bot("Nessun prompt era all'altezza, quindi ho tirato a sorte. Il posto in classifica non è merito di nessuno.");
  bot("Ecco la classifica. Ognuno prenda il pacchetto con il numero indicato.");
  const tabella = crea("table", "classifica");
  const testa = crea("tr");
  for (const t of ["Posto", "Nome", "Prompt", "Pacchetto"]) {
    const th = crea("th", "", t);
    th.scope = "col";
    testa.append(th);
  }
  tabella.append(testa);
  stato.classifica.forEach((g, i) => {
    const riga = crea("tr");
    const chi = crea("td");
    chi.append(crea("strong", "", g.nome), crea("p", "citato", "«" + g.prompt + "»"), crea("p", "", REGALI[g.numero].frase));
    riga.append(crea("td", "", i + 1 + "°"), chi, crea("td", "", g.punti + "%"), crea("td", "numero", g.numero));
    tabella.append(riga);
  });
  aggiungi(tabella);
  bot("Ora rileggete i prompt ad alta voce, con il regalo in mano.");
  aggiungi(pulsante("Ricomincia da capo", azzera));
  chat.scrollTop = 0;
}

function azzera() {
  if (!confirm("Azzero tutta la partita? Nomi, prompt e classifica vengono cancellati.")) return;
  try { localStorage.removeItem(CHIAVE); } catch {}
  location.reload(); // ferma anche un'eventuale attesa in corso
}
document.querySelector("#azzera").onclick = azzera;

function prossimo() {
  nome = "";
  chat.replaceChildren();
  const fatti = stato.giocatori.length;
  const saluto = crea("div", "saluto");
  saluto.append(
    crea("div", "logo"),
    crea("p", "", "Giocatore " + (fatti + 1) + " di " + TOTALE),
    crea("h2", "", "Ciao, sono AI slop"),
    crea("p", "", "Posso generare qualsiasi regalo. Tu come ti chiami?")
  );
  // Se si gioca in meno di TOTALE, il giro si chiude da qui.
  if (fatti > 1) saluto.append(pulsante("Abbiamo scritto tutti", () => {
    if (confirm("Chiudo il giro con " + fatti + " partecipanti? Poi non si può aggiungere nessuno.")) chiudiGiro();
  }));
  aggiungi(saluto);
  preparaCampo();
}

function adattaAltezza() {
  campo.style.height = "auto";
  campo.style.height = campo.scrollHeight + "px";
}
campo.addEventListener("input", adattaAltezza);
campo.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    modulo.requestSubmit();
  }
});
modulo.addEventListener("submit", e => {
  e.preventDefault();
  const testo = campo.value.trim();
  if (!testo || modulo.hidden) return;
  campo.value = "";
  adattaAltezza();
  if (nome) riceviPrompt(testo);
  else riceviNome(testo);
});

stato = carica() ?? stato;
if (stato.classifica) mostraClassifica();
else if (stato.giocatori.length === TOTALE) proponiClassifica();
else prossimo();
