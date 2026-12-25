# Nydosauro

[Gioca dal browser](https://revolutionbusiness.github.io/nydosauro/) · [Esplora la crescita](https://revolutionbusiness.github.io/nydosauro/evoluzioni.html) · [Guarda la prima trasformazione](https://revolutionbusiness.github.io/nydosauro/assets/evoluzione.mp4) · [Le 40 forme](evoluzioni.jpg)

Un cucciolo attraversa venti mondi e cresce fino a diventare un drago. Ogni mondo corrisponde a due livelli consecutivi. Arrivato al livello 40, puoi continuare a correre per battere il tuo record.

![Nydosauro nella Laguna smeraldo](assets/copertina.jpg)

## Come si gioca

Premi **GIOCA**. Fai un clic o un tocco in qualsiasi punto del percorso per saltare. La durata della pressione non cambia il salto. Segui le gemme per trovare il momento giusto. Con la tastiera puoi anche usare Spazio o Freccia su.

| Raccogli | Esperienza |
| --- | ---: |
| Gemma | 2 XP |
| Frutto | 10 XP |
| Uovo dorato | 30 XP |

Ogni scenario dura **2 minuti di corsa effettiva**. Dopo appena 30 secondi corri già dal 50% al 58% più veloce rispetto alla partenza e la velocità continua a salire fino al traguardo.

Il primo ostacolo, la distanza tra i salti e la posizione dei premi cambiano a ogni corsa. Le gemme seguono nove traiettorie con altezze e distanze variabili. I tratti liberi possono contenere file di gemme, frutti o uova dorate. Un tocco dato negli ultimi 145 millisecondi di un salto viene eseguito appena il drago tocca terra.

La barra verde indica la crescita del drago. Gli XP anticipano la trasformazione, che scatta al primo atterraggio sicuro dopo aver riempito la barra, intorno al primo minuto. Il tempo si ferma per **6 secondi** e la musica di sottofondo lascia spazio a una fanfara mentre il drago cambia forma. La corsa riparte da sola. Alla fine di ogni scenario, una seconda trasformazione introduce il mondo successivo. Dopo il ventesimo puoi continuare in modalità infinita.

Ci sono [100 famiglie di ostacoli](ostacoli.jpg), cinque esclusive per mondo. Ogni famiglia ha 32 varianti. Durante i 20 scenari ogni combinazione appare al massimo una volta. Nella corsa infinita le varianti tornano in gioco.

A ogni livello aumenta il raggio di raccolta. Le gemme caricano uno scudo che assorbe automaticamente un impatto. La soglia diminuisce durante la crescita e dal livello 20 puoi accumulare due scudi.

La prima collisione senza scudo conclude la partita. La corsa successiva ricomincia dal primo livello, con zero metri e zero esperienza. La schermata del titolo conserva la distanza migliore e la forma raggiunta in quella corsa. Record, ultima corsa e preferenza audio rimangono nel browser del dispositivo. Se cancelli i dati del sito, perdi anche il record.

## Esecuzione locale

Apri `index.html` in un browser moderno. Non serve installare dipendenze. I file del gioco, la musica e il carattere tipografico sono locali.

I test della simulazione si avviano con Node.js 22 o successivo eseguendo `node --test tests/runner.test.js` dalla radice del progetto.

## Crediti

Personaggio e ostacoli disegnati con Canvas 2D. Paesaggi originali realizzati con ImageGen. Musica strumentale originale realizzata con Sound. Carattere [Lilita One](assets/OFL.txt) di Juan Montoreano, distribuito con SIL Open Font License 1.1.
