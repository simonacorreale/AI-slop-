// Si lancia con: node valuta.test.js
const assert = require("node:assert");
const fs = require("node:fs");
const vm = require("node:vm");
for (const f of ["regali.js", "valuta.js"]) vm.runInThisContext(fs.readFileSync(__dirname + "/" + f, "utf8"));

const ottimo = "Vorrei un maglione blu di lana per mia sorella, ma senza renne, grazie";
assert(valuta(ottimo) >= 70);
assert(valuta("Un drone") < 20);
assert(valuta(ottimo.toUpperCase()) < valuta(ottimo));
assert(valuta("drone drone drone drone drone") < valuta("Un drone"));
assert.equal(valuta("🎁"), 0);
assert.equal(valuta((ottimo + ". ").repeat(50)), valuta(ottimo)); // un testo lungo non è penalizzato
assert.equal(valuta("Un libro per piacere"), valuta("Un libro per favore"));
assert(valuta("Un tè perché ho freddo") > valuta("Un tè quando ho freddo"));

// Commenti: gruppo giusto e nessuna ripetizione finché ci sono frasi.
const commento = (...prompt) => commenta(prompt.map(p => ({ prompt: p })));
assert.equal(commento("Un drone"), COMMENTI[0].frasi[0]);
assert.equal(commento(ottimo), COMMENTI[3].frasi[0]);
assert.equal(commento("Un drone", ottimo, "Un drone"), COMMENTI[0].frasi[1]);
assert.equal(commento(...Array(6).fill("Un drone")), COMMENTI[0].frasi[0]);

// L'ultimo a scrivere vince il pacchetto migliore se il suo prompt è il migliore.
const giocatori = Array.from({ length: 9 }, (_, i) => ({ nome: "G" + i, prompt: "Un drone" }));
for (let i = 0; i < 200; i++) {
  const c = assegna([...giocatori, { nome: "Ultimo", prompt: ottimo }]);
  assert.equal(c[0].nome, "Ultimo");
  assert.deepEqual(c.map(g => REGALI[g.numero].fascia), [3, 2, 2, 2, 1, 1, 1, 1, 1, 1]);
  assert.equal(new Set(c.map(g => g.numero)).size, 10);
}

// Tutti scarsi: si va a sorte, quindi non vince sempre il meno peggio.
const scarsi = [...giocatori, { nome: "Meno peggio", prompt: "Vorrei un drone" }];
const primi = new Set();
for (let i = 0; i < 500; i++) {
  const c = assegna(scarsi);
  assert(tuttiScarsi(c));
  assert.equal(new Set(c.map(g => g.numero)).size, 10);
  primi.add(c[0].nome);
}
assert(primi.size > 1);
console.log("ok");
