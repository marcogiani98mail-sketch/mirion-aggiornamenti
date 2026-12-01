# Il kit comune

Passo 2 della ricostruzione (vedi `ricostruzione/LEGGIMI.md`). Il kit è quello che tutti i prodotti (Alpha, Fit, Trainer,
Uno Case, i prossimi) e la regia (Mirion) usano allo stesso modo. Per ora contiene le due regole che reggono tutto il resto:

| File | Cosa fa |
| --- | --- |
| `ruoli.js` | chi entra e con quali accessi: proprietario, socio, fondatore di un prodotto, collaboratore, tester, cliente, opportunità |
| `pannello.js` | il pannello: le 5 risposte che ogni prodotto dà alla regia (come stai, chi ti usa, quanto costi, cosa è successo, come ti provo) |
| `ia.js` | l'IA in un punto solo: le card IA (forma di Alpha, con `senzaIA` obbligatorio), il registro per prodotto, i tetti e i consumi (`uso:<id>:<mese>`), i prezzi di Haiku e i costi per il pannello; esempio: «Riordina i file» |
| `estensioni.js`, `estensioni/catalogo.js` | lo stampo delle estensioni (Bank, Fatture, Mail, Social…): definizione con controlli, registro con accendi/spegni per contenitore (`regia` o un prodotto), tutte SPENTE di partenza, `attive()` secondo i ruoli; ogni estensione funziona a mano, API e IA sono un di più. Prove: `node app/kit/prova/estensioni.prova.js` |
| `dati.js` | i dati in un posto solo: il magazzino `{ leggi, scrivi, togli, lista }` su memoria, kv di Alpha/Supabase o browser (solo comodità), chiavi `dati:<prodotto>:<persona>:<nome>`, versioni contro i conflitti, e il registro delle chiavi del browser di oggi con dove andranno (prove: `node app/kit/prova/dati.prova.js`) |
| `aspetto.css`, `temi.js` | l'aspetto unico: variabili di tema, vetro, luci morbide, carte, chip e tendine a tema; i 4 temi (Prugna, Mare, Salvia, Ambra) e «La tua» da un colore solo, con le icone a tema |
| `adattatori/alpha.js` | il pannello di Mirion Alpha, ricavato da quello che Alpha già restituisce al proprietario (`GET /admin/clienti`): Alpha non si tocca |

Prove: `node app/kit/prova/kit.prova.js` e `node app/kit/prova/ia.prova.js` (niente rete, niente costi).

Le prossime parti del kit (dati, IA, aspetto, estensioni a stampo) arrivano una alla volta, ognuna con le sue prove.
Sta dentro `app/` perché lo usano anche le pagine: la Mirion nuova (`nuova/`) lo serve in sola lettura all'indirizzo `/kit/`. La Mirion di oggi non lo usa.
