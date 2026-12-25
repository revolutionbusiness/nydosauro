# Nydosauro

[Gioca dal browser](https://revolutionbusiness.github.io/nydosauro/) · [Esplora la crescita](https://revolutionbusiness.github.io/nydosauro/evoluzioni.html) · [Guarda la prima trasformazione](https://revolutionbusiness.github.io/nydosauro/assets/evoluzione.mp4) · [Anteprima dei pericoli in 63 secondi](https://revolutionbusiness.github.io/nydosauro/assets/pericoli.mp4)

Un cucciolo attraversa venti mondi e cresce fino a diventare un drago. Ogni mondo corrisponde a due livelli consecutivi. Arrivato al livello 40, puoi continuare a correre per battere il tuo record.

![Nydosauro nella Laguna smeraldo](assets/copertina.jpg)

## Come si gioca

Premi **GIOCA**. Per saltare basta un clic o un tocco in qualsiasi punto del percorso. Puoi usare anche Spazio o Freccia su. Il salto ha sempre la stessa altezza. Se tocchi negli ultimi 145 millisecondi di un salto, il drago riparte appena tocca terra.

Ogni scenario dura **due minuti di corsa effettiva**. Guadagni 1 XP al secondo. A **60 XP** il tempo si ferma per sei secondi mentre il drago si trasforma. La corsa riprende automaticamente nello stesso mondo. Dopo altri 60 XP raggiungi il mondo successivo. Alla fine del ventesimo scenario, il drago di livello 40 continua a correre finché riesci a evitare gli ostacoli.

Il primo scenario contiene 78 ostacoli. Ogni mondo aggiunge un ostacolo e aumenta la velocità rispetto al precedente. Al trentesimo secondo la velocità è già circa il 58% sopra quella iniziale e continua ad aumentare fino al traguardo. Il ritmo dei salti cambia a ogni partita.

La prima collisione conclude la partita. La corsa successiva ricomincia dal primo livello con zero metri e zero esperienza. Sul titolo vedi la distanza migliore e la forma raggiunta in quella corsa. Record, ultima corsa e preferenza audio rimangono nel browser del dispositivo. Se cancelli i dati del sito, perdi anche il record.

## Pericoli

Ogni mondo ha cinque famiglie di ostacoli e un evento speciale. Le due frecce scure segnalano il pericolo in arrivo. Guarda il movimento dell’ostacolo per decidere quando saltare. Dopo la trasformazione gli eventi diventano più frequenti.

<details>
<summary>Scopri i 20 eventi</summary>

| Scenario | Evento |
| --- | --- |
| 1 · Laguna smeraldo | Fauci che emergono dall’acqua |
| 2 · Vulcano corallo | Bombe di lava lanciate verso il drago |
| 3 · Isole della luna | Meteoriti in caduta |
| 4 · Valle dei ciliegi | Ventagli di lame |
| 5 · Oasi del Sole | Lastre che affondano nelle sabbie mobili |
| 6 · Atlantide | Onda anomala |
| 7 · Tempio di giada | Rovi che spuntano dal terreno |
| 8 · Ghiacciai boreali | Ghiaccio che si frantuma |
| 9 · Canyon dei giganti | Massi in movimento |
| 10 · Castello nel cielo | Cancelli a spuntoni e ponti che cedono |
| 11 · Bosco incantato | Funghi che si gonfiano ed esplodono |
| 12 · Città del tempo | Botole a ingranaggi |
| 13 · Baia dei pirati | Palle di cannone che rimbalzano |
| 14 · Dolcilandia | Passerelle di caramello che si sciolgono |
| 15 · Forgia dei draghi | Fiammate dal cielo |
| 16 · Grotta di cristallo | Punte di quarzo in rapida crescita |
| 17 · Metropoli neon | Barriere laser |
| 18 · Oltre le stelle | Coppie di satelliti in orbita |
| 19 · Trono dei fulmini | Scariche elettriche |
| 20 · Portale infinito | Varchi che risucchiano la strada |

</details>

## Grafica

I 20 scenari in pixel art sono disegnati da `landscape.js` in più piani che scorrono a velocità diverse. La stessa grafica è disponibile aprendo il gioco direttamente dal PC, senza connessione. Il fondale usa grigi tenui, mentre il dinosauro e gli ostacoli risaltano in grafite.

[Guarda le 40 forme nei loro scenari](evoluzioni.jpg) · [Guarda i 100 ostacoli](ostacoli.jpg)

## Esecuzione locale

Apri `index.html` in un browser moderno. Non serve installare dipendenze. I file del gioco, la musica e il carattere tipografico sono locali. I video sono anteprime separate e non vengono scaricati durante il gioco.

Con Node.js 22 o successivo, esegui `node --test tests/runner.test.js` dalla radice del progetto. Per le verifiche grafiche facoltative usa `node --test tests/render.cjs` con `@napi-rs/canvas` 0.1.80 disponibile. La verifica dei 20 panorami avviene senza immagini esterne in tre formati di schermo. Un secondo test confronta lo stesso fotogramma disegnato su due colori di partenza diversi per individuare residui di fotogrammi precedenti.

## Crediti

Personaggio, ostacoli e scenari in pixel art realizzati con Canvas 2D. Musica strumentale originale realizzata con Sound. Carattere [Jersey 10](assets/Jersey-OFL.txt) del progetto Soft Type, distribuito con SIL Open Font License 1.1.
