import { AppDatabase } from '../types/resource';

/**
 * ============================================================================
 * CONFIGURARE RAPIDĂ PENTRU PROFESOR – ÎNVĂȚĂMÂNT PRIMAR
 * ============================================================================
 * 1. Schimbați codul PIN de mai jos pentru a proteja accesul în Modul Profesor.
 * 2. Puteți edita direct titlul, descrierea, anunțul și lista de resurse de aici,
 *    sau le puteți modifica vizual din „Acces Profesor” (în footer), apoi folosiți
 *    butonul „Copiază codul JSON pentru actualizare permanentă” și înlocuiți
 *    obiectul INITIAL_DATABASE de mai jos.
 */

export const DEFAULT_TEACHER_PIN = '1234';

export const INITIAL_DATABASE: AppDatabase = {
  siteConfig: {
    platformTitle: 'Resurse Didactice – Adina Stratulat',
    subject: 'Învățământ primar',
    targetAudience: 'Clasa pregătitoare – Clasa a IV-a',
    teacherDescription:
      'Colecție de fișe de lucru, lecții pe înțelesul copiilor, teste interactive și materiale de sprijin grupate pe discipline de bază, pregătite de prof. înv. primar Adina Stratulat.',
    schoolName: 'Școala Gimnazială „George Tutoveanu”',
  },

  announcement: {
    active: true,
    label: 'Anunț pentru elevi și părinți',
    message:
      'Dragi copii, săptămâna aceasta recapitulăm grupurile de litere, tabla înmulțirii și circuitul apei în natură. Rezolvați fișa potrivită clasei voastre și încercați testul interactiv de matematică!',
    dateInfo: 'Actualizat: 14 dec. 2026',
  },

  resources: [
    // =========================================================================
    // LIMBA ȘI LITERATURA ROMÂNĂ
    // =========================================================================
    {
      id: 'res-rom-3-substantiv',
      title: 'Părțile de vorbire: Substantivul (felul și numărul)',
      discipline: 'Limba și literatura română',
      grade: 'Clasa a III-a',
      chapter: 'Elemente de construcție a comunicării',
      type: 'lectie',
      description:
        'Lecție clară cu reguli ușor de reținut despre substantivele comune și proprii, numărul singular și plural, însoțită de exemple și exerciții scurte.',
      publishedAt: '2026-12-12',
      keywords: ['substantiv', 'comun', 'propriu', 'singular', 'plural', 'gramatică'],
      actionLabel: 'Citește lecția',
      content: `## 1. Ce este substantivul?
**Substantivul** este partea de vorbire care denumește **ființe**, **lucruri** sau **fenomene ale naturii**.

> Exemple: copil, pisică, albină (ființe) · caiet, bancă, floare (lucruri) · ploaie, ninsoare, vânt (fenomene ale naturii).

## 2. Felul substantivelor
- **Substantive comune** – denumesc ființe, lucruri sau fenomene de același fel și se scriu cu literă inițială mică: \`elev\`, \`oraș\`, \`râu\`, \`cățel\`.
- **Substantive proprii** – denumesc anumite ființe, locuri sau instituții pentru a le deosebi de altele și se scriu **întotdeauna cu literă inițială mare**: \`Maria\`, \`Bârlad\`, \`România\`, \`Școala Gimnazială „George Tutoveanu”\`.

## 3. Numărul substantivelor
- **Numărul singular** (un singur obiect/ființă): \`o carte\`, \`un creion\`, \`un nor\`.
- **Numărul plural** (mai multe obiecte/ființe): \`niște cărți\`, \`niște creioane\`, \`niște nori\`.

## 4. Mini-exercițiu în caiet
1. Subliniază substantivele din propoziția: *„Andrei citește o poveste frumoasă despre iarnă.”*
2. Scrie forma de plural pentru: \`floare\`, \`copac\`, \`coleg\`, \`fereastră\`.
3. Alcătuiește o propoziție în care să folosești un substantiv propriu și două substantive comune.`,
    },
    {
      id: 'res-rom-1-grupuri-litere',
      title: 'Fișă de lectură și scriere: Grupurile de litere „ce”, „ci”, „ge”, „gi”',
      discipline: 'Limba și literatura română',
      grade: 'Clasa I',
      chapter: 'Alfabetul și grupurile de litere',
      type: 'fisa',
      description:
        'Fișă de exersare gata de tipărit cu silabe, cuvinte de despărțit în silabe, propoziții de completat și scurt text de citit cu voce tare.',
      publishedAt: '2026-12-10',
      keywords: ['grupuri de litere', 'ce', 'ci', 'ge', 'gi', 'citire', 'silabe'],
      actionLabel: 'Deschide fișa',
      content: `## Indicații pentru micii școlari
Citește rar și clar fiecare rând, apoi rezolvă exercițiile pe fișa tipărită sau pe caietul tip I.

## Exercițiul 1 — Citește cu voce tare
- **ce:** \`cerc\`, \`cerb\`, \`cenușă\`, \`dulce\`, \`rece\`
- **ci:** \`cireșe\`, \`arici\`, \`cinci\`, \`vecin\`, \`ciocolată\`
- **ge:** \`ger\`, \`geam\`, \`deget\`, \`minge\`, \`rege\`
- **gi:** \`girafă\`, \`fulgi\`, \`pagină\`, \`ginere\`, \`regină\`

## Exercițiul 2 — Desparte în silabe cuvintele
1. \`ce-ta-te\` · \`ci-reș\` · \`ge-ne\` · \`gi-ra-fă\`
2. Încearcă singur: \`cerneală\`, \`ciupercă\`, \`geamantan\`, \`argintiu\`.

## Exercițiul 3 — Completează cu „ce”, „ci”, „ge” sau „gi”
- Afară este ____r și cad ful____ moi de zăpadă.
- Bunica ne-a pregătit plă____ntă cu mere dul____.
- La grădina zoologică am văzut o ____rafă înaltă.

## Exercițiul 4 — Dictare scurtă (cu ajutorul părinților)
> „Cecilia privește pe geam. Fulgi mari cad peste cireșul din grădină. Micuțul arici doarme liniștit.”`,
    },

    // =========================================================================
    // MATEMATICĂ
    // =========================================================================
    {
      id: 'res-mat-2-inmultire-quiz',
      title: 'Test interactiv: Tabla înmulțirii și probleme scurte',
      discipline: 'Matematică',
      grade: 'Clasa a II-a',
      chapter: 'Înmulțirea numerelor naturale 0–100',
      type: 'test',
      description:
        '5 întrebări prietenoase cu verificare pe loc și explicații pas cu pas pentru consolidarea tablei înmulțirii și a problemelor cu două operații.',
      publishedAt: '2026-12-13',
      keywords: ['tabla înmulțirii', 'probleme', 'test interactiv', 'clasa a II-a', 'calcul'],
      actionLabel: 'Începe testul',
      content: `## Cum rezolvi testul?
Citește cu atenție fiecare întrebare, alege varianta pe care o consideri corectă și apasă butonul **Verifică răspunsurile** pentru a vedea rezultatul și explicațiile.`,
      quizQuestions: [
        {
          id: 'q1',
          question: 'Cât este produsul numerelor 7 și 6 (7 × 6)?',
          options: ['36', '42', '48', '49'],
          correctIndex: 1,
          explanation: '7 × 6 = 42 (putem verifica și ca 7 × 5 + 7 = 35 + 7 = 42).',
        },
        {
          id: 'q2',
          question: 'Pe un raft sunt 4 cutii, iar în fiecare cutie sunt câte 8 creioane colorate. Câte creioane sunt în total?',
          options: ['12 creioane', '24 creioane', '32 creioane', '36 creioane'],
          correctIndex: 2,
          explanation: 'Calculăm prin înmulțire: 4 × 8 = 32 de creioane în total.',
        },
        {
          id: 'q3',
          question: 'Ce număr trebuie pus în locul semnului „?” pentru ca egalitatea 9 × ? = 54 să fie adevărată?',
          options: ['5', '6', '7', '8'],
          correctIndex: 1,
          explanation: '9 × 6 = 54, deci numărul căutat este 6.',
        },
        {
          id: 'q4',
          question: 'Ana a cumpărat 3 caiete a câte 5 lei fiecare și un stilou de 10 lei. Câți lei a plătit în total?',
          options: ['18 lei', '20 lei', '25 lei', '30 lei'],
          correctIndex: 2,
          explanation: '3 caiete costă 3 × 5 = 15 lei. Adăugăm stiloul: 15 + 10 = 25 lei.',
        },
        {
          id: 'q5',
          question: 'Care este dublul numărului 9?',
          options: ['11', '16', '18', '27'],
          correctIndex: 2,
          explanation: 'Dublul unui număr înseamnă de 2 ori acel număr: 2 × 9 = 18.',
        },
      ],
    },
    {
      id: 'res-mat-4-ordinea-operatiilor',
      title: 'Fișă de lucru: Ordinea efectuării operațiilor și parantezele',
      discipline: 'Matematică',
      grade: 'Clasa a IV-a',
      chapter: 'Operații cu numere naturale',
      type: 'fisa',
      description:
        'Exerciții gradate de calcul cu operații de ordinul I și II, paranteze rotunde și pătrate, plus o problemă rezolvabilă printr-un singur exercițiu.',
      publishedAt: '2026-12-09',
      keywords: ['ordinea operațiilor', 'paranteze', 'numere naturale', 'fișă', 'clasa a IV-a'],
      actionLabel: 'Deschide fișa',
      content: `## Regula de aur pentru ordinea operațiilor
> 1. Mai întâi se efectuează operațiile din parantezele rotunde ( ), apoi din parantezele pătrate [ ].
> 2. În interiorul parantezelor (sau când nu există paranteze), se fac mai întâi înmulțirile și împărțirile, apoi adunările și scăderile, în ordinea în care sunt scrise.

## Exercițiul 1 — Calculează respectând ordinea operațiilor
1. \`45 + 6 × 8 − 13 =\`
2. \`120 − 72 : 9 + 14 × 3 =\`
3. \`(34 + 26) : 5 + 4 × (18 − 9) =\`

## Exercițiul 2 — Exerciții cu paranteze rotunde și pătrate
4. \`250 − [40 + 5 × (28 − 16)] =\`
5. \`[18 + (64 : 8 + 12)] × 3 =\`

## Exercițiul 3 — Problemă prin exercițiu
La biblioteca școlii s-au adus **6 cutii** cu câte **24 de cărți** de povești și **4 cutii** cu câte **18 atlase**. Dacă elevii clasei a IV-a împrumută **35 de volume**, câte cărți rămân pe rafturi?
- Scrie rezolvarea cu plan de întrebări, apoi printr-un singur exercițiu.

## Verificarea rezultatelor
- **1.** \`80\` · **2.** \`154\` · **3.** \`48\` · **4.** \`150\` · **5.** \`114\` · **Problemă:** \`181 de cărți\``,
    },

    // =========================================================================
    // ȘTIINȚE ALE NATURII
    // =========================================================================
    {
      id: 'res-stiinte-3-apa-prezentare',
      title: 'Circuitul apei în natură și stările de agregare',
      discipline: 'Științe ale naturii',
      grade: 'Clasa a III-a',
      chapter: 'Corpuri – proprietăți și transformări',
      type: 'prezentare',
      description:
        'Prezentare structurată pe etape despre stările apei (lichidă, solidă, gazoasă), evaporare, condensare, precipitații și un experiment sigur pentru acasă.',
      publishedAt: '2026-12-11',
      keywords: ['apa', 'circuitul apei', 'evaporare', 'condensare', 'stări de agregare'],
      actionLabel: 'Vezi prezentarea',
      content: `## Etapa 1 — Cele trei stări ale apei
În natură, apa se întâlnește în trei forme diferite:
- **Stare lichidă:** apa din râuri, mări, lacuri, ploaie și apa de la robinet.
- **Stare solidă:** gheața, zăpada, chiciura și grindina.
- **Stare gazoasă:** vaporii de apă din aer (invizibili) și aburul.

## Etapa 2 — Cum călătorește apa în natură?
> Soarele încălzește apa (Evaporare) → Vaporii se ridică și se răcesc, formând nori (Condensare) → Picăturile cad pe pământ ca ploaie sau zăpadă (Precipitații) → Apa ajunge din nou în râuri și mări.

## Etapa 3 — Mini-experiment de observat acasă
Cu ajutorul unui adult, pune o farfurioară cu puțină apă pe calorifer sau într-un loc însorit:
1. Observă nivelul apei dimineața și seara.
2. Vei observa că apa dispare treptat — aceasta s-a **evaporat**, transformându-se în vapori de apă!

## De reținut
- Apa nu are gust, nu are miros și nu are culoare (este **incoloră, inodoră și insipidă**).
- Fără apă, plantele, animalele și oamenii nu ar putea trăi — de aceea trebuie să o economisim în fiecare zi.`,
    },
    {
      id: 'res-stiinte-4-enciclopedie-link',
      title: 'Atlas digital interactiv: Planetele Sistemului Solar',
      discipline: 'Științe ale naturii',
      grade: 'Clasa a IV-a',
      chapter: 'Pământul – mediu de viață',
      type: 'link',
      description:
        'Fișă de explorare ghidată și link către resursele NASA Space Place pentru copii, cu curiozități despre Soare, Pământ și cele 8 planete.',
      publishedAt: '2026-12-07',
      keywords: ['Sistemul Solar', 'planete', 'Pământ', 'Soare', 'astronomie', 'link util'],
      externalUrl: 'https://spaceplace.nasa.gov/planets/en/',
      actionLabel: 'Deschide ghidul și linkul',
      content: `## Ordinea celor 8 planete de la Soare
Pentru a reține ușor ordinea planetelor, citește lista de la cea mai apropiată de Soare până la cea mai îndepărtată:

1. **Mercur** – cea mai mică și mai apropiată planetă de Soare.
2. **Venus** – cea mai fierbinte planetă și cea mai strălucitoare pe cer.
3. **Pământ** – planeta noastră, singura cunoscută cu apă lichidă și viață.
4. **Marte** – supranumită „Planeta Roșie”.
5. **Jupiter** – cea mai mare planetă din Sistemul Solar.
6. **Saturn** – celebră pentru inelele sale spectaculoase din gheață și praf.
7. **Uranus** și **Neptun** – planetele giganților de gheață, aflate la marginea Sistemului Solar.

## Temă creativă opțională
Alege planeta ta preferată din linkul interactiv de mai jos și realizează pe o coală A4 o **fișă de prezentare ilustrată** cu 3 curiozități interesante.`,
    },

    // =========================================================================
    // EXPLORAREA MEDIULUI
    // =========================================================================
    {
      id: 'res-mediu-cp-anotimpuri-video',
      title: 'Lecție video: Cele patru anotimpuri și schimbările din natură',
      discipline: 'Explorarea mediului',
      grade: 'Clasa pregătitoare',
      chapter: 'Natura și anotimpurile',
      type: 'video',
      description:
        'Material video educativ pentru cei mai mici elevi, însoțit de întrebări de discuție cu părinții și un joc rapid de recunoaștere a anotimpurilor.',
      publishedAt: '2026-12-06',
      keywords: ['anotimpuri', 'primăvară', 'vară', 'toamnă', 'iarnă', 'video', 'clasa pregătitoare'],
      externalUrl: 'https://www.youtube.com/results?search_query=anotimpurile+pentru+copii+clasa+pregatitoare',
      actionLabel: 'Vizionează și discută',
      content: `## Semnele fiecărui anotimp
După ce urmăriți videoclipul împreună, discutați despre cele 4 anotimpuri și lunile lor:

- **Primăvara:** natura se trezește la viață, înfloresc ghioceii și pomii, se întorc păsările călătoare.
- **Vara:** zilele sunt lungi și călduroase, se coc cireșele și grâul, mergem în vacanța mare.
- **Toamna:** frunzele își schimbă culoarea și cad, se culeg fructele și legumele, începe școala.
- **Iarna:** ninge, zilele sunt mai scurte, purtăm haine groase și ne bucurăm de sărbători.

## Joc de ghicit cu părinții
1. *„Ce anotimp îmbracă pomii în flori albe și roz?”* (**Primăvara**)
2. *„Când pregătim coșul cu mere, struguri și nuci?”* (**Toamna**)
3. *„Desenează pe o foaie anotimpul tău preferat și povestește la școală de ce îți place!”*`,
    },
  ],
};
