// Le tabelle ufficiali di Alloggiati Web (Polizia di Stato): Stati, Comuni e tipi di documento con i loro codici.
// VUOTE di proposito: i codici non si inventano. Si scaricano dal portale Alloggiati Web con l'accesso di un host (sezione Supporto: tabelle dei
// tabelle) e si mettono qui con lo script che verrà nel pezzo 6 (installazione). Forma delle chiavi: maiuscolo senza accenti;
// i Comuni come «NOME|PROVINCIA». Finché sono vuote, ogni schedina chiede all'host i codici che mancano e se li ricorda.
export const TABELLE_ALLOGGIATI = { stati: {}, comuni: {}, documenti: {} }
