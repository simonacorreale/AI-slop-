const chat = document.querySelector("#chat");
const modulo = document.querySelector("#modulo");
const campo = document.querySelector("#campo");
const etichetta = document.querySelector("#etichetta");
const invia = modulo.querySelector("button");
const CHIAVE = "ai-slop";

// fase: "prompt" (aspetta il prompt), "numero" (aspetta il numero), "fine"
let stato = { fase: "prompt", prompt: "", numero: null };

const attendi = ms => new Promise(r => setTimeout(r, ms));

// Il salvataggio serve solo a non perdere il prompt se la pagina si ricarica.
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); } catch {}
}
function carica() {
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE));
    if (s && s.prompt && (s.fase === "numero" || (s.fase === "fine" && REGALI[s.numero]))) return s;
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

function preparaCampo() {
  const numero = stato.fase === "numero";
  modulo.hidden = stato.fase === "fine";
  etichetta.textContent = numero ? "Il numero del pacchetto" : "Il tuo prompt";
  campo.placeholder = numero ? "Il numero del pacchetto" : "Scrivi il tuo prompt";
  campo.inputMode = numero ? "numeric" : "text";
  campo.disabled = invia.disabled = false;
  chat.scrollTop = chat.scrollHeight;
}

function mescola(lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

async function elabora() {
  document.body.classList.add("pensa");
  const riga = aggiungi(crea("p", "elabora", ""));
  for (const frase of mescola(ELABORAZIONI).slice(0, 4)) {
    riga.textContent = frase;
    chat.scrollTop = chat.scrollHeight;
    await attendi(1400);
  }
  riga.remove();
  document.body.classList.remove("pensa");
}

function chiediNumero() {
  bot("Il tuo regalo è pronto. Pesca un pacchetto e aprilo.");
  bot("Dentro c'è un numero: scrivimelo e ti dico com'era il tuo prompt.");
}

async function riceviPrompt(testo) {
  utente(testo);
  // La fase si salva subito: se la pagina si ricarica durante l'attesa, il prompt resta.
  stato = { fase: "numero", prompt: testo, numero: null };
  salva();
  campo.disabled = invia.disabled = true;
  await attendi(500);
  await elabora();
  chiediNumero();
  preparaCampo();
}

function mostraVerdetto() {
  const { punteggio, verdetto } = REGALI[stato.numero];
  const carta = crea("section", "verdetto");
  carta.append(crea("p", "giudizio", verdetto));
  const qualita = crea("p", "qualita");
  qualita.append(crea("span", "", "Qualità del prompt"), crea("span", "", punteggio + "%"));
  const barra = crea("div", "barra");
  const pieno = crea("span");
  pieno.style.width = punteggio + "%";
  barra.append(pieno);
  carta.append(qualita, barra, crea("p", "citato", "Avevi chiesto: «" + stato.prompt + "»"));
  aggiungi(carta);
  bot("Ora rileggi il tuo prompt ad alta voce, con il regalo in mano.");

  const azioni = crea("div", "azioni");
  const nuovo = crea("button", "", "Nuovo prompt");
  const rigenera = crea("button", "secondario", "Ho il gettone Rigenera");
  nuovo.type = rigenera.type = "button";
  nuovo.onclick = ricomincia;
  rigenera.onclick = () => {
    azioni.remove();
    stato = { ...stato, fase: "numero", numero: null };
    salva();
    bot("Consegna il gettone e pesca di nuovo. Il secondo regalo te lo tieni, anche se è peggio.");
    bot("Che numero è uscito?");
    preparaCampo();
  };
  azioni.append(nuovo, rigenera);
  aggiungi(azioni);
}

async function riceviNumero(testo) {
  utente(testo);
  const n = /^\d+$/.test(testo) ? Number(testo) : NaN;
  if (!Object.hasOwn(REGALI, n)) {
    bot("Questo numero me lo sono inventato io o te lo sei inventato tu? Scrivi solo quello che trovi nel pacchetto.");
    return;
  }
  campo.disabled = invia.disabled = true;
  const riga = aggiungi(crea("p", "elabora", "Valuto il tuo prompt…"));
  document.body.classList.add("pensa");
  await attendi(1800);
  document.body.classList.remove("pensa");
  riga.remove();
  stato = { ...stato, fase: "fine", numero: n };
  salva();
  preparaCampo();
  mostraVerdetto();
}

function ricomincia() {
  stato = { fase: "prompt", prompt: "", numero: null };
  salva();
  chat.replaceChildren();
  bot("Ciao, sono AI slop. Posso generare qualsiasi regalo.");
  bot("Descrivi quello che vorresti. Se poi non ti piace, il problema è il prompt.");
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
  if (!testo || campo.disabled) return;
  campo.value = "";
  adattaAltezza();
  if (stato.fase === "prompt") riceviPrompt(testo);
  else riceviNumero(testo);
});

const salvato = carica();
if (salvato) {
  stato = salvato;
  utente(stato.prompt);
  if (stato.fase === "fine") mostraVerdetto();
  else chiediNumero();
  preparaCampo();
} else {
  ricomincia();
}
