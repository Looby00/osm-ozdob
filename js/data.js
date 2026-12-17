// Obsah hry: texty, úlohy, odpovědi a nápovědy. Zdroj: OSM-OZDOB-PRIBEH.md.

export const HRA = {
  nazev: "Osm ozdob pro Rakovník",
  podtitul: "Vánoční venkovní únikovka po centru Rakovníka",
  strom: { lat: 50.10446, lng: 13.72896 },
  penalizace: [3, 5],          // minuty za 1. a 2. nápovědu
  reseniPenalizace: 15,        // minuty za ukázání řešení
  trestChyba: 1,               // minuta za špatnou odpověď
  trestPoloha: 1,              // minuta za otevření úlohy, když GPS neukazuje, že jste na místě
  ucet: "2324520183/0800",
  castka: 50,
  // Adresa webové aplikace Google Apps Script (končí /exec). Prázdná = tabulka výsledků se nezobrazí.
  databaze: "https://script.google.com/macros/s/AKfycbzQbsj_3wgheKfef5JCb3y7bUn17CxunRGt7UOMqeoddlZrMUKkkRkq-Pl1dDgz-tg1lA/exec",
  kontakt: "daniel.jakubsky@gmail.com",   // kontakt správce výsledků a fotek (GDPR)
  uchovani: "31. 3. 2027",                 // do kdy se výsledky a fotky smažou
};

export const INFO = [
  {
    nadpis: "O co jde",
    text: "Ozdoby z vánočního stromu na Husově náměstí v noci ožily a utekly do města. Najděte všech osm, vyřešte jejich hádanky a pověste je zpátky na strom. Až budou všechny na svém místě, strom se rozsvítí.",
  },
  {
    nadpis: "Jak se hraje",
    text: "Mapa vás vede od místa k místu. Na každém stanovišti si přečtete krátký příběh a vyřešíte úlohu. Odpověď vždycky najdete přímo na místě, takže se dívejte kolem sebe. Za správnou odpověď dostanete ozdobu do krabice. Když si nevíte rady, klepněte na šišku. Nápověda přidá k času 3 nebo 5 minut, každá špatná odpověď jednu minutu. Minutu stojí i otevření úlohy, když vás GPS na místě ještě nevidí.",
  },
  {
    nadpis: "Jak dlouho",
    text: "Trasa měří asi 1,9 km a i s úlohami zabere 60 až 70 minut. Začíná u radnice a končí u vánočního stromu kousek vedle.",
  },
  {
    nadpis: "Pro koho",
    text: "Pro rodiny s dětmi, kamarády i kolegy. Hra je vhodná od 7 let. Mladší děti ji nejlépe zvládnou s pomocí dospělého, protože některé úlohy jsou těžší. Celý tým hraje na jednom telefonu. Hra je zdarma a bez registrace.",
  },
];

export const TIPY = [
  "Zapněte si zvuk. Ke každému místu hraje koleda a obrázky skrývají zvuková překvapení. Zkuste klepnout třeba na koně nebo na měsíc.",
  "Hra si postup pamatuje, takže ji můžete kdykoli zavřít a pak pokračovat. Hrajte ale v Chrome nebo Safari. V prohlížeči uvnitř Messengeru nebo Facebooku se postup ztrácí.",
  "Choďte spolu a dávejte pozor na silnici.",
];

export const UVOD = [
  "Je adventní večer a na Husově náměstí stojí vánoční strom. Měl by svítit, ale je tmavý a holý. Ještě včera na něm viselo osm starých skleněných ozdob, které tu visí každý rok, co kdo pamatuje.",
  "Ráno byly větve prázdné a sněhem se od stromu táhly drobné stopy na všechny strany. Kopýtka, ptačí pacičky, zlaté šupinky a jedna stopa, která vypadala, jako by ji někdo zametl křídlem. Na kmeni visel lístek: „Šli jsme se podívat do města. Celý rok vidíme jen náměstí. Vrátíme se, až nás někdo přesvědčí. Vaše ozdoby.“",
  "V Rakovníku se každý rok řeší, jestli je strom moc řídký, nebo odkud ho zase uřízli. Letos se poprvé řeší, kde má ozdoby. Bez nich se strom nerozsvítí, to tu ví každé dítě.",
  "Najděte je a přiveďte domů. Zadarmo to ale nepůjde, každá bude mít hádanku. Začněte hned tady. Pod stromem ve sněhu něco leží.",
];

export const OZDOBY = {
  darecek: { nazev: "dáreček", patro: "pod" },
  kun: { nazev: "kůň", patro: "uprostred" },
  andel: { nazev: "anděl", patro: "nahore" },
  rybka: { nazev: "rybka", patro: "uprostred" },
  ptacek: { nazev: "ptáček", patro: "nahore" },
  kniha: { nazev: "kniha", patro: "dole" },
  hvezda: { nazev: "hvězda", patro: "spicka" },
  zvonecek: { nazev: "zvoneček", patro: "dole" },
};

export const PATRA = {
  spicka: "na špičce",
  nahore: "nahoře",
  uprostred: "uprostřed",
  dole: "dole",
  pod: "pod stromem",
};

export const STANOVISTE = [
  {
    id: 1, nazev: "Radnice", titul: "Dáreček, který neutekl", misto: "radnice s hodinami, Husovo náměstí", kam: "k radnici",
    lat: 50.10441, lng: 13.72873, video: "radnice", hudba: "01-nesem", ozdoba: "darecek",
    pribeh: [
      "Pod stromem ve sněhu leží malá červená krabička se zlatou mašlí. Jediná ozdoba, která neutekla. Ne že by nechtěla. Dárky prostě nechodí, dárky se nosí. Když se k ní skloníte, ozve se zevnitř: „Konečně! Já myslel, že tu zmrznu do Tří králů.“",
      "Dáreček viděl všechno. O půlnoci odbily hodiny na radnici a ozdoby se probudily. Seskákaly z větví a každá se vydala jinam. Dáreček ví kam a rád vás povede. Na visačce ale má hádanku a s sebou si vezme jen toho, kdo ji uhodne. Takový je mezi dárky zvyk.",
    ],
    uloha: {
      typ: "text", popis: "Hádanka na visačce",
      zadani: ["Mám dvě ruce, a přece nic nepodám.", "Mám tvář, a přece se neusměju.", "Bydlím vysoko nad náměstím, nespím ve dne ani v noci", "a celý Rakovník se podle mě řídí. Kdo jsem?"],
      obsahuje: [["hodin", "cifernik"]],
      reseni: "HODINY",
      napovedy: ["Podívejte se na radnici. Hodně vysoko.", "Ruce jsou ručičky a tvář je ciferník."],
    },
    po: ["„Správně. Ty hodiny odbily půlnoc, když to všechno začalo,“ řekne dáreček. „Tak jo, jdu s vámi. Teda vy jdete se mnou. Teda vy mě nesete.“"],
    prani: "Já na větev nepatřím. Dárky se dávají tam, kam se na Štědrý večer všichni podívají nejdřív.",
    dalsi: 274,
  },
  {
    id: 2, nazev: "Koně", titul: "Hříbě ze skla", misto: "sousoší Koně u bývalé knihovny", kam: "ke koním",
    lat: 50.10271, lng: 13.72935, video: "kone", hudba: "02-rolnicky", ozdoba: "kun",
    pribeh: [
      "Před budovou bývalé knihovny stojí dva bronzoví koně. Knihovna se už odstěhovala, ale koním to nikdo neřekl, tak tu stojí dál a čekají, až jim někdo přečte pohádku.",
      "Mezi jejich kopyty se ve sněhu krčí malý skleněný koník. Celou noc se snaží vypadat jako hříbě. „Je nějaký průhledný,“ říká první kůň. „A cinká, když kýchne,“ dodá druhý.",
      "Koník by tu rád zůstal s velkými koňmi. Ti mu ale řeknou: „Do našeho stáda patří jen ten, kdo ví, kolika kopyty stojíme na zemi.“ Koník je moc malý a zpod koní to nespočítá. Pomozte mu.",
    ],
    uloha: {
      typ: "cislo", popis: "Spočítejte",
      zadani: ["Kolik kopyt bronzových koní se dotýká země?", "Obejděte sochu dokola, nějaké kopyto se může schovávat."],
      spravne: 7, reseni: "7",
      napovedy: ["Počítejte jen kopyta, která stojí na zemi nebo na podstavci. Zvednutá se nepočítají.", "Dva koně mají dohromady osm nohou. Kolik z nich je ve vzduchu?"],
    },
    po: ["„Správně,“ řeknou koně. „A teď poslouchej, malej. Ty bys tu do týdne zmrzl. Jdi domů na strom a na jaře nás přijď navštívit.“ Koník smutně kývne a skočí vám do krabice."],
    prani: "Koně se nejlíp cítí uprostřed stáda. Pověste mě doprostřed stromu, mezi ostatní.",
    dalsi: 359,
  },
  {
    id: 3, nazev: "Andělé", titul: "Koleda, kterou malý anděl zapomněl", misto: "světelní andělé před kostelem sv. Bartoloměje", kam: "k andělům",
    lat: 50.10382, lng: 13.73227, video: "andele", hudba: "03-ticha-noc", ozdoba: "andel",
    pribeh: [
      "Před kostelem svatého Bartoloměje stojí dva velcí andělé ze světýlek a troubí do noci. Kostel tu stojí od 14. století. Zvony má vedle v samostatné zvonici, protože jeho věž by je neunesla.",
      "Malý skleněný anděl doletěl až sem a hned se přidal ke sboru. Trumpetu nemá, a tak aspoň zpívá. Velcí andělé spustili Pásli ovce valaši. První sloku malý anděl zvládl. Ve druhé ale přijde verš přímo o andělovi a právě ten mu vypadl z hlavy. Stojí tam s otevřenou pusou a celý zrudl, což je na skleněném andělovi hodně vidět.",
      "Pomozte mu, ať si ostudu neodnese až domů na strom.",
    ],
    uloha: {
      typ: "text", popis: "Doplňte verš koledy Pásli ovce valaši (2. sloka)",
      zadani: ["Anděl se jim ukázal, …"],
      obsahuje: [["betlem"], ["kazal", "vzkazal"]],
      reseni: "do Betléma jim vzkázal",
      napovedy: ["Anděl pastýřům říká, kam mají jít. Kam se v koledách chodí za Ježíškem?", "Verš začíná slovy „do Betléma“."],
    },
    po: ["Malý anděl si verš zazpívá třikrát za sebou, aby ho už nezapomněl. Velcí andělé mu zatroubí na rozloučenou, až se zachvějí okna v okolních domech. „A teď domů,“ řeknou mu. „Na stromě budeš zpívat ty.“"],
    prani: "Andělé patří k nebi, takže vysoko. Jen ne úplně nahoru. Tam patří hvězda a té se do cesty nikdo neplete.",
    dalsi: 204,
  },
  {
    id: 4, nazev: "U Masára", titul: "Pusa pro štěstí", misto: "socha T. G. Masaryka a fontána v Čermákových sadech", kam: "k soše Masaryka",
    lat: 50.10259, lng: 13.73306, video: "u-masara", hudba: "04-jedlicko", ozdoba: "rybka",
    pribeh: [
      "V Čermákových sadech stojí na vysokém podstavci prezident Masaryk. Fontánu pod ním na zimu vypouštějí. Dnes v noci je ale zázrakem plná ledu a bruslí na ní děti. Opodál září obří ozdoby ze světýlek.",
      "Zlatá rybka se Vánoc bojí. Ví, co se v Česku na Štědrý den děje s rybami, a potřebuje hodně štěstí. Slyšela, že kdo pohladí sochu, toho se drží štěstí. Jenže rybka nemá ruce. Vyskákala tedy po závěji na podstavec a dala Masarykovi pusu. Na botu, výš nedosáhla.",
      "Pusu měla mokrou od sněhu a socha je v mrazu ledová. Rybka k botě přimrzla, stejně jako přimrzne jazyk k zábradlí. Teď z ní visí jako malý zlatý rampouch. Masaryk se snaží tvářit důstojně. „Pusu na botu mi ještě nikdo nedal,“ bručí. „A s rybou na noze tu do jara stát nebudu.“",
      "Pak opatrně vystrčí botu přes okraj podstavce, abyste na rybku dosáhli, a dá vám hádanku: „Pomůže jen jedna věc. Má ji u sebe každý z vás a nic nestojí. Je teplá. V zimě ji uvidíte, v létě ne.“",
    ],
    uloha: {
      typ: "volba", popis: "Masarykova hádanka",
      zadani: ["Masaryk radí: „Pomůže jen jedna věc. Má ji u sebe každý z vás a nic nestojí. Je teplá. V zimě ji uvidíte, v létě ne.“"],
      otazka: "Čím rybku od boty odlepíte? Klepněte na odpověď a pak na tlačítko.",
      moznosti: [
        { text: "Horkým čajem z termosky", ikona: "☕", spatne: "„Jen ne horký čaj!“ vyjekne rybka. „Studené sklo od horkého čaje praskne.“ Termosku navíc nemáte všichni." },
        { text: "Dechem", ikona: "🌬️" },
        { text: "Solí, kterou se sypou silnice", ikona: "🧂", spatne: "Rybka zbledne, i když je zlatá. „Sůl? Na rybu? Nasolenou rybu přece každý hned sní!“ A sůl u sebe nikdo z vás nenosí." },
      ],
      tlacitko: "Odlepit rybku",
      spravne: "Dechem", reseni: "Dechem",
      napovedy: ["Projděte Masarykovu hádanku větu po větě. Co má u sebe každý z vás a nic to nestojí?", "V zimě vám od pusy jde pára. V létě ne."],
    },
    po: [
      "Všichni se nadechnete a dýcháte rybce na ocásek. Pára vám od pusy stoupá jako z lokomotivy. Po chvíli něco tiše cvakne a rybka se odlepí.",
      "Masaryk si oddechne a otře botu o podstavec. „Příště prosím pusu pro štěstí raději na dálku,“ řekne. Rybka mu pošle vzdušný polibek a skočí vám do krabice.",
    ],
    prani: "Nahoru mě nedávejte, z výšky se mi točí hlava. Dolů taky ne, tam by si mě každý prohlížel a vzpomněl si na štědrovečerní večeři.",
    dalsi: 176,
  },
  {
    id: 5, nazev: "Pražská brána", titul: "Ptáček, který chtěl do Prahy", misto: "Pražská brána", kam: "k Pražské bráně",
    lat: 50.10364, lng: 13.73437, video: "prazska-brana", hudba: "05-vaclav", ozdoba: "ptacek",
    pribeh: [
      "Pražskou bránu začali stavět v roce 1516 a vedla z ní cesta do Prahy.",
      "Skleněný ptáček chtěl vždycky vidět velký strom na Staroměstském náměstí. Doletěl k bráně, přečetl si, že je Pražská, a usoudil, že je v Praze. Teď sedí nahoře a nechápe, proč je Praha tak malá.",
      "Rakovník a Praha se odjakživa moc nemusí. Už v 15. století prý rakovnické pivo zlobilo pražské měšťany, jak bylo dobré.",
      "Ptáček si bránu nakreslil, aby ji doma na stromě ukázal kamarádům. Kreslil ale po paměti a za letu, a tak se mu do obrázku vloudily tři chyby. Najděte je, ať si domů neveze ostudu.",
    ],
    uloha: {
      typ: "chyby", popis: "Najděte tři chyby v ptáčkově kresbě",
      zadani: ["Porovnejte kresbu se skutečnou bránou a klepněte na místa, kde se liší."],
      obrazek: "media/brana-chyby.jpg", sirka: 864, vyska: 1152,
      chyby: [
        { nazev: "hodiny na zdi", body: [[425, 590]], r: 50, zvuk: "hodiny", citoslovce: "Bim bam!" },
        { nazev: "kohout na věžičce", body: [[540, 319]], r: 45, zvuk: "kohout", citoslovce: "Kykyryký!" },
        { nazev: "okénko na střeše", body: [[407, 508], [465, 508]], r: 38 },
      ],
      ostatni: [
        { body: [[573, 420]], r: 38, text: "„To nejsem já. Já jsem hezčí,“ ozve se ptáček.", vtip: true, zvuk: "vrabec", citoslovce: "Píp píp!" },
        { body: [[805, 762]], r: 45, text: "Kočka tu klidně může sedět i doopravdy.", vtip: true, zvuk: "kocka", citoslovce: "Mňau!" },
        { body: [[579, 590]], r: 30, text: "Tohle chyba není. Hledejte dál." },
      ],
      reseni: "hodiny na zdi, kohout na věžičce a okénko na dolní střeše",
      napovedy: ["Dvě chyby jsou nahoře: jedna na střeše a jedna na věžičce.", "Třetí je na zdi nad průjezdem."],
    },
    po: ["„Tak tohle není Praha?“ diví se ptáček. „No, aspoň je to tu hezčí.“ A poslušně si sedne do krabice."],
    prani: "Ptáci sedají vysoko. Na úplnou špičku mě ale nedávejte, tam fouká a já jsem jen ze skla.",
    dalsi: 160,
  },
  {
    id: 6, nazev: "Čtenář", titul: "Kniha, kterou nikdo neotevřel", misto: "socha Čtenář v křesle před gymnáziem", kam: "ke Čtenáři",
    lat: 50.10416, lng: 13.73261, video: "ctenar", hudba: "06-adeste", ozdoba: "kniha",
    pribeh: [
      "Před gymnáziem sedí v křesle bronzový Čtenář a čte. Stojí tu teprve od roku 2024 a Rakovník se o něj pohádal dřív, než ho postavili. Půlka města psala, že je krásný, druhá půlka, že by radši veřejné záchody. Nakonec všechny usmířil jeden komentář: „Nemáme WC, ale máme sochu.“",
      "Malá skleněná knížka sem přiběhla, protože celý život visí na stromě a nikdo ji nikdy neotevřel. Čtenář je první, kdo si ji přečetl. Kousek odtud tlačí Sisyfos do kopce svou kouli a rád by pomohl, ale má plné ruce.",
      "Knížka se ráda vrátí. Předtím ale chce vědět, před jakou budovou Čtenář sedí. Čtenář jí to napsal do sněhu, jenže vítr písmena rozfoukal. Poskládejte je zpátky.",
    ],
    uloha: {
      typ: "pismena", popis: "Písmena ve sněhu",
      zadani: ["Přetáhněte písmena do okének tak, aby vzniklo slovo. Stačí i klepnout, písmeno pak skočí do prvního volného okénka."],
      pismena: ["N", "K", "O", "V", "I", "H", "A", "N"], spravne: "KNIHOVNA", reseni: "KNIHOVNA",
      napovedy: ["Je to místo, kde bydlí knihy.", "Začíná na K a končí na A. Jedna taková stojí hned za Čtenářem."],
    },
    po: ["„Knihovna!“ rozzáří se knížka. „Tam bydlí spousta knížek a lidé si je každý den otevírají.“ Pak spokojeně skočí do krabice. „Až mě po Vánocích sundáte ze stromu, vezměte mě tam někdy taky.“"],
    prani: "Knížku musí být vidět, jinak ji nikdo neotevře. Pověste mě do výšky očí.",
    dalsi: 270,
  },
  {
    id: 7, nazev: "Vysoká brána", titul: "Hvězda, která se bojí slézt", misto: "Vysoká brána, ulice Vysoká", kam: "k Vysoké bráně",
    lat: 50.10588, lng: 13.73187, video: "vysoka-brana", hudba: "07-chtic", ozdoba: "hvezda",
    pribeh: [
      "Vysokou bránu postavili v letech 1518 až 1525 na nejvyšším místě městských hradeb. I se střechou měří 46 metrů. Pod střechou kdysi bydlel branný. Z výšky hlídal, jestli někde nehoří nebo jestli k městu nejde nepřítel, a hned to hlásil dolů.",
      "Hvězda na bránu vylezla hned v noci. Chtěla být nejvýš v celém Rakovníku a hlídat město jako kdysi branný. Celou noc svítila do tmy, nic nehořelo a žádný nepřítel nepřišel, takže ji to brzy přestalo bavit. Teď by ráda šla dolů, jenže zjistila, že dolů je to mnohem dál než nahoru.",
      "Slíbí, že sleze sama. Bude scházet od okna k oknu a na každém si odpočine. Chce jen vědět, kolik těch oken je, aby věděla, kolikrát si oddechne.",
    ],
    uloha: {
      typ: "cislo", popis: "Spočítejte",
      zadani: ["Kolik oken má věž Vysoké brány na straně, kterou vidíte z ulice Vysoká?", "Počítejte všechna, i ta nejmenší."],
      spravne: 4, reseni: "4",
      napovedy: ["Počítejte jen okna na věži, ne na domech vedle a ne na hradbě.", "Jedno okno je dole a snadno se přehlédne."],
    },
    po: ["Čtyři okna, čtyři zastávky. Hvězda sestupuje okno po okně a na každém si chvíli posedí. Dole vám skočí do dlaní a celá se třese. „Hlídání nechám jiným,“ slíbí. „Na stromě budu svítit. To umím líp.“"],
    prani: "Já jsem nejvýš, nebo nikde. Jiné místo než špička mě nezajímá.",
    dalsi: 321,
  },
  {
    id: 8, nazev: "Mariánský sloup", titul: "Zvoneček na řetězu", misto: "Mariánský sloup na Husově náměstí", kam: "k Mariánskému sloupu",
    lat: 50.10403, lng: 13.73108, video: "morak", hudba: "08-narodil-zvonky", ozdoba: "zvonecek",
    pribeh: [
      "Mariánský sloup postavili Rakovničtí v roce 1749. Často se mu říká morový, ale to je omyl. Nahoře stojí Panna Marie s Ježíškem a pod ní čtyři svatí: Václav, Vít, Prokop a Vojtěch. Hlídají město už skoro tři sta let.",
      "Zvoneček sem přiběhl, protože chtěl slyšet velké zvony. Jenže zvonice je u kostela a tady je jen ticho a sníh. Bylo mu to tak trapné, že se schoval a stydí se vylézt.",
      "Svatí ho prozradit nechtějí, kamarádství je kamarádství. Dají vám jen hádanku. Kdo ji uhodne, ten zvonečka najde.",
    ],
    uloha: {
      typ: "text", popis: "Hádanka od svatých",
      zadani: ["Mám spoustu oček, a nic nevidím.", "Jsem ze železa a v zimě studím.", "Obcházím sloup od sloupku ke sloupku.", "Kde se schoval zvoneček?"],
      obsahuje: [["retez", "retiz"]],
      reseni: "ŘETĚZ",
      napovedy: ["Podívejte se dolů. Co vede kolem sloupu dokola?", "Spojuje kamenné sloupky kolem sloupu."],
    },
    po: ["Zvoneček visí na řetězu mezi dvěma sloupky a tiše cinká do sněhu. Když ho sundáte, rozcinká se tak radostně, že se otočí i holubi na náměstí. Velké zvony nenašel, ale přišel na to, že i malý zvoneček je slyšet, když cinká ve správnou chvíli."],
    prani: "Zvoneček má viset tam, kam dosáhne každá ruka, i ta dětská. Kdo jde kolem, ať si cinkne.",
    dalsi: 168,
  },
];

export const FINALE = {
  hudba: "09-narodil",
  pred: [
    "Strom stojí na náměstí potmě. Před ním je dřevěný betlém a Tři králové netrpělivě přešlapují, protože po tmě se k jesličkám nedostanou.",
    "Ozdoby se vám v krabici vrtí a každá chce viset jinde. Pověsit je jen tak nejde, to by se strom nerozsvítil. Vzpomeňte si, co vám která cestou řekla.",
  ],
  navod: "Přetáhněte ozdobu z krabice na její místo na stromě. Jde to i klepnutím, nejdřív na ozdobu a pak na místo. Když ozdobu pověsíte jinam, než chce, vrátí se do krabice a přidá vám minutu.",
  napovedy: ["Připomene, co která ozdoba říkala.", "Pověsí jednu ozdobu na správné místo."],
  otevrit: "Dáreček pod stromem se zavrtí. „Tak, a teď já,“ řekne. „Rozbalte mě! Pokud tam jsou ponožky, předstírejte radost.“",
  rak: [
    "Uvnitř nejsou ponožky. Je tam malý skleněný rak.",
    "„Rakovník bez raka?“ usměje se dáreček. „To by nešlo. Lidi tu přece podepisovali petici, ať se raci vrátí. Tak jednoho vracíme.“",
    "Rak vyleze na strom, jak to raci dělají, pozpátku. Jakmile se dotkne větve, strom se začne rozsvěcovat odspodu, patro po patře, až se nakonec rozzáří hvězda na špičce.",
  ],
  konec: [
    "Strom svítí a celé náměstí s ním. Ozdoby už zase visí, každá na svém místě, a tváří se, jako by se nic nestalo. Ještě dlouho si budou vyprávět, co v noci viděly. Koně, anděly, kluziště, bránu do Prahy, která do Prahy nevede, Čtenáře, svaté i Vysokou bránu shora.",
    "Teď jste je viděli i vy.",
  ],
  diky: "Děkujeme, že jste s námi prošli Rakovník. Vrátili jste na strom osm ozdob a jednoho raka navíc, což se v tomhle městě počítá dvojnásob. Přejeme vám krásné Vánoce plné klidu a do nového roku hlavně zdraví. Ať vám nic neuteče, ani ozdoby!",
  prispevek: "Hra je zdarma a vznikla ve volném čase. Jestli vás bavila a chcete tvůrce podpořit, naskenujte QR kód v aplikaci své banky. Částka 50 Kč je předvyplněná a v bance ji můžete změnit.",
};

// Místa pro ozdoby na obrázku stromu (souřadnice v obrázku 864 × 1152).
export const MISTA = {
  spicka: [[533, 132]],
  nahore: [[470, 305], [600, 298]],
  uprostred: [[432, 415], [640, 408]],
  dole: [[398, 535], [688, 528]],
  pod: [[400, 1040]],
};
export const RAK_MISTO = [560, 470];


// Skrytá zvuková překvapení v obrázcích. x a y v procentech obrázku, r v procentech jeho šířky.
// Zvuky jsou v audio/efekty, u pole se vybere náhodně.
export const PREKVAPENI = {
  radnice: [
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
    { x: 70.5, y: 40.5, r: 4.5, zvuk: "hodiny", text: "Bim bam" },
    { x: 23, y: 68, r: 4.5, zvuk: "chrastitko", text: "Chrast chrast" },
    { x: 25, y: 46, r: 9, zvuk: "zvonkohra", text: "Cink cink" },
  ],
  kone: [
    { x: 46, y: 63, r: 6.5, zvuk: "kun", text: "Íhahá!" },
    { x: 70, y: 62, r: 8, zvuk: "kun2", text: "Klap klap, íhahá!" },
    { x: 22, y: 60, r: 5, zvuk: "zvonkohra", text: "Blik blik" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
  andele: [
    { x: 30, y: 52, r: 9, zvuk: "trumpeta", text: "Tú tú tú!", navic: [[27, 61, 9], [27, 68, 8], [15, 61, 5]] },
    { x: 71, y: 56, r: 9, zvuk: "trumpeta2", text: "Tá dá!", navic: [[67, 61, 9], [67, 68, 8], [80, 59, 5]] },
    { x: 19, y: 41, r: 6, zvuk: "zvony", text: "Bim bam bom" },
    { x: 47, y: 41, r: 6, zvuk: "melodie", text: "Tralala" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
  "u-masara": [
    { x: 90, y: 47, r: 5, zvuk: "sova", text: "Hú hú hú" },
    { x: 28, y: 61, r: 9, zvuk: "brusle", text: "Šššik!" },
    { x: 79, y: 62, r: 11, zvuk: "sklo", text: "Cink!" },
    { x: 58, y: 11, r: 6, zvuk: "noc", text: "Hú hú" },
    { x: 23.5, y: 51.5, r: 3.5, zvuk: "neustupujte", text: "Neustupujte zlu!", navic: [[23.5, 56, 3.5]] },
  ],
  "prazska-brana": [
    { x: 78.5, y: 18, r: 5, zvuk: "vrabec", text: "Píp píp" },
    { x: 15, y: 27, r: 11, zvuk: "vrana", text: "Krá krá" },
    { x: 87, y: 73, r: 4.5, zvuk: "rolnicky", text: "Cililink" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
  ctenar: [
    { x: 42, y: 53, r: 7, zvuk: "pst", text: "Pssst, čtu!" },
    { x: 64, y: 54, r: 4.5, zvuk: "klakson", text: "Tú tú!" },
    { x: 84, y: 66, r: 13, zvuk: "zvonkohra", text: "Blik blik" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
  "vysoka-brana": [
    { x: 32, y: 12, r: 6, zvuk: "hvezda", text: "Blik!" },
    { x: 38, y: 39, r: 5, zvuk: "roh", text: "Túúú!" },
    { x: 54, y: 46, r: 6, zvuk: "snih", text: "Žuch!" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
  morak: [
    { x: 67, y: 20.5, r: 4.5, zvuk: "uzas", text: "Óóóó!" },
    { x: 29, y: 53, r: 6, zvuk: "zvony", text: "Bim bam" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
    // Sníh na zemi: celé popředí a ulice vlevo, kromě podstavce sloupu.
    { x: 30, y: 80, r: 12, zvuk: "slapani", text: "Ťapy ťap", navic: [[12, 72, 10], [40, 70, 8], [22, 64, 6], [6, 64, 5], [10, 88, 10], [50, 89, 10], [70, 88, 10], [90, 88, 10], [25, 97, 8], [60, 97, 8], [85, 97, 8]] },
  ],
  strom: [
    { x: 8, y: 77, r: 6, zvuk: "krava", text: "Búúú" },
    { x: 37.5, y: 77, r: 5, zvuk: "ovce", text: "Bééé" },
    { x: 45.5, y: 76, r: 5, zvuk: "ovce2", text: "Méé" },
    { x: 44, y: 56, r: 6, zvuk: "kometa", text: "Šššup!" },
    { x: 75, y: 13, r: 6, zvuk: "noc", text: "Hú hú" },
  ],
};

export const SPATNE = [
  "Tohle to není. Zkuste to ještě jednou.",
  "Skoro… ale ne. Rozhlédněte se kolem.",
  "Ozdoba zavrtí hlavou. Zkuste jinou odpověď.",
  "Ještě ne. Zkuste si znovu přečíst zadání.",
];

// Nahrávky z Wikimedia Commons použité v efektech (audio/efekty). Ostatní zvuky jsou vlastní.
const LICENCE = {
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0 DE": "https://creativecommons.org/licenses/by-sa/2.0/de/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};
const ZVUKY = [
  ["kůň", "Wiehern.ogg", "Hü.", "volné dílo"],
  ["klapot kopyt", "WWS Clatterofhorseshoesonthepavement.ogg", "Work With Sounds / Museum of Municipal Engineering", "CC BY 4.0"],
  ["kohout", "Rooster crowing.oga", "Georgethewriter", "CC BY-SA 3.0"],
  ["sova", "Strix aluco male.oga", "Vianney Bajart", "CC BY-SA 4.0"],
  ["kočka", "Maullido de gata hembra joven.ogg", "George Miquilena", "CC0"],
  ["ovce", "Sheep bleating.ogg", "earthcalling", "volné dílo"],
  ["kráva", "Mudchute cow 1.ogg", "Secretlondon", "CC BY-SA 3.0"],
  ["vrána", "Corvus cornix.ogg", "Oona Räisänen (Mysid)", "volné dílo"],
  ["vrabec", "Joseph Sardin - Passer domesticus tschilp call.oga", "Joseph Sardin", "CC0"],
  ["rolničky", "Sleigh bells.wav", "The Midnite Wolf", "CC0"],
  ["zvony", "Salve Regina.ogg", "Andreasdziewior", "CC BY-SA 2.0 DE"],
  ["užaslé óóó, 1. hlas", "LL-Q1860 (eng)-Grendelkhan-ooh.wav", "Grendelkhan", "CC0"],
  ["2. hlas", "LL-Q1860 (eng)-Wodencafe-ooh.wav", "Wodencafe", "CC0"],
  ["3. hlas", "LL-Q1860 (eng)-Flame, not lame-ooh-wee.wav", "Flame, not lame", "CC0"],
  ["kroky ve sněhu", "Walking through snow.mp3", "Lukas Beck", "CC BY 4.0"],
];
const odkaz = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const zvukyZdroje = ZVUKY.map(([co, soubor, autor, lic]) =>
  `${odkaz("https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(soubor.replaceAll(" ", "_")), co)} (${autor}, ${LICENCE[lic] ? odkaz(LICENCE[lic], lic) : lic})`).join(", ");

export const ZDROJE = [
  "Hudba: Chtíc, aby spal a Narodil se Kristus Pán, nahrávky Pavel Fric (Wikimedia Commons, CC BY-SA 4.0), pro hru zkráceny a upraveny.",
  "Zvonková verze Narodil se Kristus Pán podle notového zápisu z české Wikipedie (CC BY-SA 4.0).",
  "Ostatní koledy jsou vlastní úpravy podle volných MIDI souborů Rabanus Flavus z Wikimedia Commons (CC0).",
  `Zvuky ve skrytých překvapeních: ${zvukyZdroje}. Všechny pocházejí z Wikimedia Commons a pro hru jsou zkrácené a upravené. Hodiny, zvonkohra, trubky, sníh a další zvuky jsou vlastní.`,
  "Mapa: © přispěvatelé OpenStreetMap (ODbL), knihovna Leaflet.",
  "Příběh, obrázky a aplikace: tvůrce hry Osm ozdob pro Rakovník.",
];

// Délky smyček v sekundách (po dekódování MP3). Podle nich se hlídá plynulé opakování.
export const HUDBA = {
  "01-nesem": 64.817, "02-rolnicky": 55.3545, "03-ticha-noc": 111.0609, "04-jedlicko": 46.2762,
  "05-vaclav": 76.3903, "06-adeste": 136.0159, "07-chtic": 37.0, "08-narodil-zvonky": 41.7391, "09-narodil": 31.2,
  "10-prejeme": 62.087, "11-snih": 80.6901,
};

// Pěší trasa radnice → stanoviště → strom (OpenStreetMap, z mapa-trasy.html).
export const TRASA = [[50.104415,13.728732],[50.104264,13.729588],[50.104207,13.729565],[50.104156,13.729544],[50.104095,13.729937],[50.104034,13.729916],[50.103948,13.729888],[50.103609,13.729783],[50.103258,13.729664],[50.10295,13.729552],[50.102889,13.729509],[50.102897,13.729458],[50.102908,13.729381],[50.102866,13.729372],[50.10283,13.72936],[50.102795,13.729347],[50.102765,13.729336],[50.102715,13.729318],[50.102765,13.729336],[50.102795,13.729347],[50.10283,13.72936],[50.102866,13.729372],[50.102908,13.729381],[50.102897,13.729458],[50.102889,13.729509],[50.10288,13.729572],[50.102725,13.730616],[50.102938,13.730686],[50.103102,13.730742],[50.103111,13.730753],[50.103113,13.730767],[50.103108,13.730809],[50.103094,13.730923],[50.103095,13.73094],[50.103103,13.730961],[50.103115,13.730974],[50.103125,13.730985],[50.103135,13.731007],[50.103141,13.731046],[50.103121,13.73118],[50.103277,13.73118],[50.103323,13.731183],[50.103493,13.731214],[50.103684,13.731257],[50.103813,13.731291],[50.103852,13.731305],[50.103781,13.731713],[50.103823,13.731733],[50.10379,13.731886],[50.103759,13.731876],[50.10379,13.731886],[50.10382,13.732055],[50.103781,13.732283],[50.103814,13.732299],[50.103781,13.732283],[50.103752,13.732271],[50.10366,13.732721],[50.103659,13.732729],[50.10365,13.732788],[50.103591,13.732878],[50.103513,13.732905],[50.103301,13.733156],[50.103149,13.733321],[50.1031,13.733351],[50.103065,13.733357],[50.103038,13.733323],[50.102995,13.733172],[50.102992,13.733134],[50.102984,13.73314],[50.102913,13.733142],[50.102799,13.733154],[50.102518,13.733185],[50.102519,13.733058],[50.102518,13.733185],[50.102535,13.733472],[50.102583,13.733561],[50.102647,13.733671],[50.102872,13.733845],[50.102979,13.733936],[50.103256,13.734162],[50.103324,13.734217],[50.103479,13.734337],[50.103612,13.734452],[50.103621,13.734428],[50.103641,13.734371],[50.103663,13.734309],[50.103678,13.734265],[50.10369,13.734232],[50.103801,13.733706],[50.103902,13.733008],[50.103942,13.732998],[50.103995,13.733016],[50.104076,13.73305],[50.104078,13.732958],[50.104065,13.73287],[50.104061,13.732842],[50.104166,13.732765],[50.104125,13.732637],[50.104166,13.732765],[50.104231,13.732714],[50.10425,13.732699],[50.104283,13.732675],[50.104321,13.732678],[50.104501,13.732735],[50.104684,13.732774],[50.104729,13.732807],[50.104756,13.732863],[50.104849,13.732715],[50.10487,13.73269],[50.104896,13.732673],[50.104948,13.732652],[50.104978,13.732654],[50.105013,13.732653],[50.105033,13.732639],[50.105047,13.732606],[50.105063,13.73256],[50.105121,13.732386],[50.105126,13.73237],[50.105146,13.732306],[50.10527,13.731896],[50.105275,13.731866],[50.105275,13.731832],[50.105273,13.731733],[50.105554,13.731934],[50.105586,13.731943],[50.105612,13.731927],[50.105628,13.731907],[50.105696,13.731746],[50.105709,13.731773],[50.105724,13.731799],[50.105758,13.731815],[50.105794,13.73179],[50.10582,13.73182],[50.105882,13.731863],[50.10582,13.73182],[50.105794,13.73179],[50.105758,13.731815],[50.105724,13.731799],[50.105709,13.731773],[50.105696,13.731746],[50.105628,13.731907],[50.105612,13.731927],[50.105586,13.731943],[50.105554,13.731934],[50.105273,13.731733],[50.105231,13.731642],[50.105177,13.731555],[50.105082,13.731416],[50.105056,13.731331],[50.105004,13.731256],[50.104705,13.731029],[50.104562,13.730926],[50.104364,13.730787],[50.104329,13.730764],[50.104391,13.730434],[50.10434,13.730411],[50.104276,13.730381],[50.104209,13.73035],[50.104133,13.730314],[50.104017,13.730976],[50.104001,13.731067],[50.104017,13.730976],[50.104133,13.730314],[50.104209,13.73035],[50.104339,13.729619],[50.104457,13.728959]];
