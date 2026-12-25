/* Qui si cambia tutto quello che riguarda i regali.
   La chiave è il numero scritto SUL pacchetto.
   fascia: 3 il migliore, 2 medio, 1 scarso. I prompt migliori ricevono le fasce più alte.
   frase: allude al regalo senza svelarlo. */
const REGALI = {
  1:  { fascia: 1, frase: "Ci ho messo tutto me stesso. Cioè pochissimo, e in due dimensioni." },
  2:  { fascia: 3, frase: "È il pezzo migliore della serata. L'ho assegnato con estrema competenza, quindi non chiedermi come." },
  3:  { fascia: 1, frase: "Si muove più lui in un minuto che certi invitati in tutta la serata." },
  4:  { fascia: 1, frase: "Volevo farti un regalo di un certo spessore. Poi l'ho generato." },
  5:  { fascia: 1, frase: "Ha uno spirito natalizio instancabile. Tu, dopo dieci minuti, un po' meno." },
  6:  { fascia: 1, frase: "Ti ci attaccherai subito. Non è una promessa, è una caratteristica tecnica." },
  7:  { fascia: 1, frase: "Fa sempre la stessa cosa e ne va fierissimo. Praticamente un mio collega." },
  8:  { fascia: 2, frase: "Sembra facile. Lo sembrava anche scrivere un buon prompt." },
  9:  { fascia: 2, frase: "Tecnologia superata da qualche milione di anni, eppure decolla meglio delle mie idee." },
  10: { fascia: 2, frase: "Ti terrà occupato per ore. Poi lo poserai su una mensola, dicendo che l'avevi quasi finito." }
};

/* Frasi della finta elaborazione: ne escono alcune a caso ogni volta. */
const ELABORAZIONI = [
  "Sto ragionando…",
  "Consulto 4 miliardi di regali…",
  "Ignoro parte della richiesta…",
  "Conto le dita delle mani…",
  "Invento una fonte attendibile…",
  "Aggiungo un tramonto che nessuno ha chiesto…",
  "Chiedo a un'altra AI…",
  "Faccio finta di aver capito…"
];
