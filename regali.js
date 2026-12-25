/* Qui si cambia tutto quello che riguarda i regali.
   La chiave è il numero scritto DENTRO il pacchetto.
   punteggio: da 0 a 100, è la "qualità del prompt" mostrata nel verdetto. */
const REGALI = {
  1:  { punteggio: 12, verdetto: "Prompt troppo vago." },
  2:  { punteggio: 9,  verdetto: "Prompt troppo specifico." },
  3:  { punteggio: 21, verdetto: "Hai dimenticato di dire «per favore»." },
  4:  { punteggio: 64, verdetto: "Buon prompt, ma potevi essere più specifico." }, // regalo medio
  5:  { punteggio: 17, verdetto: "Ottima domanda! Ecco una cosa che non c'entra nulla." },
  6:  { punteggio: 30, verdetto: "Ho interpretato liberamente." },
  7:  { punteggio: 100, verdetto: "Prompt eccellente. Si vede che sai comunicare con le macchine." }, // regalo bello
  8:  { punteggio: 4,  verdetto: "Hai ragione, mi scuso per l'errore. Ecco lo stesso errore." },
  9:  { punteggio: 15, verdetto: "Hai esaurito i crediti per i regali belli." },
  10: { punteggio: 26, verdetto: "Come richiesto, ecco il tuo unicorno." }
};

/* Frasi della finta elaborazione: ne escono 4 a caso ogni volta. */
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
