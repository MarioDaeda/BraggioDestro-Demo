Ricerca di psicologia cognitiva e
usabilità per la progettazione
dell'interfaccia di Jarvis
L'ipotesi di adottare una schermata unica a mappa mentale priva di barra laterale come
interfaccia principale di Jarvis è sconsigliata dalle evidenze di psicologia cognitiva e
interazione uomo-macchina (HCI, Human-Computer Interaction). Mentre le mappe
concettuali offrono benefici moderati o forti quando lo studente le costruisce attivamente per
apprendere (ampiezza d'effetto g = 0,72 rispetto a g = 0,43 per la sola consultazione di mappe
già pronte nella meta-analisi di Schroeder et al. 2018, con la precisazione che mappe
concettuali e mappe mentali non sono strutture intercambiabili), le interfacce di navigazione a
grafo nodo-collegamento o radiali non migliorano le prestazioni operative rispetto a strutture
gerarchiche tradizionali. Negli esperimenti controllati su sistemi di visualizzazione ad albero,
nessuna interfaccia grafica avanzata ha superato un pannello gerarchico classico come
Windows Explorer, mentre i layout radiali e dinamici compromettono la memoria spaziale,
aumentano il disorientamento e introducono barriere di accessibilità per utenti non tecnici e
tecnologie assistive.
Per un gestionale usato da computer da profili non necessariamente tecnici (titolare, segreteria
e tutor) in attività ripetitive e ad alta responsabilità economica e operativa, l'architettura più
efficace è una soluzione ibrida ancorata. Essa combina una barra laterale sinistra compatta e
fissa filtrata per ruolo (5–8 macro-voci raggruppate per aree semantiche), una schermata
iniziale a riquadri interattivi (widget) preconfigurati intorno a 3–4 blocchi prioritari, una barra di
ricerca e comandi rapida attivabile anche da tastiera (Ctrl+K / Cmd+K), un pannello laterale
contestuale per l'assistente in chat o a voce con anteprima obbligatoria delle azioni e
un'eventuale vista a grafo locale esclusivamente come modalità secondaria per esplorare
relazioni tra contatti, corsi o archivio video. In letteratura manca tuttavia uno studio controllato
diretto su interfacce a mappa mentale applicate a gestionali per la formazione: le indicazioni
derivano quindi dalla convergenza di meta-analisi educative, esperimenti HCI su menu e alberi,
studi di finanza comportamentale, linee guida primarie di usabilità e valutazioni di prodotti reali.

1. Indice
1.​ Indice
2.​ Sintesi in una pagina per il designer
3.​ Glossario breve
4.​ Principi psicologici e di usabilità
5.​ Galleria ragionata dei prodotti esistenti
6.​ Confronto tra mappa mentale, widget con ricerca e ibrido
7.​ Linee guida per il mockup in ordine di priorità
8.​ Compiti da far provare agli utenti, con metriche

2. Sintesi in una pagina per il designer

Jarvis non è uno strumento di brainstorming creativo: è una cabina di controllo economico e
operativo in cui il titolare monitora liquidità e scadenze fiscali, la segreteria gestisce postazioni e
appuntamenti, e i tutor consultano lezioni e un archivio video. Costruirlo come una mappa
mentale pura senza barra laterale costringerebbe utenti non tecnici a rievocare percorsi
nascosti, inseguire nodi che cambiano coordinate sullo schermo (azzerando la memoria
spaziale) e perdere i punti di ancoraggio necessari nel lavoro quotidiano.
Decisione progettuale
Scelta raccomandata per il
Sintesi dell'evidenza
mockup
Struttura principale
Ibrido: barra laterale fissa +
Mantiene stabilità spaziale,
Home a widget + Ctrl+K
riduce tempi di scansione e
puntamento rispetto ai grafi
Budget visivo per schermata
Massimo 3–4 blocchi
Il focus della memoria di lavoro
informativi principali in primo
gestisce ~4 chunk attivi
piano
Profondità della navigazione
Gerarchia piatta a 2 livelli (5–8 3 o più livelli aumentano errori,
macro-voci in barra laterale)
tempi di ricerca e smarrimento
Dati finanziari e scadenze
Doppia cornice (framing lordo Riduce bias di avversione alle
vs netto a 30 gg) e unità
perdite, ancoraggio e illusioni di
uniformi
liquidità
Assistente chat e voce
Cassetto laterale persistente + La voce fallisce nei confronti; la
pulsanti rapidi + contratto di
chat pura soffre di accordion
esecuzione
editing
Mappa relazionale
Solo vista secondaria locale
I grafi globali generano grovigli
(1–2 gradi) sincronizzata a una illeggibili (hairball) e falliscono
lista
l'accessibilità
I tre miti da abbandonare prima di iniziare i wireframe sono: il "numero magico 7±2" inteso come
capienza fissa di un menu (il limite medio dell'attenzione attiva è vicino a 4 chunk, mentre nei
menu visivi ordinati il riconoscimento consente 4–13 voci senza sovraccaricare la memoria di
lavoro), l'idea che le mappe mentali bilancino meglio "emisfero destro e sinistro" (priva di
riscontro empirico secondo le rassegne enciclopediche disponibili) e la "regola dei 3 clic"
(smentita dai test empirici: contano il costo di scansione e la chiarezza delle etichette, non il
numero assoluto di clic).
Per il primo mockup desktop, imposta tre zone fisse per ruolo: una barra laterale sinistra
ancorata al bordo dello schermo con 5–7 voci testuali accompagnate da icone chiare
(raggruppate in 2–3 blocchi visivi per rispettare il limite attentivo), un'area centrale a widget
preconfigurati con contenitori netti e scadenze in evidenza, e un cassetto destro richiudibile per
l'assistente conversazionale e i dettagli rapidi. Applica subito un contrasto testo/sfondo minimo
di 4,5:1, non affidare mai lo stato di urgenza al solo colore e assicurati che ogni azione
trascinabile o grafica disponga di un equivalente cliccabile e navigabile da tastiera conforme alle
linee guida WCAG 2.2 (Web Content Accessibility Guidelines).

3. Glossario breve
Ogni termine è descritto secondo la sequenza cos'è, caratteristiche fondamentali e a cosa
serve per Jarvis, sciogliendo ogni acronimo alla prima occorrenza.
Memoria di lavoro e raggruppamento (Chunking). Cos'è: sistema cognitivo a capacità
limitata che trattiene ed elabora temporaneamente le informazioni necessarie a un compito

immediato; il chunking è la ricodifica di più elementi isolati in un'unica unità dotata di significato.
Caratteristiche fondamentali: negli adulti il focus attentivo gestisce in media circa 4 chunk
(anche se alcuni ricercatori discutono stime fino a 7 includendo schemi procedurali e tempi più
lunghi di ricodifica) e, secondo la sintesi di Jakob Nielsen sull'usabilità applicata, le tracce non
reiterate decadono rapidamente (circa 18 secondi). A cosa serve: impone di limitare la Home di
Jarvis a 3–4 gruppi decisionali principali e di tenere visibili i dati di riferimento durante modifiche
a fatture o calendari, evitando di far trasportare numeri a mente tra schermate.
Carico cognitivo. Cos'è: sforzo mentale totale imposto alla memoria di lavoro per percepire,
comprendere, decidere e agire dentro un'interfaccia. Caratteristiche fondamentali: somma il
carico intrinseco del compito (ad esempio riconciliare un rimborso) e il carico estraneo prodotto
da layout confusi, attenzione divisa o etichette ambigue. A cosa serve: giustifica la rimozione di
animazioni decorative, cambi di pagina superflui e controlli scollegati dai dati a cui si applicano,
liberando risorse mentali di segreteria e tutor.
Memoria spaziale e memoria associativa. Cos'è: la memoria spaziale codifica la posizione
fisica stabile degli elementi sullo schermo; la memoria associativa recupera concetti tramite
legami semantici (propagazione dell'attivazione tra nodi collegati). Caratteristiche fondamentali:
la memoria spaziale accelera drasticamente i comandi esperti purché le coordinate restino fisse
e dotate di riferimenti distintivi (allineamenti troppo uniformi senza punti di riferimento possono
invece indurre errori collineari); la memoria associativa dipende da pratica, recenza e contesto.
A cosa serve: fonda l'ancoraggio fisso dei menu principali (memoria spaziale) e l'uso di filtri o
schede collegate per passare da un tutor alle sue lezioni e fatture (memoria associativa).
Principi della Gestalt. Cos'è: leggi dell'organizzazione percettiva con cui la vista raggruppa
automaticamente gli stimoli grafici in insiemi coerenti. Caratteristiche fondamentali:
comprendono Prossimità (elementi vicini appaiono correlati), Somiglianza (colore, forma o
dimensione condivisi indicano appartenenza), Regione comune (elementi chiusi in un
contenitore formano un gruppo), Figura/Sfondo, Continuità e Connessione. A cosa serve:
consente di separare KPI (Key Performance Indicator, indicatori chiave di prestazione), filtri e
notifiche tramite spaziature e bordi puliti anziché testi ridondanti.
Riconoscimento rispetto a rievocazione. Cos'è: distinzione tra due modalità di recupero dalla
memoria: il riconoscimento identifica un'opzione visibile come familiare; la rievocazione
costringe a estrarre il dettaglio dalla memoria senza indizi sullo schermo. Caratteristiche
fondamentali: il riconoscimento richiede meno sforzo perché gli indizi visivi attivano direttamente
le associazioni pertinenti. A cosa serve: vieta di nascondere funzioni essenziali dietro icone
senza testo o comandi vocali/testuali da indovinare a memoria, privilegiando etichette visibili e
opzioni cliccabili.
Divulgazione progressiva e organizzatori anticipati. Cos'è: la divulgazione progressiva
(progressive disclosure) è una tecnica di progettazione dell'interfaccia utente (UI, User
Interface) che mostra prima le opzioni essenziali e differisce quelle avanzate su richiesta; gli
organizzatori anticipati (advance organizers) sono quadri introduttivi generali che preparano
l'utente prima dei dettagli. Caratteristiche fondamentali: la variante a fasi (staged disclosure)
guida sequenze lineari passo dopo passo; entrambe migliorano l'apprendibilità purché il
passaggio al livello successivo sia chiaro. A cosa serve: permette al titolare di leggere subito la
sintesi di cassa e aprire dettagli fiscali o campi rari solo quando servono.
Mappa mentale rispetto a mappa concettuale. Cos'è: due metodi visivi distinti: la mappa
mentale (resa popolare da Tony Buzan negli anni Settanta) dirama parole chiave in forma
radiale da un unico nodo centrale; la mappa concettuale (Novak e Gowin) rappresenta reti di
concetti collegati da frecce etichettate con verbi relazionali. Caratteristiche fondamentali: non
vanno confuse come equivalenti, perché la mappa mentale forza un unico centro

gerarchico-associativo mentre la mappa concettuale descrive relazioni multiple e trasversali. A
cosa serve: spiega perché il centro unico della mappa mentale fatica a rappresentare entità
operative trasversali (un evento coinvolge insieme tutor, postazione, contatto e fattura).
Scia informativa (Information Scent). Cos'è: chiarezza con cui etichette e indizi grafici
consentono di prevedere il contenuto di un collegamento prima di fare clic. Caratteristiche
fondamentali: ogni livello gerarchico impone una previsione; se la scia è debole o esistono
distrattori simili, crescono errori e ritorni indietro (backtracking). A cosa serve: obbliga a
nominare le sezioni di Jarvis con il linguaggio quotidiano di amministrazione e didattica anziché
con metafore vaghe.
Legge di Hick-Hyman, Legge di Fitts e Steering Law. Cos'è: modelli quantitativi
dell'ergonomia cognitiva e dell'HCI su decisione e movimento del cursore. Caratteristiche
fondamentali: per Hick-Hyman il tempo decisionale cresce logaritmicamente con numero ed
entropia delle scelte; per Fitts il tempo di puntamento dipende da distanza D e dimensione S del
bersaglio secondo T = a + b \log_2(D/S + 1); la Steering Law mostra che guidare il cursore in
corridoi stretti (come sottomenu a cascata lunghi) è molto più lento del puntamento diretto. A
cosa serve: dimostra il vantaggio di barre laterali ancorate al bordo dello schermo (dimensione
effettiva illimitata lungo l'asse per Fitts) rispetto a rami diagonali o sottomenu a cascata.
Effetto cornice (Framing) e bias cognitivi. Cos'è: fenomeno per cui la stessa informazione
numerica induce decisioni diverse a seconda di come viene presentata (guadagno o perdita,
orizzonte temporale, attributo evidenziato), amplificato da scorciatoie mentali soggette a
distorsioni (bias). Caratteristiche fondamentali: include avversione alle perdite, ancoraggio,
distorsione da disponibilità, eccesso di fiducia (overconfidence) e distorsione di conferma. A
cosa serve: impone di non mostrare saldi bancari isolati senza gli impegni fiscali e i costi fissi
imminenti.
Accessibilità digitale (WCAG 2.2, ARIA ed EAA). Cos'è: standard tecnico WCAG 2.2 del
W3C (World Wide Web Consortium, raccomandazione di dicembre 2024), specifiche ARIA
(Accessible Rich Internet Applications) e quadro normativo dell'EAA (European Accessibility
Act, atto europeo sull'accessibilità in vigore da giugno 2025). Caratteristiche fondamentali:
esigono navigazione da tastiera senza trappole di focus, nomi accessibili per lettori di schermo
(screen reader), alternative a singolo clic per azioni basate sul trascinamento (non-drag),
contrasto minimo 4,5:1 e indipendenza dal solo colore. A cosa serve: rende obbligatoria
l'affiancatura di liste o tabelle sincronizzate e comandi da tastiera completi a qualsiasi vista
grafica di Jarvis.

4. Principi psicologici e di usabilità
4.1 Attenzione, memoria di lavoro, carico cognitivo e raggruppamento
Immagine mentale per il designer. La mente di chi usa Jarvis è come un tavolo da lavoro su
cui stanno al massimo 4 vassoi contemporaneamente: ogni dato decorativo o scollegato dal
compito ruba un vassoio e fa cadere gli appunti lasciati poco prima.
Evidenza (Forte sul limite attentivo ridotto e sul carico cognitivo estraneo; Controversa
sul confine numerico 4 vs 7 in compiti procedurali). La rassegna sottoposta a revisione
paritaria di Nelson Cowan (2001, Behavioral and Brain Sciences, discussa in
https://thedecisionlab.com/reference-guide/psychology/working-memory e analizzata
sperimentalmente in
https://www.researchgate.net/publication/382393939_Modelling_Working_Memory_Capacity_Is

_the_Magical_Number_Four_Seven_or_Does_it_Depend_on_What_You_Are_Counting)
stabilisce che il focus attentivo trattiene in media circa 3–4 chunk negli adulti, in convergenza
con gli studi sulla memoria visiva di array e sull'enumerazione rapida (subitizing). Il celebre
"7±2" di George Miller (1956) non prescriveva affatto liste o menu da sette voci: l'autore stesso
usò un espediente narrativo per accostare tre compiti diversi e sottolineò proprio che la mente
ricodifica gli stimoli in chunk significativi. Esiste un dibattito teorico (es. Pascual-Leone,
confrontato in
https://www.researchgate.net/publication/382393939_Modelling_Working_Memory_Capacity_Is
_the_Magical_Number_Four_Seven_or_Does_it_Depend_on_What_You_Are_Counting)
secondo cui, contando schemi procedurali e con tempi di presentazione più lunghi (oltre 5
secondi), la stima sale verso 7 unità. Tuttavia, per schermate operative consultate a colpo
d'occhio, la sintesi applicativa di Nielsen Norman Group (NN/g, fonte primaria di usabilità,
https://www.uxtigers.com/post/cognitive-load e
https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/) raccomanda di progettare
per 4 chunk attivi, ricordando che secondo la sintesi divulgativa di Nielsen la memoria di lavoro
decade entro circa 18 secondi e che la Teoria del Carico Cognitivo (Sweller, van Merriënboer &
Paas 1998, citata in
https://www.cambridge.org/core/books/interactions-with-search-systems/references/F8A4F69E8
EA1E12ECDD1E1C7A00F54A8 e
https://www.researchgate.net/publication/373332858_A_foolish_consistency_Aligning_interface
_objects_hinders_location_recall_and_may_induce_collinear_errors) dimostra come il carico
estraneo prodotto dall'interfaccia riduca direttamente la capacità disponibile per il compito.
Cosa fare e cosa evitare. Occorre limitare ogni vista iniziale a massimo 4 gruppi informativi
primari, mantenere persistenti totali e bozze durante i flussi multi-schermata, affiancare le
etichette e gli errori direttamente ai relativi campi e fornire un unico pannello di stato per
eventuali operazioni asincrone dell'assistente AI (Artificial Intelligence, intelligenza artificiale). Va
invece evitato l'uso di segnaposto (placeholder) che spariscono quando si digita, perché
obbligano a tenere a mente il formato richiesto, così come badge animati o video in
riproduzione automatica nell'archivio didattico che sequestrano l'attenzione involontaria.
Esempio aziendale (Jarvis). Quando la segreteria registra un rimborso spese o sposta una
lezione, il cassetto laterale mantiene visibili il riepilogo del tutor, la disponibilità dell'aula e il
totale residuo del budget, evitando confronti a memoria tra schede diverse; la Home del titolare
mostra solo 4 macro-riquadri (Cassa e scadenze, Alert operativi, Andamento sedi, Agenda di
oggi).

4.2 Memoria spaziale, memoria associativa, principi della Gestalt e
riconoscimento rispetto a rievocazione
Immagine mentale per il designer. Una cassettiera con etichette fisse si usa quasi a occhi
chiusi grazie alla memoria spaziale, mentre una cassettiera i cui cassetti cambiano ordine ogni
giorno costringe a rileggere tutto ogni mattina. I principi della Gestalt funzionano come i bordi
dei cassetti: dichiarano all'occhio cosa appartiene alla stessa pratica prima ancora di leggere
una parola.
Evidenza (Forte per riconoscimento vs rievocazione, stabilità spaziale e Gestalt;
Moderata sulla cautela verso allineamenti privi di ancoraggi). Le linee guida NN/g
(https://www.nngroup.com/articles/recognition-and-recall/ e
https://www.nngroup.com/articles/ten-usability-heuristics/) mostrano che il riconoscimento riduce

drasticamente lo sforzo cognitivo rispetto alla rievocazione perché gli indizi presenti sullo
schermo propagano l'attivazione lungo le associazioni in memoria. Nell'HCI, gli esperimenti di
Scarr, Cockburn & Gutwin (2012, CommandMaps, citati in
https://studenttheses.uu.nl/bitstream/handle/20.500.12932/12483/Thesis%20Herman%20van%
20den%20Muijsenberg.pdf?sequence=1) e di Ahlström et al. (CHI 2010,
https://ias.aau.at/david/papers/2010/quick_to_be_square_2010_preprint.pdf) provano che
l'apprendimento spaziale dipende dalla stabilità delle posizioni: interfacce adattive che spostano
gli elementi frequenti (come avveniva nei menu di Office 97, poi rimossi) o grafi iperbolici in cui i
nodi saltano da un lato all'altro tra una visita e l'altra distruggono la memoria spaziale. Uno
studio recente segnala tuttavia che allineare in griglie perfettamente uniformi oggetti privi di
ancoraggi distintivi può indurre errori collineari nel richiamo spaziale
(https://www.researchgate.net/publication/373332858_A_foolish_consistency_Aligning_interface
_objects_hinders_location_recall_and_may_induce_collinear_errors). I principi visivi della
Gestalt (Prossimità, Somiglianza, Regione comune, Figura/Sfondo, Continuità) sono codificati
nelle serie video didattiche di NN/g
(https://www.nngroup.com/videos/the-gestalt-principles-intro/,
https://www.nngroup.com/videos/proximity-gestalt/,
https://www.nngroup.com/videos/common-region-gestalt/,
https://www.nngroup.com/videos/similarity-gestalt-principle/).
Cosa fare e cosa evitare. Conviene ancorare in posizioni invariabili le voci principali della barra
laterale e i controlli ricorrenti, usare contenitori netti (Regione comune) e spaziatura differenziata
(Prossimità) per distinguere i gruppi di dati senza riempire lo schermo di righe, e accompagnare
sempre le icone con etichette testuali chiare di 2–4 parole. Vanno evitati menu che si riordinano
da soli in base all'uso recente, griglie indistinte di riquadri tutti uguali privi di gerarchia visiva e
icone astratte prive di testo che costringono a rievocare il significato (satireggiate persino da
NN/g in https://www.nngroup.com/articles/recall-beats-recognition/).
Esempio aziendale (Jarvis). Le voci Finanza, Postazioni & Agenda, Contatti e Archivio Video
occupano sempre le stesse coordinate verticali nella barra sinistra, mentre nell'archivio video
ogni card utilizza la Regione comune per racchiudere miniatura, titolo, docente, corso e durata,
permettendo ai tutor di riconoscere subito i contenuti senza ricordare codici di cartella.

4.3 Mappe mentali: benefici dimostrati, limiti, miti e uso per studiare
rispetto a navigare un software
Immagine mentale per il designer. Disegnare una mappa mentale su carta prima di un esame
aiuta a collegare idee nuove nella propria testa; usarla come menu di un gestionale equivale
però a sostituire l'indice e le corsie numerate di un magazzino con una ragnatela di corde
sospese: per prendere una fattura devi prima decifrare e riaprire la ragnatela.
Evidenza (Forte sui benefici educativi soprattutto nella costruzione attiva e sui limiti nella
navigazione software; Assente l'evidenza diretta su gestionali aziendali — lacuna
dichiarata). Per quanto riguarda i miti diffusi, fonti enciclopediche divulgative
(https://academickids.com/encyclopedia/index.php/Mind_maps) segnalano che l'affermazione
secondo cui le mappe mentali di Buzan bilancino o attivino in modo superiore entrambi gli
emisferi cerebrali — spesso ripetuta in dispense non sperimentali — non dispone di alcuna
prova empirica rispetto ad altre attività mentali. In ambito educativo, meta-analisi peer-reviewed
dimostrano benefici positivi di mappe concettuali, mappe di conoscenza e organizzatori grafici
su ritenzione e comprensione: Nesbit & Adesope (2006, Review of Educational Research, citata

in
https://www.researchgate.net/publication/292502005_A_Meta-analysis_Study_of_Mind_Mappin
g_Techniques_and_Traditional_Learning_Methods e
https://adolescenciaesaude.com/index.php/aes/article/download/2136/1629), Liu et al. (2014, su
studi 1999–2013) e una meta-analisi recente sugli organizzatori grafici (capitolo ResearchGate
novembre 2025 in, g+ = 0,59 memoria e g+ = 0,63 comprensione se generati dallo studente; g+
= 0,70 e g+ = 0,53 se forniti dal docente). Tuttavia, emergono tre limiti decisivi: (1) la
meta-analisi di Schroeder et al. (2018, Educational Psychology Review, citata in
https://adolescenciaesaude.com/index.php/aes/article/download/2136/1629) dimostra che
costruire mappe concettuali produce un effetto quasi doppio (g = 0,72) rispetto a consultare
mappe già fatte (g = 0,43); (2) lo studio randomizzato di Farrand, Hussain & Hennessy (2002,
Medical Education,
https://www.researchgate.net/publication/358797011_Text_recall_and_use_of_advance_organis
ers_in_first_and_second_language) su 50 studenti di medicina ha rilevato un miglioramento del
richiamo fattuale ma una motivazione significativamente più bassa nel gruppo che usava
mappe mentali rispetto alle tecniche scelte liberamente; (3) Karpicke & Blunt (2011, citato in)
hanno provato che la pratica di recupero (retrieval practice) supera l'elaborazione con mappe
concettuali, mentre apprendenti di tipo verbale si appoggiano maggiormente a strutture lineari
testuali (https://ejournal.upsi.edu.my/AJELP/article/download/12901/7299/74843).
Soprattutto, studiare è diverso dal navigare un software: negli esperimenti HCI controllati su
gerarchie e mappe nodo-collegamento, Alfred Kobsa (2004, IEEE InfoVis,
https://www.ics.uci.edu/~kobsa/papers/2004-InfoVis-kobsa.pdf) ha confrontato cinque sistemi di
visualizzazione ad albero (incluso StarTree iperbolico) con la vista tradizionale a due pannelli di
Windows Explorer, osservando che nessuna visualizzazione avanzata ha superato Windows
Explorer nei compiti complessivi. Uno studio a CHI 2010
(https://www.microsoft.com/en-us/research/wp-content/uploads/2010/04/chi2010-pittatree.pdf)
ha dimostrato che un'interfaccia multicolonna è significativamente più veloce (p < 0,001) e
richiede meno trascinamento (panning, p < 0,001) rispetto alla vista tradizionale ad albero
nodo-collegamento. SpaceTree (Plaisant, Grosjean & Bederson 2002,
https://3dvar.com/Plaisant2002SpaceTree.pdf) ha portato vantaggi solo nel tornare su nodi già
visitati e nella stima della topologia globale, senza differenze estreme di velocità rispetto a
Explorer, mentre le visualizzazioni radiali (sunburst) in test recenti ricevono valutazioni
contrastanti perché risultano più difficili da interpretare nonostante l'impatto estetico iniziale
(https://arxiv.org/html/1908.01277v3).
Cosa fare e cosa evitare. Conviene riservare la rappresentazione a grafo esclusivamente a
viste esplorative locali (1–2 gradi di connessione attorno a un cliente, corso o tema video)
sempre affiancate a un elenco testuale. Va invece evitato di usare una mappa radiale ramificata
come unica interfaccia di ingresso per contabilità, scadenze o inserimento dati.
Esempio aziendale (Jarvis). Nella scheda di una scuola cliente o di un percorso formativo, un
pulsante Mappa relazioni apre un grafo locale pulito con 6–10 nodi (tutor assegnati, aule
prenotate, fatture collegate, video registrati) per avere il quadro d'insieme; ma per emettere una
fattura o controllare le scadenze si rimane in viste tabellari e widget stabili.

4.4 Dal generale al particolare: divulgazione progressiva,
organizzatori anticipati, gerarchie e profondità rispetto ad ampiezza
Immagine mentale per il designer. Un buon indice di libro mostra i 6–8 capitoli principali e

lascia i paragrafi dentro ciascun capitolo: non stampa tutto il testo in copertina, ma non ti
costringe nemmeno ad aprire 4 sottocartelle prima di trovare un numero di pagina.
Evidenza (Forte). Gli organizzatori anticipati di Ausubel (meta-analisi di Luiten, Ames &
Ackerson 1980 su American Educational Research Journal, citata in
https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/text-reca
ll-and-use-of-advance-organisers-in-first-and-second-language/B4603C64B0DC45490F610BD3
1F59D0CD) facilitano l'apprendimento ancorando i dettagli a una struttura generale preliminare.
Nel design delle interfacce, la divulgazione progressiva (Nielsen 2006,
https://www.nngroup.com/articles/progressive-disclosure/) e i principi NN/g
(https://www.nngroup.com/videos/progressive-disclosure/) mostrano che differire le opzioni
secondarie riduce gli errori e accelera l'apprendimento dei principianti. Sull'equilibrio tra
profondità e ampiezza, lo studio sperimentale di Larson & Czerwinski (1998, ACM CHI,
https://www.microsoft.com/en-us/research/wp-content/uploads/2016/12/chi98_webdesign.pdf)
su gerarchie da 512 voci ha provato che una struttura profonda a 3 livelli (8×8×8) provoca tempi
di ricerca più lunghi e un aumento significativo dello smarrimento rispetto a strutture larghe a 2
livelli (16×32 e 32×16), pur notando che un primo livello troppo affollato da 32 voci (32×16)
tende a peggiorare lo smarrimento rispetto a 16×32 (p = 0,067). Le sintesi sugli studi classici sui
menu (D. Miller 1981; Kiger 1984; Lee & MacGregor 1985; Norman 1991, riepilogati in
https://www.researchgate.net/publication/259703469_Modeling_Information_Navigation_Implica
tions_for_Information_Architecture e
https://sensemaya.org/information-architecture-principles-for-navigation-in-technical-infrastructur
e-products/) convergono su 4–13 opzioni per pagina (circa 8 per liste non ordinate) e gerarchie
poco profonde. Si noti che 5–8 voci visibili in barra laterale non contraddicono il limite di 4 chunk
della memoria di lavoro: nella barra laterale l'utente applica il riconoscimento visivo (non la
rievocazione a mente) e, raggruppando le voci in 2–3 blocchi separati da spaziatura
(Amministrazione, Operatività, Contenuti), il numero di chunk percepiti resta entro 3–4. Infine, la
"regola dei 3 clic" è un mito infondato (https://www.nngroup.com/articles/3-click-rule/): studi
empirici mostrano che l'abbandono non cresce dopo il terzo clic; conta la qualità della scia
informativa (information scent).
Cosa fare e cosa evitare. Strutturare l'architettura informativa (IA, Information Architecture) su
2 livelli principali (barra laterale + schede o sotto-liste di pagina) con etichette ad alta
information scent e raggruppamenti visivi netti, applicando la divulgazione progressiva per i
campi contabili rari. Evitare gerarchie a 3–4 livelli di rami espandibili nascosti e non proporre
percorsi multipli ambigui verso la stessa impostazione avanzata.
Esempio aziendale (Jarvis). Cliccando Finanza nella barra laterale (livello 1), il titolare trova
subito 4 schede orizzontali al livello 2 (Liquidità, Scadenze fiscali, Fatture, Spese e rimborsi);
nel modulo Nuova fattura, i campi rari come codici esenzione o note di variazione restano chiusi
dietro il pulsante esplicito Opzioni fiscali avanzate.

4.5 Sequenze comunicative, notifiche ("cosa è successo, perché, cosa
fare") e assistente chat/voce
Immagine mentale per il designer. Un collaboratore affidabile non entra in ufficio urlando
"Errore 403!" e non legge a voce alta un foglio Excel da 20 righe: ti dice con calma quale pratica
è bloccata, per quale motivo e ti porge il pulsante per risolverla.
Evidenza (Forte per la struttura delle notifiche ed errori; Forte/Moderata da studi
qualitativi NN/g sui limiti di chatbot puri e voce). Le linee guida primarie NN/g sui messaggi

d'errore (https://www.nngroup.com/articles/error-message-guidelines/) stabiliscono che gli avvisi
devono apparire vicino alla fonte, usare indicatori ridondanti e accessibili (non solo colore,
considerando i circa 350 milioni di persone nel mondo con deficit nella visione dei colori),
distinguere gravità diverse (toast/banner per avvisi non bloccanti vs modali solo per blocchi
critici), evitare controlli prematuri mentre l'utente sta ancora compilando, descrivere il problema
con precisione in linguaggio umano ("cosa è successo" e "perché"), suggerire rimedi concreti
("cosa fare") e mantenere un tono positivo che non colpevolizza l'utente. Per spiegare i concetti
del gestionale tramite la sequenza "cos'è, caratteristiche, a cosa serve", non emerge nei
materiali reperiti una sperimentazione diretta su questa precisa formula verbale (lacuna
dichiarata), ma la sua logica è coerente con gli organizzatori anticipati e con le regole di UI copy
NN/g su tooltip informativi ed esiti delle azioni (https://www.nngroup.com/articles/ui-copy/).
Per l'assistente in chat e a voce, i test di usabilità NN/g su assistenti intelligenti vocali e testuali
(Budiu & Laubheimer 2018, https://www.nngroup.com/articles/intelligent-assistant-usability/;
Budiu 2018, https://www.nngroup.com/articles/chatbots/) dimostrano che la voce ha un'usabilità
scarsa per confronti, elenchi articolati e funzioni da ricordare a memoria, perché l'output
vocale è lento, lineare e satura la memoria di lavoro. Anche le chat testuali generative creano la
"barriera di articolazione" e portano gli utenti a cicli laboriosi di rifinitura (accordion editing e
apple picking, Gibbons, Mugunthan & Nielsen 2023, studio qualitativo su 8 professionisti,
https://www.nngroup.com/articles/accordion-editing-apple-picking/). La soluzione raccomandata
da NN/g (https://www.nngroup.com/articles/ai-paradigm/,
https://www.uxtigers.com/post/cognitive-load) è un'interfaccia ibrida: chat con pulsanti rapidi
precompilati, selezione diretta su elementi dell'interfaccia e un "contratto di esecuzione" che
ricapitola vincoli e modifiche prima di agire.
Cosa fare e cosa evitare. Formattare ogni notifica operativa su tre righe chiare (Cosa è
successo / Perché / Cosa fare con bottone d'azione diretta); affiancare al campo chat
scorciatoie cliccabili contestuali e richiedere conferma esplicita su una scheda di riepilogo
modificabile prima di scrivere su database o calendari; usare l'input vocale soprattutto per
dettare richieste brevi che producono risposte visive sullo schermo. Evitare codici di errore
tecnici, toni accusatori ("Input invalido"), letture vocali di tabelle finanziarie o azioni automatiche
eseguite dall'AI senza anteprima reversibile.
Esempio aziendale (Jarvis). Una notifica fiscale recita: "Scadenza F24 non confermata —
Manca la ricevuta di pagamento caricata entro oggi — [Carica ricevuta]". Quando un tutor detta
all'assistente "Sposta la lezione di Marco a giovedì alle 16", il cassetto destro mostra una
scheda "Proposta di modifica: Marco Rossi -> Giovedì 16:00, Postazione B3 libera" con i
pulsanti Conferma e Modifica a mano.

4.6 Euristiche, bias cognitivi, filtri e cornice (framing) su scadenze e
dati finanziari
Immagine mentale per il designer. Leggere "Sul conto ci sono 24.000 euro" in verde brillante
mentre "Imposte e affitti tra 5 giorni: 19.500 euro" è nascosto in un altro modulo induce il titolare
a sentirsi ricco e a spendere denaro che in realtà è già impegnato.
Evidenza (Forte su framing e avversione alle perdite in ambito finanziario; Moderata/Forte
sull'amplificazione tramite visualizzazioni di dati). L'effetto framing e l'avversione alle perdite
(Prospect Theory di Kahneman & Tversky) sono tra i bias più persistenti nelle scelte
economiche, come confermano recenti revisioni sistematiche della letteratura (SLR, Systematic
Literature Review: Mahfooz et al. 2025,

https://www.researchgate.net/publication/399285295_Impact_of_Framing_Effect_and_Financial
_Behavior_A_Reviewof_Cognitive_Bias_in_Investment_Decisions; ICSEMA 2026 SLR,
https://pdfs.semanticscholar.org/b987/1709e6a29903a23c2b16be39403d909c8f60.pdf), la
tassonomia di Levin, Schneider & Gaeth (1998, cornice di attributo, guadagno/perdita e
temporale, esposta in https://neuroprofiler.com/en/framing-effect-and-financial-decisions/) e gli
strumenti educativi di Banca d'Italia
(https://economiapertutti.bancaditalia.it/aree-tematiche/trappole-comportamentali/effetti-inquadr
amento/index.html?com.dotmarketing.htmlpage.language=3). Un esperimento peer-reviewed
sull'allocazione di fondi
(https://research.usc.edu.au/view/pdfCoverPage?instCode=61USC_INST&filePid=1312736409
0002621&download=true) ha mostrato che cambiare la cornice da negativa a positiva ha
spostato significativamente il finanziamento medio concesso da 39.354 $ a 53.484 $ (p < 0,05).
Sul versante specifico delle dashboard, un'analisi pubblicata su Managerial Auditing Journal
(https://www.emerald.com/maj/article/36/1/1/280138/Data-visualization-and-cognitive-biases-inaudits) evidenzia come la visualizzazione dei dati possa innescare o aggravare framing,
distorsione da disponibilità (availability bias), eccesso di fiducia (overconfidence), ancoraggio
(anchoring) e distorsione di conferma (confirmation bias). Inoltre, la ricerca citata in segnala che
stati emotivi incidentali (es. paura o allarmismo) interagiscono con la cornice amplificando scelte
reattive.
Cosa fare e cosa evitare. Mostrare sempre una doppia cornice simultanea nella stessa unità
di misura e sullo stesso orizzonte temporale (saldo disponibile insieme a uscite certe a 30 giorni
e margine netto reale); rendere ogni filtro applicato (sede, periodo, categoria fiscale) visibile
come chip permanente sopra il grafico con reset in un clic per contrastare availability e
confirmation bias. Evitare di esporre metriche lorde di incasso separate dai costi fissi, di
mescolare unità (es. costi giornalieri contro ricavi annuali) o di usare colori allarmistici per
scostamenti fisiologici.
Esempio aziendale (Jarvis). Il widget Situazione di cassa del titolare affianca in un solo blocco
due barre alla stessa scala — Saldo attuale: 24.000 € e Scadenze certe entro 30 gg (F24, affitti,
compensi): 19.500 € — calcolando in evidenza Disponibilità libera reale: 4.500 €, con etichetta
visibile Filtro attivo: Tutte le sedi · Mese corrente.

4.7 Usabilità della navigazione su desktop: Hick, Fitts,
disorientamento, mouse/tastiera, apprendimento e accessibilità
Immagine mentale per il designer. Sul monitor di un computer il cursore arriva
istantaneamente a una barra appoggiata al bordo dello schermo, mentre fatica a seguire rami
inclinati o sottomenu a cascata stretti e lunghi; allo stesso tempo, chi lavora tutto il giorno in
segreteria velocizza il lavoro appena scopre le scorciatoie da tastiera visibili.
Evidenza (Forte su Fitts, Hick, Steering Law e requisiti WCAG 2.2/EAA; Moderata sulle
differenze di curva d'apprendimento tra layout). Nei menu radiali (pie menus) contestuali a
un solo livello, studi citati nelle dispense MIT (https://designftw.mit.edu/lectures/efficiency/ e
https://ocw.mit.edu/courses/6-831-user-interface-design-and-implementation-spring-2011/821f3
aa658f9ea1ebcd06dafe7a5251d_MIT6_831S11_lec04.pdf, che fanno riferimento al lavoro di
Callahan et al. 1988,
https://www.semanticscholar.org/paper/2ec681a871ab3e2364c9ac2c7c22a91e8f95974e)
riportano selezioni più rapide del 15–20% rispetto a menu lineari. Tuttavia, come documentano
Samp et al.

(https://www.researchgate.net/publication/220944987_Supporting_menu_design_with_radial_la
youts) e Ahlström et al. (CHI 2010,
https://ias.aau.at/david/papers/2010/quick_to_be_square_2010_preprint.pdf), la letteratura non
dimostra vantaggi dei layout radiali per gerarchie multilivello e, al crescere del numero di
opzioni, sia il tempo di ricerca visiva (R² = 0,999) sia il tempo di puntamento radiale (R² = 0,997)
aumentano linearmente. Inoltre, la Steering Law penalizza i percorsi guidati in tunnel stretti
come i sottomenu a cascata lunghi, mentre i bordi dello schermo offrono una dimensione
bersaglio infinita lungo la direzione di arresto del cursore per la Legge di Fitts. Sul fronte del
disorientamento, transizioni zoomabili frequenti e movimenti continui di camera possono
provocare disagio fisico e chinetosi (motion sickness, documentata per interfacce zoomabili
come Prezi in https://hal.science/tel-01881889/file/TheseAChalbiNeffati.pdf).
Sul piano normativo e tecnico dell'accessibilità (WCAG 2.2 del dicembre 2024 ed EAA in vigore
da giugno 2025: https://kaleidr.com/blog/accessible-interactive-maps-wcag-ai,
https://www.accessible-data-interfaces.com/virtualization-charts-dynamic-data-displays/canvassvg-chart-keyboard-interaction/, https://5of10.com/articles/accessibility-data-visualization/,
https://www.a11y-collective.com/blog/accessible-charts/, https://flourish.studio/accessibility/),
elementi grafici SVG (Scalable Vector Graphics) o Canvas privi di semantica sono inaccessibili
a screen reader e tastiera; WCAG 2.2 impone inoltre alternative a singolo clic per ogni azione
drag-and-drop, navigazione a frecce (roving tabindex) con uscita tramite Escape, contrasto
minimo 4,5:1 per i testi, tooltip attivabili anche da focus tastiera e supporto alle preferenze di
movimento ridotto.
Cosa fare e cosa evitare. Ancorare la barra laterale al bordo sinistro dello schermo, dotare la
ricerca di un tasto rapido visibile ([Ctrl+K]) per guidare i principianti verso l'uso esperto da
tastiera, garantire l'alternativa cliccabile a ogni trascinamento su calendario/postazioni e
sincronizzare ogni eventuale grafo con una lista HTML accessibile. Evitare menu a cascata in
hover a più livelli, zoom liberi sullo sfondo e tooltip visibili solo al passaggio del mouse.
Esempio aziendale (Jarvis). La segreteria può spostare una prenotazione d'aula trascinando
la card sul calendario oppure aprendo il menu azioni con un clic/tasto Invio e scegliendo la
nuova fascia oraria; premendo Ctrl+K e digitando il cognome di uno studente o il titolo di un
corso accede istantaneamente a contatti, pagamenti e video correlati.

5. Galleria ragionata dei prodotti esistenti
La rassegna seguente analizza nove applicazioni e prototipi (attivi e dismessi) rilevanti per le
opzioni d'interfaccia di Jarvis. Dove nei materiali recuperati manca un collegamento pubblico
diretto a video o schermate ufficiali, l'assenza è segnalata esplicitamente.
Prodotto
Stato
Paradigma principale Lezione sintetica per
Jarvis
TheBrain
Attivo
Grafo associativo
Utile solo per esplorare
Focus+Context
relazioni locali; lento
per inserimento
operativo
Ayoa
Attivo
Mappa mentale +
Valido il cambio rapido
Kanban + Document tra vista visiva e lista;
View
pesante su progetti
grandi
Obsidian (Graph &
Attivo
Grafo globale/locale + Dimostra che il grafo

Prodotto

Stato

Canvas)

Inxight StarTree
(PARC)

Dismesso / Acquisito
(2007)

SpaceTree

Prototipo di ricerca
(2002)

Prezi

Attivo

Microsoft Bob

Dismesso (1995)

Notion e Linear

Attivi

Odoo (v. 19–20)

Attivo

Paradigma principale

Lezione sintetica per
Jarvis
Canvas 2D
globale diventa un
hairball; funziona il
grafo locale
Albero iperbolico
Compromette la
radiale
memoria spaziale
perché i nodi cambiano
lato tra visite
Albero
Zoom legato ai nodi e
nodo-collegamento
animazione scomposta
ottimizzato
riducono il
disorientamento
Interfaccia Zoomabile Evidenzia il rischio di
(ZUI)
chinetosi e scomodità
di aggiornamento
rapido
Metafora spaziale
Monito contro metafore
letterale (casa virtuale) decorative che
rallentano i compiti reali
Sidebar +
Modello per ricerca
Widget/Pagine +
rapida e defaults;
Cmd+K
monito contro home
"fai-da-te"
ERP modulare +
Ispirazione per
Dashboard + Chatter + anteprima esplicita
AI
delle azioni AI e chatter
filtrabile

TheBrain
Sito e media. Scheda ufficiale su App Store
(https://apps.apple.com/us/app/thebrain-smart-notes-links/id835873357), video ufficiale
TheBrain QuickStart Guide (https://www.youtube.com/watch?v=0J_QmbxJ3_w), schermata
esplicativa su Interaction Design Foundation (https://ixdf.org/literature/topics/concept-maps) e
galleria screenshot Android (https://thebrain.en.aptoide.com/app); le recensioni citano il dominio
storico thebrain.com. Principio applicato. Grafo associativo dinamico Focus+Context: ogni
nodo mostra solo i collegamenti diretti (genitori, figli e salti laterali) e, al clic su un elemento, la
rete si ricentra attorno ad esso mantenendo leggibile l'intorno immediato. Da cosa prendere
ispirazione. Mostrare solo il vicinato relazionale del record selezionato invece dell'intero
archivio evita l'affollamento visivo e integra la ricerca testuale nei contenuti collegati. Errori da
evitare e critiche degli utenti. Recensioni e schede comparative segnalano una curva di
apprendimento ripida per i non esperti, una minore scorrevolezza per l'inserimento rapido
lineare rispetto a liste o tabelle, rallentamenti su basi di dati molto grandi e limitazioni di
esportazione.

Ayoa

Sito e media. Sito ufficiale (https://www.ayoa.com/), video dimostrativo ufficiale su YouTube
(https://www.youtube.com/watch?v=k7ZOBuHw7Ts), video Document View
(https://www.biggerplate.com/videos/view.aspx?id=862) e media nelle recensioni G2
(https://www.g2.com/products/ayoa/reviews?page=3). Principio applicato. Unione tra mappa
mentale (con auto-impaginazione e funzione Auto Focus), gestione attività Kanban, vista
documento lineare e pianificatore temporale Now / Soon / Later. Da cosa prendere
ispirazione. Consentire di trasformare istantaneamente la stessa base dati tra vista relazionale,
schede operative ed elenco testuale, e raggruppare le priorità in fasce temporali immediate
(Ora, Presto, Dopo). Errori da evitare e critiche degli utenti. Gli utenti su piattaforme di
recensioni (Software Advice, TechRadar, comparazioni SaaS) segnalano attriti iniziali di
apprendimento, cali prestazionali su progetti corposi, allegati meno fluidi rispetto al
collegamento diretto e mappe circolari scomode su schermi piccoli.

Obsidian (Graph View e Canvas)
Sito e media. Discussioni e plugin ufficiali
(https://forum.obsidian.md/t/whats-the-point-of-the-graph-view-how-are-you-using-it/71316,
https://community.obsidian.md/plugins/roam-graph,
https://community.obsidian.md/plugins/youtube-panel), demo Canvas + video YouTube
(https://www.reddit.com/r/ObsidianMD/comments/zi1kyg/obsidian_canvas_now_works_with_you
tube_videos/) e analisi video su YouTube (https://www.youtube.com/watch?v=PK5_aetM4rA;
https://www.youtube.com/watch?v=mdJwOaVhoWI). Principio applicato. Doppio grafo —
Global Graph e Local Graph filtrato per profondità — accanto a una tela Canvas bidimensionale
capace di incorporare documenti e video. Da cosa prendere ispirazione. Il Local Graph
ancorato all'elemento aperto (con filtro di profondità) e l'integrazione di player video annotabili
nel pannello laterale. Errori da evitare e critiche degli utenti. Numerosi utenti esperti
dichiarano nei forum e nei video critici che la Global Graph View diventa presto un "gomitolo"
caotico (hairball) privo di azioni eseguibili, le cui posizioni instabili non aiutano la memoria; gli
utenti con stile di pensiero lineare la disattivano quasi subito.

Inxight StarTree / Xerox PARC Hyperbolic Browser
Sito e media. Progetto storico nato a Xerox PARC (spin-off Inxight nel 1996, acquisita da
BusinessObjects nel 2007). Figure e analisi sono disponibili negli articoli accademici di Kobsa
(https://www.ics.uci.edu/~kobsa/papers/2004-InfoVis-kobsa.pdf) e Plaisant et al.
(https://3dvar.com/Plaisant2002SpaceTree.pdf), oltre alla rassegna storica di Allen
(https://www.infotoday.com/online/may02/allen.htm). Nei materiali disponibili non è presente un
collegamento video diretto funzionante. Principio applicato. Albero iperbolico radiale
Focus+Context in cui i nodi periferici si rimpiccioliscono esponenzialmente verso il bordo
circolare. Da cosa prendere ispirazione. Persino le applicazioni web basate su StarTree
(WebBrain) dovettero aggiungere un riquadro tradizionale di ricerca per parole chiave
riconoscendo i limiti dell'esplorazione puramente radiale. Errori da evitare e critiche degli
utenti. Nei test controllati ottenne prestazioni globali solo medie con bassa correttezza in
specifici compiti di ricerca, e danneggiò la memoria spaziale perché gli stessi nodi cambiavano
lato dello schermo tra una consultazione e l'altra.

SpaceTree

Sito e media. Prototipo accademico dell'Università del Maryland documentato con figure e test
controllato nell'articolo completo (https://3dvar.com/Plaisant2002SpaceTree.pdf). Nessun link
video autonomo è presente nelle fonti consultate. Principio applicato. Albero
nodo-collegamento interattivo con anteprime dinamiche della dimensione dei rami chiusi,
ricerca integrata e transizione animata scomposta (trim, translate, grow). Da cosa prendere
ispirazione. Lo zoom sensibile ai dati (clic solo sui nodi, mai sullo sfondo vuoto) e
l'evidenziazione continua del percorso degli antenati prevengono parte del disorientamento
tipico dei canvas liberi. Errori da evitare e critiche degli utenti. Aprire un solo livello per volta
quando sullo schermo c'era spazio irritava gli utenti; nonostante le ottimizzazioni grafiche, non
ha prodotto vantaggi netti di velocità rispetto a Windows Explorer.

Prezi
Sito e media. Pagine ufficiali e analisi critica dello strumento ZUI (Zoomable User Interface,
interfaccia utente zoomabile):
https://prezi.com/page/mMzN7hbnkM6772K6CxJ18J/prezi-a-critical-analysis e
https://prezi.com/page/b1wVyo4zCYPvp[span_232](start_span)[span_232](end_span)sBm5urN
zC/prezi-beyond-the-linear-slide. Principio applicato. Grande tela spaziale navigata tramite
zoom e spostamenti panoramici dal quadro generale al dettaglio. Da cosa prendere
ispirazione. La moderazione nel movimento e l'uso dello zoom solo quando occorre collegare
visivamente una panoramica a un dettaglio. Errori da evitare e critiche degli utenti. Tesi di
ricerca e recensioni utenti segnalano chinetosi (motion sickness), vertigini dovute a zoom e
rotazioni eccessive, tempi più lunghi di manutenzione e inefficacia per consultare tabelle o testi
densi.

Microsoft Bob
Sito e media. Progetto storico dismesso (1995), analizzato da NN/g / UX Tigers
(https://www.uxtigers.com/post/metaphor) e nelle dispense HCI di Cambridge
(https://www.cl.cam.ac.uk/teaching/1718/HCI/HCI-notes-michaelmas2017.pdf); una discussione
su Hacker News (https://news.ycombinator.com/item?id=42676928) collega un video del coevo
Packard Bell Navigator (https://youtu.be/pwTIbYV_q6I, minuti 12–13), mentre non è disponibile
nelle fonti un collegamento video diretto all'interfaccia originale di Microsoft Bob. Principio
applicato. Metafora spaziale letterale di stanze domestiche arredate e assistenti animati al
posto della scrivania a finestre. Da cosa prendere ispirazione. La distinzione concettuale tra
metafore utili (che semplificano il modello mentale) e metafore decorative/ideologiche (che
importano gli attriti fisici nel software). Errori da evitare e critiche degli utenti. Dover
"attraversare stanze" per avviare funzioni comuni appesantiva ogni compito quotidiano, mentre
l'estetica fiabesca risultava inadatta e frustrante per utenti adulti.

Notion e Linear
Sito e media. Analisi di pattern UI e Command Palette
(https://www.featurebase.app/blog/[span_362](start_span)[span_362](end_span)[span_365](sta
rt_span)[span_365](end_span)user-interface-examples;
https://shadcnstudio.com/blog/shadcn-kbd-ui-component/;
https://userpilot.com/blog/ux-design-examples/), oltre a una critica operativa pubblicata su un
blog concorrente (https://worknano.com/public/articles/worknano-vs-notion). Le caratteristiche

UI sono tratte da analisi di terze parti in assenza di link diretti a schermate ufficiali nei materiali
recuperati. Principio applicato. Barra laterale stabile unita a menu comandi universale da
tastiera (Cmd+K / Ctrl+K) con ricerca fuzzy e valori predefiniti forti (Linear) o divulgazione
progressiva via menu / (Notion). Da cosa prendere ispirazione. Rendere il campo di ricerca
visibile anche come avviatore Ctrl+K con etichetta tasto esplicita e fornire viste preimpostate
pronte all'uso fin dal primo accesso. Errori da evitare e critiche degli utenti. Secondo la critica
operativa del fornitore concorrente Worknano, l'estrema libertà di Notion genera proliferazione
disordinata (workspace sprawl), spinge il team a perdere tempo nella costruzione artigianale di
widget e rallenta i database relazionali su grandi volumi: in Jarvis la Home a widget deve
dunque essere strutturata per ruolo, non un foglio bianco da configurare da zero.

Odoo (versioni 19–20)
Sito e media. Documentazione ufficiale
(https://www.odoo.com/documentation/20.0/it/developer/tutorials/server_framework_101/02_ne
wapp.html), guida con screenshot su Odoo 20 vs 19
(https://growisetech.com/resources/odoo-20-vs-odoo-19-top-10-improvements/), video
panoramico su Odoo 19 (https://www.youtube.com/watch?v=OZLP-SCHW7A) e analisi di
implementatori indipendenti (https://www.softomatesolutions.com/blog/odoo-20-new-features/;
https://iventureteam.com/blog/odoo-online-version-differences-why-two-companies-on-odoo-20run-different-systems/). Principio applicato. Gestionale ERP (Enterprise Resource Planning)
modulare con dashboard operative in tempo reale, chatter contestuale filtrabile tra
conversazioni e log di sistema, link diretti a viste filtrate condivisibili e agenti AI che spiegano in
linguaggio naturale cosa stanno per eseguire. Da cosa prendere ispirazione. Separare i
messaggi umani dalle modifiche automatiche nel registro attività di ogni pratica, condividere
URL che conservano i filtri attivi e mostrare una spiegazione esplicita dell'assistente AI prima
dell'esecuzione. Errori da evitare e critiche degli utenti. Cambiare nomi a stati finanziari
consolidati (es. da Paid a Reconciled) disorienta il personale non tecnico e invalida le guide
interne; inoltre, analisi sull'adozione ERP segnalano che gli utenti continuano a ricorrere a Excel
se le schermate non supportano confronti immediati.

6. Confronto tra mappa mentale, widget con ricerca e
ibrido
Criterio di valutazione

Carico cognitivo e
memoria di lavoro

Memoria spaziale e
velocità (Fitts / Hick)

Mappa mentale pura
(no sidebar)

Widget interattivi con
ricerca

Soluzione ibrida
ancorata
(Raccomandata)
Alto: rami multipli, testo Basso-Medio: card in Ottimale: navigazione
scalato o ruotato e
regione comune, ma
fissa sempre presente
cambi di contesto
senza barra laterale si + 3–4 widget prioritari
consumano il budget di perde il contesto
per ruolo in primo piano
4 chunk
passando alle
sottoviste
Scarsa: i nodi si
Buona nella Home, ma Massima: barra sinistra
spostano espandendo al ritorno dalle pagine appoggiata al bordo
rami; traiettorie
interne manca un
dello schermo +

Criterio di valutazione

Mappa mentale pura
(no sidebar)

Widget interattivi con
ricerca

Soluzione ibrida
ancorata
(Raccomandata)
coordinate stabili

diagonali lente
ancoraggio laterale
(Steering Law)
fisso
Riconoscimento vs
Basso su rami chiusi o Medio-Alta sui riquadri Massima:
rievocazione
funzioni sepolte in
visibili; bassa per voci riconoscimento
profondità
secondarie affidate alla immediato in barra
sola ricerca
laterale +
ricerca/comandi Ctrl+K
per esperti
Sicurezza di framing su Rischiosa: facile isolare Buona se i widget
Massima: widget
dati finanziari
un ramo "Liquidità"
accoppiano saldo e
cassa/scadenze a
nascondendo il ramo impegni, rischiosa se doppia cornice bloccato
"Scadenze"
l'utente può rimuovere in apertura
riquadri critici
Adattabilità a ruoli non Bassa: rischio di
Alta: ogni profilo apre Massima: vista Home
tecnici
smarrimento e calo
subito i propri riquadri su misura per ruolo +
motivazionale se
operativi pronti all'uso struttura condivisa tra
imposta
titolare, segreteria e
tutor
Accessibilità (WCAG Critica: Canvas/SVG e Buona: card HTML
Ottima: struttura
2.2 / tastiera / screen drag-and-zoom
semantiche navigabili primaria HTML
reader)
ostacolano tastiera e con Tab e tasti freccia accessibile; eventuale
lettori di schermo
grafo locale
sincronizzato a lista

Raccomandazione motivata
Si raccomanda di scartare la mappa mentale pura priva di barra laterale e di progettare
Jarvis intorno alla soluzione ibrida ancorata, articolata in cinque componenti coordinati:
1.​ Barra laterale sinistra compatta a 2 livelli (5–7 macro-voci visibili per il titolare,
meno per segreteria e tutor): mantiene posizioni fisse appoggiate al bordo sinistro dello
schermo, raggruppate visivamente in 2–3 blocchi semantici per rispettare i 4 chunk e
minimizzare tempi di ricerca e disorientamento. 2. Home a 3–4 widget preconfigurati
per ruolo: al posto di una tela vuota personalizzabile in stile Notion, ogni profilo trova
subito i propri indicatori essenziali (Titolare: Cassa reale vs Scadenze, Urgenze e
notifiche, Margini sedi, Agenda strategica; Segreteria: Postazioni e arrivi di oggi,
Fatture/rimborsi in attesa, Richieste tutor; Tutor: Lezioni di oggi, Rimborsi, Video didattici
recenti).
2.​ Barra di ricerca globale / Command Palette (Ctrl+K / Cmd+K): collega qualsiasi
posizione dell'app a contatti, fatture, postazioni e trascrizioni dell'archivio video tramite
ricerca fuzzy tollerante agli errori di battitura.
3.​ Cassetto destro contestuale per l'assistente AI (chat + dettatura) e dettagli: evita
salti di pagina che spezzano il contesto visivo e impone il "contratto di esecuzione" prima
di confermare modifiche operative.
4.​ Vista relazioni locale opzionale (secondaria): accessibile da un pulsante sulle schede
complesse (cliente, corso, mappa tematica dell'archivio video) con profondità limitata a

1–2 gradi e lista tabellare sincronizzata accanto.

7. Linee guida per il mockup in ordine di priorità
Priorità
P0 — Critica

P0 — Critica

P0 — Critica

P0 — Critica

P1 — Alta

Linea guida operativa per il
Evidenza collegata e solidità
mockup
Sostituire la mappa radiale Larson & Czerwinski 1998
con barra laterale fissa (5–7 (chi98_webdesign.pdf); Kobsa
voci max) + Home a 3–4
2004 (2004-InfoVis-kobsa.pdf);
widget predefiniti per ruolo. I CHI 2010 PittaTree
permessi ridotti nascondono le (chi2010-pittatree.pdf); Plaisant
voci non autorizzate senza
et al. 2002
cambiare l'ordine spaziale
(Plaisant2002SpaceTree.pdf);
relativo delle restanti.
Ahlström et al. 2010
(quick_to_be_square_2010_pre
print.pdf). (Forte)
Bloccare il widget finanziario Managerial Auditing Journal
su una doppia cornice
(Data-visualization-and-cognitiv
simultanea con unità costanti e-biases-in-audits); USC
e filtri espliciti. Affiancare
framing experiment
Saldo conto + Uscite certe a 30 (research.usc.edu.au); Mahfooz
gg + Margine libero reale nella et al. 2025 (ResearchGate);
stessa scala e mostrare chip
Levin et al. 1998
visibili per sede/periodo attivo. (Neuroprofiler); Nielsen (UX
Tigers). (Forte su framing;
Moderata/Forte su bias visivi)
Imporre un "contratto di
Budiu & Laubheimer 2018
esecuzione" per ogni azione (nngroup.com/articles/intelligent
proposta dall'assistente
-assistant-usability); Gibbons et
chat/voce. Mostrare una
al. 2023
scheda riepilogativa
(nngroup.com/articles/accordio
modificabile (prima -> dopo)
n-editing-apple-picking);
con conferma manuale; vietare Nielsen 2023
risposte vocali per elenchi e
(nngroup.com/articles/ai-paradi
confronti.
gm e UX Tigers); pattern Odoo
20 (softomatesolutions.com).
(Forte/Moderata qualitativa)
Progettare per conformità
Guide WCAG 2.2 / EAA
WCAG 2.2 AA / EAA fin dal (kaleidr.com,
wireframe. Contrasto testo >= accessible-data-interfaces.com,
4,5:1; urgenze tramite icona + 5of10.com,
etichetta + colore; alternativa a11y-collective.com,
non-drag a ogni trascinamento flourish.studio). (Forte —
su calendari/mappe;
standard tecnico-normativo)
navigazione
Tab/Frecce/Escape completa.
Rispettare il budget di 4
Cowan 2001 (The Decision

Priorità

P1 — Alta

P1 — Alta

P2 — Media

P2 — Media

Linea guida operativa per il
Evidenza collegata e solidità
mockup
chunk e i principi della
Lab); NN/g Cognitive Load
Gestalt in ogni schermata.
(nngroup.com); NN/g
Usare contenitori netti (Regione Progressive Disclosure
comune), mantenere visibili
(nngroup.com); NN/g Gestalt
totali e contesto, eliminare
(common-region-gestalt).
placeholder che spariscono e (Forte)
applicare divulgazione
progressiva ai campi rari.
Strutturare ogni notifica ed NN/g Error-Message
errore su "Cosa è successo / Guidelines
Perché / Cosa fare".
(nngroup.com/articles/error-me
Posizionare il messaggio
ssage-guidelines); Ten Usability
accanto all'elemento
Heuristics
interessato, con linguaggio
(nngroup.com/articles/ten-usabi
chiaro non colpevolizzante e
lity-heuristics). (Forte)
azione immediata di
risoluzione.
Inserire una ricerca globale / Pattern Command Menu
Command Palette (Ctrl+K /
(shadcnstudio.com,
Cmd+K) con suggerimento featurebase.app); NN/g
tasto visibile. Unificare la
Heuristic #7 (nngroup.com);
ricerca su fatture, contatti,
WebBrain (infotoday.com).
postazioni e
(Moderata/Forte)
metadati/trascrizioni
dell'archivio video.
Limitare l'architettura a 2
Larson & Czerwinski 1998
livelli principali, usando
(chi98_webdesign.pdf);
etichette verbali di 2–4 parole Norman 1991 (ResearchGate);
ed evitando sottomenu a
NN/g UI Copy
cascata in hover. Indicare sui (nngroup.com/articles/ui-copy);
comandi lo stato risultante e
Steering Law
offrire tooltip esplicativi su
(designftw.mit.edu). (Forte)
funzioni poco frequenti.
Integrare la mappa
Obsidian Local Graph
relazionale solo come vista (forum.obsidian.md);
locale opzionale (1–2 gradi) SpaceTree
sincronizzata a tabella,
(Plaisant2002SpaceTree.pdf);
rispettando
critica Prezi
prefers-reduced-motion.
(TheseAChalbiNeffati.pdf).
Evitare animazioni continue e (Moderata)
zoom liberi sullo sfondo vuoto.

8. Compiti da far provare agli utenti, con metriche
Prima di avviare lo sviluppo, eseguire test di usabilità moderati sul prototipo interattivo con
utenti non tecnici reali appartenenti ai tre ruoli di Jarvis (almeno 5–6 partecipanti distribuiti tra

titolari, personale di segreteria e tutor, ripetendo la prova su campioni separati se si vogliono
confrontare il prototipo Ibrido e un'alternativa a Mappa).

Batteria di compiti realistici
1.​ Titolare — Verifica di spesa e filtro sede (test di framing e carico cognitivo).
"Controlla se oggi puoi autorizzare un acquisto straordinario di 3.000 euro senza andare
in rosso rispetto alle scadenze fiscali dei prossimi 30 giorni, poi isola il dato della sola
sede principale." Verifica che il titolare legga subito il margine netto e noti il chip di filtro
attivo.
2.​ Titolare — Risoluzione notifica critica. "È apparso un avviso su una scadenza o fattura
in sospeso: individua cosa è successo, perché è accaduto e avvia la correzione." Verifica
la leggibilità immediata del modello a tre stadi.
3.​ Segreteria — Spostamento postazione e conflitto senza drag-and-drop (test Fitts,
riconoscimento e WCAG 2.2). "Un tutor chiede di spostare la lezione di domani dalle
15:00 alle 17:00 in un'aula libera con proiettore: trova la postazione adatta e conferma lo
spostamento usando i menu (senza trascinare la card)." Verifica alternative non-drag ed
efficienza operativa.
4.​ Segreteria — Rimborso spese con opzioni secondarie (test di divulgazione
progressiva). "Registra un rimborso chilometrico standard per un tutor e aggiungi poi una
ritenuta o nota fiscale non ordinaria." Verifica che i campi quotidiani siano rapidi e le
opzioni avanzate abbiano chiara information scent.
5.​ Tutor — Ricerca nell'archivio video (test Command Palette e raggruppamento).
"Trova la registrazione della lezione sul metodo di studio per la scuola media caricata il
mese scorso e verifica da chi è stata pubblicata." Osserva l'uso spontaneo della ricerca
Ctrl+K rispetto alla barra laterale e la leggibilità delle card.
6.​ Tutti i ruoli — Richiesta all'assistente AI e modifica prima della conferma. "Chiedi
all'assistente in chat (o a voce) di preparare l'elenco delle riunioni di venerdì o di proporre
uno spostamento di appuntamento, poi correggi un dato nella scheda di riepilogo prima di
confermare." Verifica l'efficacia del contratto di esecuzione.
7.​ Tutti i ruoli — Navigazione esclusiva da tastiera e separazione dei ruoli. Fai
completare un percorso usando soltanto Tab, frecce, Invio ed Escape (inclusa l'eventuale
vista relazioni locale) per escludere trappole di focus, e verifica con un tutor che nessuna
voce economica riservata al titolare compaia nel suo spazio.

Metriche di valutazione e soglie target
Le formule e le scale derivano dagli studi metodologici citati; le soglie numeriche sono obiettivi
operativi interni proposti per promuovere il mockup alla fase di sviluppo (non valori normativi
esterni).
Metrica
Definizione operativa Soglia target interna
Fonte metodologica
proposta
Tasso di
Percentuale di compiti ≥ 90% sui flussi core Protocolli comparativi
completamento (Task conclusi con esito
(0% errori gravi su
su interfacce e flussi AI
Success)
esatto senza aiuto del cassa/scadenze)
(kobsa, nngroup.com)
moderatore
Indice di smarrimento L = \sqrt{(N/S - 1)^2 + L < 0,30 (0 = percorso Formula di smarrimento

