/* Eventbolaget – delad demodata och hjälpfunktioner.
   Ingen backend: allt sparas i webbläsarens localStorage så att landningssida,
   kundsida, uthyrarportal och backoffice delar samma demo. */
(function () {
  const EB = (window.EB = {});
  EB.TODAY = '2026-12-01';
  const KEY = 'eb-demo-v3';

  /* ---------- Kategorier ---------- */
  EB.CATS = [
    { id: 'lokal', name: 'Lokaler', h: 220, count: 312 },
    { id: 'scen', name: 'Scen & truss', h: 255, count: 86 },
    { id: 'ljud', name: 'Ljud & bild', h: 195, count: 143 },
    { id: 'ljus', name: 'Ljus', h: 45, count: 97 },
    { id: 'monter', name: 'Mässmontrar', h: 340, count: 64 },
    { id: 'talt', name: 'Tält & mark', h: 140, count: 71 },
    { id: 'mobler', name: 'Möbler', h: 25, count: 118 },
    { id: 'catering', name: 'Catering', h: 10, count: 204 },
    { id: 'personal', name: 'Personal', h: 170, count: 92 },
    { id: 'transport', name: 'Transport', h: 205, count: 53 },
  ];
  EB.CAT = Object.fromEntries(EB.CATS.map(c => [c.id, c]));
  EB.EVENT_TYPES = ['Konferens', 'Mässa', 'Kickoff', 'Företagsfest', 'Bröllop', 'Festival', 'Lansering'];

  /* ---------- Seed ---------- */
  const PRODUCT_TEMPLATES = {
    lokal: [['Heldagshyra', 1, 'dag'], ['Kvällshyra', 0.7, 'kväll'], ['Teknikpaket bas', 14000, 'st'], ['Städning efter event', 4500, 'st'], ['Möblering och dukning', 35, 'gäst']],
    scen: [['Modulscen 8 × 4 m', 12500, 'dag'], ['Trussportal 10 m', 6500, 'dag'], ['Scentrappa och ramp', 900, 'dag'], ['Montering och rivning', 4500, 'st'], ['Scenarbetare', 550, 'tim']],
    ljud: [['PA-system litet', 4900, 'dag'], ['Projektorpaket 10 000 lumen', 3200, 'dag'], ['LED-skärm 2 m', 6500, 'dag'], ['Tekniker', 600, 'tim'], ['Streamingpaket', 7900, 'dag']],
    ljus: [['Moving head', 1500, 'st/dag'], ['Ljusbord', 4000, 'dag'], ['Stämningsljus, paket', 12400, 'dag'], ['Ljustekniker', 700, 'tim'], ['Rigg och kablage', 4200, 'st']],
    monter: [['Systemmonter', 1900, 'm²'], ['Specialbyggd disk', 18400, 'st'], ['Textilvägg med tryck', 2400, 'löpmeter'], ['Golv och matta', 320, 'm²'], ['Bygg och riv', 650, 'tim']],
    talt: [['Partytält 10 × 20 m', 12000, 'dag'], ['Tältgolv', 85, 'm²'], ['Värmefläkt', 900, 'st/dag'], ['Belysning för tält', 2500, 'dag'], ['Uppsättning', 8500, 'st']],
    mobler: [['Loungegrupp', 650, 'st'], ['Barbord', 180, 'st'], ['Ståbord med överdrag', 220, 'st'], ['Stol, vit', 45, 'st'], ['Leverans och hämtning', 1400, 'st']],
    catering: [['Trerättersmiddag', 595, 'kuvert'], ['Mingelplock', 185, 'kuvert'], ['Mässfrukost', 95, 'kuvert'], ['Kaffe och bulle', 65, 'kuvert'], ['Serveringspersonal', 520, 'tim']],
    personal: [['Eventvärd', 450, 'tim'], ['Garderobspersonal', 450, 'tim'], ['Scenarbetare', 520, 'tim'], ['Säkerhetsvakt', 590, 'tim'], ['Arbetsledare', 650, 'tim']],
    transport: [['Lastbil med bakgavellyft', 1200, 'tim'], ['Lagerhållning', 450, 'pall/vecka'], ['Mässlogistik', 950, 'tim'], ['Chaufför och bärhjälp', 520, 'tim']],
  };
  const LJUDBOLAGET_PRODUCTS = [
    ['PA-system litet, upp till 150 pers.', 4900, 'dag', 6], ['PA-system stort, upp till 600 pers.', 12500, 'dag', 3],
    ['Trådlös mikrofon', 450, 'st/dag', 24], ['Digitalt mixerbord', 2200, 'dag', 5], ['LED-vägg 3 × 2 m', 14500, 'dag', 2],
    ['LED-vägg 5 × 3 m', 26000, 'dag', 1], ['Ljudtekniker', 650, 'tim', 8], ['Projektor 10 000 lumen', 3200, 'dag', 4],
    ['Transport och riggning', 2300, 'st', 99], ['Streamingpaket', 8900, 'dag', 2, false],
  ];

  function seed() {
    const S = (id, slug, name, cat, city, rating, reviews, from, unit, spec, desc, tags, contact, joined) =>
      ({ id, slug, name, cat, city, rating, reviews, from, unit, spec, desc, tags, status: 'aktiv', contact, joined,
         email: 'kontakt@' + slug.replace(/-/g, '') + '.se', phone: '0' + (70 + id % 9) + '-' + (100 + id * 37) % 900 + ' ' + (10 + id * 13) % 90 + ' ' + (10 + id * 7) % 90,
         orgnr: '55' + (6000 + id * 311) + '-' + (1000 + id * 97) % 9000, rate: null });
    const suppliers = [
      S(1, 'hamnmagasinet', 'Hamnmagasinet', 'lokal', 'Göteborg', 4.9, 128, 28000, 'kr/dag', 'upp till 400 pers.', 'Industrilokal vid kajen med takhöjd 9 m, lastport och eget kök.', ['Bankett', 'Konferens', 'Lastport'], 'Maria Holm', '2024-03-02'),
      S(2, 'glasrummet', 'Glasrummet', 'lokal', 'Stockholm', 4.8, 96, 19500, 'kr/dag', '180 pers. bio', 'Ljus takvåning på Södermalm med terrass och utsikt över vattnet.', ['Mingel', 'Lansering'], 'Erik Sjö', '2024-05-14'),
      S(3, 'soderscen-rental', 'Söderscen Rental', 'scen', 'Stockholm', 4.7, 74, 9500, 'kr/dag', 'scen 4–16 m', 'Modulscener, trussportaler och rigg. Montering ingår.', ['Rigg', 'Montering'], 'Ali Rahimi', '2024-02-11'),
      S(4, 'ljudbolaget-vast', 'Ljudbolaget Väst', 'ljud', 'Göteborg', 4.9, 211, 4900, 'kr/dag', 'PA · LED-vägg', 'Ljudsystem, mikrofoner och LED-väggar med tekniker på plats. Vi har levererat till konferenser, galor och mässor i hela Västsverige sedan 2011.', ['LED-vägg', 'Tekniker', 'Konferens'], 'Petra Lindqvist', '2023-11-20'),
      S(5, 'norrljus-produktion', 'Norrljus Produktion', 'ljus', 'Umeå', 4.8, 58, 7200, 'kr/dag', '120 moving heads', 'Ljusdesign och utrustning för konserter, galor och mässor.', ['Ljusdesign', 'Gala'], 'Hanna Öberg', '2024-08-30'),
      S(6, 'monterverkstan', 'Monterverkstan', 'monter', 'Stockholm', 4.7, 89, 1900, 'kr/m²', 'monter 9–200 m²', 'Systemmontrar och specialbyggen, från ritning till rivning.', ['Ritning', 'Bygg och riv'], 'David Kim', '2024-01-09'),
      S(7, 'expo-modul-syd', 'Expo Modul Syd', 'monter', 'Malmö', 4.6, 41, 1450, 'kr/m²', 'återbrukbara moduler', 'Modulära montrar i trä och textil som återanvänds mellan mässor.', ['Hållbart', 'Textilväggar'], 'Sofia Nilsson', '2025-02-17'),
      S(8, 'taltmastarna', 'Tältmästarna', 'talt', 'Örebro', 4.8, 133, 12000, 'kr/dag', 'tält 50–2 000 m²', 'Partytält och hallar med golv, värme och belysning.', ['Golv', 'Värme'], 'Johan Berg', '2023-09-04'),
      S(9, 'loungerent', 'Loungerent', 'mobler', 'Stockholm', 4.6, 67, 180, 'kr/st', '4 000 artiklar', 'Loungemöbler, barbord och ståbord i flera stilar.', ['Lounge', 'Barbord'], 'Ida Wallin', '2024-06-21'),
      S(10, 'smakfabriken-catering', 'Smakfabriken Catering', 'catering', 'Malmö', 4.9, 184, 395, 'kr/kuvert', '20–1 500 kuvert', 'Säsongsmenyer, mingelplock och frukost för mässor.', ['Vegetariskt', 'Mingel'], 'Omar Haddad', '2023-10-12'),
      S(11, 'crew-och-co', 'Crew & Co', 'personal', 'Stockholm', 4.7, 102, 450, 'kr/tim', '600 i personalpoolen', 'Värdar, garderob, scenarbetare och säkerhetspersonal.', ['Värdar', 'Scenarbetare'], 'Emma Strand', '2024-04-03'),
      S(12, 'truckline-eventlogistik', 'Truckline Eventlogistik', 'transport', 'Jönköping', 4.8, 49, 1200, 'kr/tim', 'lastbil med bakgavellyft', 'Transport, lager och mässlogistik över hela Sverige.', ['Lager', 'Mässlogistik'], 'Niklas Ek', '2025-01-28'),
      S(13, 'kvarnen-event', 'Kvarnen Event', 'lokal', 'Uppsala', 4.7, 52, 14000, 'kr/dag', 'upp till 220 pers.', 'Kvarnbyggnad från 1800-talet för bröllop och företagsfester.', ['Bröllop', 'Fest'], 'Karin Ahl', '2024-09-15'),
      S(14, 'bild-och-skarm-nord', 'Bild & Skärm Nord', 'ljud', 'Luleå', 4.6, 33, 4900, 'kr/dag', 'projektorer · skärmar', 'Presentationsteknik och streaming för konferenser.', ['Streaming', 'Konferens'], 'Viktor Lund', '2025-03-06'),
      S(15, 'skanes-festtalt', 'Skånes Festtält', 'talt', 'Malmö', 4.5, 38, 6500, 'kr/dag', 'tält 20–400 m²', 'Tält till trädgårdsfester, marknader och mindre festivaler.', ['Festival', 'Marknad'], 'Lisa Persson', '2025-04-22'),
    ];

    let pid = 1;
    const products = [];
    suppliers.forEach(s => {
      if (s.id === 4) {
        LJUDBOLAGET_PRODUCTS.forEach(([name, price, unit, stock, active]) => products.push({ id: 'p' + pid++, supplierId: 4, name, price, unit, stock, active: active !== false }));
      } else {
        PRODUCT_TEMPLATES[s.cat].forEach(([name, price, unit]) => products.push({
          id: 'p' + pid++, supplierId: s.id, name, unit, stock: 10, active: true,
          price: s.cat === 'lokal' && price < 2 ? Math.round(s.from * price / 100) * 100 : price,
        }));
      }
    });

    const customers = [
      { id: 'c1', company: 'Nordvik Försäkring AB', contact: 'Elin Berg', email: 'elin.berg@nordvik.se', phone: '031-55 20 10', city: 'Göteborg', type: 'Företag', since: '2025-09-02' },
      { id: 'c2', company: 'Malmö Designvecka', contact: 'Jonas Ek', email: 'jonas@malmodesignvecka.se', phone: '040-12 34 50', city: 'Malmö', type: 'Mässarrangör', since: '2025-11-18' },
      { id: 'c3', company: 'Tellus Software AB', contact: 'Amira Haddad', email: 'amira.haddad@tellus.io', phone: '08-410 220 00', city: 'Stockholm', type: 'Företag', since: '2026-03-11' },
      { id: 'c4', company: 'Klara Sandberg', contact: 'Klara Sandberg', email: 'klara.sandberg@mejl.se', phone: '070-224 18 90', city: 'Uppsala', type: 'Privatperson', since: '2026-11-30' },
      { id: 'c5', company: 'Kretsloppsfestivalen', contact: 'Oskar Lund', email: 'oskar@kretsloppsfestivalen.se', phone: '019-60 70 80', city: 'Örebro', type: 'Festival', since: '2026-11-30' },
      { id: 'c6', company: 'Polar Bryggeri AB', contact: 'Mikael Nyström', email: 'mikael@polarbryggeri.se', phone: '0920-44 55 66', city: 'Luleå', type: 'Företag', since: '2026-09-14' },
      { id: 'c7', company: 'Svensk Fastighetsdag', contact: 'Lena Holm', email: 'lena.holm@fastighetsdagen.se', phone: '08-505 600 70', city: 'Stockholm', type: 'Mässarrangör', since: '2026-04-02' },
      { id: 'c8', company: 'Hallbergs Bygg AB', contact: 'Peter Hallberg', email: 'peter@hallbergsbygg.se', phone: '018-15 16 17', city: 'Uppsala', type: 'Företag', since: '2026-08-20' },
    ];

    const L = (name, qty, days, price) => ({ name, qty, days, price });
    const Q = (lines, validUntil, sentAt, note) => ({ lines, validUntil, sentAt, note: note || '' });
    let iid = 1;
    const I = (supplierId, status, quote, extra) => Object.assign({ id: 'i' + iid++, supplierId, status, quote: quote || null, sentAt: '2026-11-20T09:00', checks: [false, false, false, false], payout: null }, extra || {});

    const requests = [
      { id: 'EB-27031', customerId: 'c1', title: 'Kickoff för säljavdelningen', type: 'Kickoff', date: '2027-03-12', guests: 240, city: 'Göteborg', createdAt: '2026-11-18T10:24', coordinator: 'Sara Lind', wants: ['lokal', 'scen', 'ljud', 'ljus', 'catering', 'personal'],
        msg: 'Heldag med föredrag på förmiddagen och middag med underhållning på kvällen. Vi vill ha en stor LED-vägg bakom scenen.',
        items: [
          I(1, 'accepterad', Q([L('Heldagshyra, Stora salen', 1, 1, 98000), L('Teknikpaket bas', 1, 1, 14000)], '2026-12-10', '2026-11-19T14:02')),
          I(3, 'accepterad', Q([L('Modulscen 8 × 4 m', 1, 2, 12500), L('Trussportal 10 m', 1, 2, 6500), L('Montering och rivning', 1, 1, 4500)], '2026-12-10', '2026-11-20T08:40')),
          I(4, 'offert', Q([L('PA-system stort, upp till 600 pers.', 1, 1, 12500), L('Trådlös mikrofon', 4, 1, 450), L('LED-vägg 3 × 2 m', 1, 1, 14500), L('Ljudtekniker', 1, 12, 650), L('Transport och riggning', 1, 1, 2300)], '2026-12-20', '2026-11-21T16:15', 'Vi kan rigga kvällen innan utan extra kostnad.')),
          I(14, 'offert', Q([L('LED-skärm 2 m', 2, 1, 6500), L('PA-system litet', 1, 1, 8200), L('Tekniker', 1, 12, 600), L('Resa Luleå–Göteborg', 1, 1, 2800)], '2026-12-18', '2026-11-22T11:30')),
          I(5, 'accepterad', Q([L('Moving head', 24, 1, 1500), L('Ljusbord', 1, 1, 4000), L('Ljustekniker', 1, 14, 700), L('Rigg och kablage', 1, 1, 4200)], '2026-12-10', '2026-11-20T13:05')),
          I(10, 'vantar', null, { sentAt: '2026-11-28T09:10' }),
          I(11, 'accepterad', Q([L('Eventvärd', 6, 8, 450), L('Garderobspersonal', 2, 8, 450)], '2026-12-10', '2026-11-19T17:45')),
        ],
        log: [{ at: '2026-11-18T10:24', who: 'Elin Berg', text: 'Förfrågan skapad via webbplatsen' }, { at: '2026-11-18T11:02', who: 'Sara Lind', text: 'Skickade förfrågan till 6 uthyrare' }, { at: '2026-11-25T15:30', who: 'Elin Berg', text: 'Accepterade 4 offerter' }, { at: '2026-11-28T09:10', who: 'Sara Lind', text: 'Lade till Smakfabriken Catering' }],
        notes: 'Kunden vill ha samma lokal som i oktober. Budgettak ca 450 000 kr.', invoice: null },

      { id: 'EB-27044', customerId: 'c2', title: 'Malmö Designvecka 2027', type: 'Mässa', date: '2027-04-21', guests: 3000, city: 'Malmö', createdAt: '2026-11-24T08:12', coordinator: 'Johan Ekström', wants: ['monter', 'mobler', 'transport', 'catering'],
        msg: 'Tre mässdagar med 62 utställare. Vi behöver systemmontrar, lounge i entréhallen, mässlogistik och frukost för utställare.',
        items: [
          I(7, 'vantar', null, { sentAt: '2026-11-24T10:00' }),
          I(6, 'offert', Q([L('Systemmonter', 24, 1, 1900), L('Specialbyggd disk', 1, 1, 18400)], '2027-01-15', '2026-11-26T09:20')),
          I(9, 'vantar', null, { sentAt: '2026-11-24T10:00' }),
          I(12, 'vantar', null, { sentAt: '2026-11-24T10:00' }),
          I(10, 'offert', Q([L('Mässfrukost, 3 dagar', 900, 1, 95), L('Mingelplock, invigning', 400, 1, 185)], '2027-01-10', '2026-11-27T14:45')),
        ],
        log: [{ at: '2026-11-24T08:12', who: 'Jonas Ek', text: 'Förfrågan skapad via webbplatsen' }, { at: '2026-11-24T10:00', who: 'Johan Ekström', text: 'Skickade förfrågan till 5 uthyrare' }],
        notes: '', invoice: null },

      { id: 'EB-27052', customerId: 'c3', title: 'Produktlansering Tellus Cloud', type: 'Lansering', date: '2027-02-04', guests: 180, city: 'Stockholm', createdAt: '2026-11-27T13:40', coordinator: 'Sara Lind', wants: ['lokal', 'ljud', 'ljus', 'mobler'],
        msg: 'Kvällslansering med presentation, livestream och mingel. Vi vill ha en LED-vägg och snygg loungemiljö.',
        items: [
          I(2, 'offert', Q([L('Kvällshyra', 1, 1, 19500)], '2026-12-15', '2026-11-28T10:05')),
          I(4, 'vantar', null, { sentAt: '2026-11-29T09:12' }),
          I(5, 'vantar', null, { sentAt: '2026-11-29T09:12' }),
          I(9, 'offert', Q([L('Loungegrupp', 8, 1, 650), L('Barbord', 20, 1, 180), L('Leverans och hämtning', 1, 1, 1400)], '2026-12-15', '2026-11-30T08:30')),
        ],
        log: [{ at: '2026-11-27T13:40', who: 'Amira Haddad', text: 'Förfrågan skapad via webbplatsen' }, { at: '2026-11-29T09:12', who: 'Sara Lind', text: 'Skickade förfrågan till 4 uthyrare' }],
        notes: 'Kunden har bokat julmingel hos oss. Viktig återkommande kund.', invoice: null },

      { id: 'EB-27058', customerId: 'c4', title: 'Bröllop Sandberg', type: 'Bröllop', date: '2027-06-12', guests: 120, city: 'Uppsala', createdAt: '2026-11-30T19:05', coordinator: null, wants: ['lokal', 'catering', 'ljud'],
        msg: 'Vi vill ha middag och dans i en lantlig miljö nära Uppsala. Gärna ljud för tal och dansgolv.',
        items: [], log: [{ at: '2026-11-30T19:05', who: 'Klara Sandberg', text: 'Förfrågan skapad via webbplatsen' }], notes: '', invoice: null },

      { id: 'EB-27061', customerId: 'c5', title: 'Kretsloppsfestivalen 2027', type: 'Festival', date: '2027-07-02', guests: 4000, city: 'Örebro', createdAt: '2026-11-30T21:48', coordinator: null, wants: ['talt', 'scen', 'ljud', 'ljus', 'personal', 'transport'],
        msg: 'Tvådagarsfestival i stadsparken. Två scener, ett stort tält för mat och säkerhetspersonal.',
        items: [I(8, 'utkast', null, { sentAt: null })],
        log: [{ at: '2026-11-30T21:48', who: 'Oskar Lund', text: 'Förfrågan skapad via webbplatsen med 1 vald uthyrare' }], notes: '', invoice: null },

      { id: 'EB-26988', customerId: 'c6', title: 'Julbord Polar Bryggeri', type: 'Företagsfest', date: '2026-12-11', guests: 90, city: 'Luleå', createdAt: '2026-10-02T09:30', coordinator: 'Johan Ekström', wants: ['ljud', 'ljus', 'personal'],
        msg: 'Julbord i bryggeriets egna lokaler med liveband.',
        items: [
          I(14, 'accepterad', Q([L('PA-system litet', 1, 1, 4900), L('Projektorpaket 10 000 lumen', 1, 1, 3200), L('Tekniker', 1, 6, 600), L('Resa', 1, 1, 700)], '2026-10-20', '2026-10-05T10:00')),
          I(5, 'accepterad', Q([L('Stämningsljus, paket', 1, 1, 12400), L('Ljustekniker', 1, 6, 700), L('Rigg och kablage', 1, 1, 2000)], '2026-10-20', '2026-10-06T15:00')),
          I(11, 'accepterad', Q([L('Eventvärd', 4, 6, 400)], '2026-10-20', '2026-10-05T12:00')),
        ],
        log: [{ at: '2026-10-02T09:30', who: 'Mikael Nyström', text: 'Förfrågan skapad via webbplatsen' }, { at: '2026-10-12T10:00', who: 'Mikael Nyström', text: 'Accepterade 3 offerter' }],
        notes: '', invoice: { no: 'F-1043', status: 'skickad', sentAt: '2026-11-20', due: '2026-12-20', paidAt: null } },

      { id: 'EB-26975', customerId: 'c3', title: 'Julmingel Tellus', type: 'Företagsfest', date: '2026-12-17', guests: 140, city: 'Stockholm', createdAt: '2026-09-28T14:10', coordinator: 'Sara Lind', wants: ['lokal', 'mobler', 'ljud'],
        msg: 'Julmingel för personal och kunder.',
        items: [
          I(2, 'accepterad', Q([L('Kvällshyra', 1, 1, 31000)], '2026-10-15', '2026-09-30T10:00')),
          I(9, 'accepterad', Q([L('Loungegrupp', 10, 1, 650), L('Ståbord med överdrag', 15, 1, 220)], '2026-10-15', '2026-09-30T13:00')),
          I(4, 'accepterad', Q([L('PA-system litet, upp till 150 pers.', 1, 1, 4900), L('Trådlös mikrofon', 2, 1, 450), L('Ljudtekniker', 1, 10, 650), L('Transport och riggning', 1, 1, 2300)], '2026-10-15', '2026-10-01T09:00'), { checks: [true, true, false, false] }),
        ],
        log: [{ at: '2026-09-28T14:10', who: 'Amira Haddad', text: 'Förfrågan skapad via webbplatsen' }, { at: '2026-10-08T11:00', who: 'Amira Haddad', text: 'Accepterade 3 offerter' }],
        notes: 'Get-in 14:00 via lastkaj på baksidan.', invoice: null },

      { id: 'EB-26941', customerId: 'c7', title: 'Svensk Fastighetsdag 2026', type: 'Konferens', date: '2026-11-19', guests: 650, city: 'Stockholm', createdAt: '2026-06-10T10:00', coordinator: 'Johan Ekström', wants: ['scen', 'ljud', 'personal', 'transport'],
        msg: 'Heldagskonferens med 650 deltagare och utställning i foajén.',
        items: [
          I(3, 'accepterad', Q([L('Scenpaket konferens', 1, 1, 48000)], '2026-07-01', '2026-06-14T10:00'), { payout: { status: 'utbetald', date: '2026-11-29' } }),
          I(4, 'accepterad', Q([L('Ljud- och bildpaket konferens', 1, 1, 64500)], '2026-07-01', '2026-06-15T10:00'), { payout: { status: 'planerad', date: '2026-12-03' } }),
          I(11, 'accepterad', Q([L('Eventvärd', 8, 7, 400)], '2026-07-01', '2026-06-14T12:00'), { payout: { status: 'utbetald', date: '2026-11-29' } }),
          I(12, 'accepterad', Q([L('Mässlogistik', 1, 1, 8800)], '2026-07-01', '2026-06-16T10:00'), { payout: { status: 'planerad', date: '2026-12-03' } }),
        ],
        log: [{ at: '2026-06-10T10:00', who: 'Lena Holm', text: 'Förfrågan skapad' }, { at: '2026-11-19T22:00', who: 'System', text: 'Eventet genomfört' }, { at: '2026-11-28T08:00', who: 'Nora Ali', text: 'Faktura F-1038 betald' }],
        notes: '', invoice: { no: 'F-1038', status: 'betald', sentAt: '2026-11-20', due: '2026-12-20', paidAt: '2026-11-28' } },

      { id: 'EB-26902', customerId: 'c1', title: 'Höstkonferens Nordvik', type: 'Konferens', date: '2026-10-08', guests: 200, city: 'Göteborg', createdAt: '2026-08-11T09:00', coordinator: 'Sara Lind', wants: ['lokal', 'ljud'],
        msg: '', items: [
          I(1, 'accepterad', Q([L('Heldagshyra, Stora salen', 1, 1, 98000)], '2026-08-30', '2026-08-13T10:00'), { payout: { status: 'utbetald', date: '2026-10-30' } }),
          I(4, 'accepterad', Q([L('Ljud- och bildpaket konferens', 1, 1, 41000)], '2026-08-30', '2026-08-13T15:00'), { payout: { status: 'utbetald', date: '2026-10-30' } }),
        ],
        log: [{ at: '2026-08-11T09:00', who: 'Elin Berg', text: 'Förfrågan skapad' }], notes: '', invoice: { no: 'F-1022', status: 'betald', sentAt: '2026-10-09', due: '2026-11-08', paidAt: '2026-10-24' } },

      { id: 'EB-26915', customerId: 'c8', title: 'Personalfest Hallbergs Bygg', type: 'Företagsfest', date: '2026-11-07', guests: 110, city: 'Uppsala', createdAt: '2026-08-25T16:00', coordinator: 'Johan Ekström', wants: ['lokal', 'catering'],
        msg: '', items: [
          I(13, 'accepterad', Q([L('Heldagshyra', 1, 1, 16000)], '2026-09-15', '2026-08-27T10:00')),
          I(10, 'accepterad', Q([L('Trerättersmiddag', 110, 1, 395)], '2026-09-15', '2026-08-27T13:00')),
        ],
        log: [{ at: '2026-08-25T16:00', who: 'Peter Hallberg', text: 'Förfrågan skapad' }], notes: 'Påminnelse skickad 29/11.', invoice: { no: 'F-1031', status: 'skickad', sentAt: '2026-11-08', due: '2026-11-28', paidAt: null } },
    ];

    const messages = [
      { id: 'm1', reqId: 'EB-27031', supplierId: 4, from: 'eb', who: 'Sara Lind', at: '2026-11-23T10:15', text: 'Hej! Kunden undrar om ni kan ta med en extra trådlös mikrofon till panelen.' },
      { id: 'm2', reqId: 'EB-27031', supplierId: 4, from: 'supplier', who: 'Petra Lindqvist', at: '2026-11-23T11:02', text: 'Absolut, vi lägger till en utan kostnad.' },
      { id: 'm3', reqId: 'EB-27031', supplierId: 4, from: 'eb', who: 'Sara Lind', at: '2026-11-23T11:20', text: 'Toppen, tack! Jag meddelar kunden.' },
      { id: 'm4', reqId: 'EB-27052', supplierId: 4, from: 'eb', who: 'Sara Lind', at: '2026-11-29T09:14', text: 'Hej Petra! Tellus vill ha ljud och LED-vägg till lanseringen 4 februari i Stockholm. Kan ni lämna offert senast fredag?' },
      { id: 'm5', reqId: 'EB-26975', supplierId: 4, from: 'eb', who: 'Sara Lind', at: '2026-11-26T14:30', text: 'Get-in är 14:00 via lastkajen på baksidan. Kontakt på plats är Amira, 08-410 220 00.' },
      { id: 'm6', reqId: 'EB-26975', supplierId: 4, from: 'supplier', who: 'Petra Lindqvist', at: '2026-11-26T15:05', text: 'Noterat. Vi kommer med en bil och två tekniker.' },
      { id: 'm7', reqId: 'EB-27044', supplierId: 7, from: 'eb', who: 'Johan Ekström', at: '2026-11-24T10:05', text: 'Hej! Ritning över hallen kommer på måndag.' },
    ];

    const applications = [
      { id: 'a1', company: 'Scenteknik Norr AB', cat: 'scen', city: 'Luleå', email: 'info@scenteknik-norr.se', at: '2026-11-28T14:20', status: 'ny' },
      { id: 'a2', company: 'Gotlands Eventtält', cat: 'talt', city: 'Visby', email: 'hej@gotlandseventtalt.se', at: '2026-11-26T09:45', status: 'ny' },
      { id: 'a3', company: 'Snabbfest AB', cat: 'mobler', city: 'Borås', email: 'info@snabbfest.se', at: '2026-11-12T16:00', status: 'avböjd' },
    ];

    return {
      v: 3, seq: 27066, suppliers, products, customers, requests, messages, applications,
      blocked: { 4: ['2026-12-05', '2026-12-06', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01'] },
      basket: [1, 4, 10],
      session: { supplierId: 4, customerId: 'c1' },
      settings: { defaultRate: 8, rates: { lokal: 10, catering: 6 }, notify: { newRequest: true, quote: true, overdue: true, weekly: false } },
      team: [
        { name: 'Sara Lind', role: 'Eventkoordinator', email: 'sara@eventbolaget.se' },
        { name: 'Johan Ekström', role: 'Eventkoordinator', email: 'johan@eventbolaget.se' },
        { name: 'Nora Ali', role: 'Ekonomi', email: 'nora@eventbolaget.se' },
      ],
      payoutAccount: { 4: 'Bankgiro 5432-1098' },
      history: [
        ['jan', 410000], ['feb', 520000], ['mar', 880000], ['apr', 1120000], ['maj', 1460000], ['jun', 1710000],
        ['jul', 940000], ['aug', 1050000], ['sep', 1620000], ['okt', 1840000], ['nov', 2060000],
      ],
    };
  }

  /* ---------- Store ---------- */
  let db = null;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || db.v !== 3) db = seed();
  EB.db = db;
  const listeners = [];
  EB.onChange = fn => listeners.push(fn);
  EB.save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(EB.db)); } catch (e) { /* demo fungerar ändå i minnet */ }
    listeners.forEach(fn => fn());
  };
  EB.reset = () => { EB.db = seed(); try { localStorage.setItem(KEY, JSON.stringify(EB.db)); } catch (e) {} location.reload(); };
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    try { EB.db = JSON.parse(e.newValue); listeners.forEach(fn => fn('remote')); } catch (err) {}
  });

  /* ---------- Uppslag ---------- */
  EB.supplier = id => EB.db.suppliers.find(s => s.id === Number(id));
  EB.supplierBySlug = slug => EB.db.suppliers.find(s => s.slug === slug);
  EB.customer = id => EB.db.customers.find(c => c.id === id);
  EB.request = id => EB.db.requests.find(r => r.id === id);
  EB.products = sid => EB.db.products.filter(p => p.supplierId === Number(sid));
  EB.rate = s => (s.rate != null ? s.rate : (EB.db.settings.rates[s.cat] != null ? EB.db.settings.rates[s.cat] : EB.db.settings.defaultRate));
  EB.uid = p => (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  EB.nextReqId = () => 'EB-' + (++EB.db.seq);
  EB.nowIso = () => { const d = new Date(); const t = d.toTimeString().slice(0, 5); return EB.TODAY + 'T' + t; };

  /* ---------- Pengar ---------- */
  EB.quoteTotal = q => (q ? q.lines.reduce((a, l) => a + l.qty * l.days * l.price, 0) : 0);
  EB.accepted = r => r.items.filter(i => i.status === 'accepterad');
  EB.reqValue = r => EB.accepted(r).reduce((a, i) => a + EB.quoteTotal(i.quote), 0);
  EB.reqQuoted = r => r.items.filter(i => i.status === 'offert').reduce((a, i) => a + EB.quoteTotal(i.quote), 0);
  EB.itemCommission = i => Math.round(EB.quoteTotal(i.quote) * EB.rate(EB.supplier(i.supplierId)) / 100);
  EB.reqCommission = r => EB.accepted(r).reduce((a, i) => a + EB.itemCommission(i), 0);

  /* ---------- Status ---------- */
  EB.reqStatus = r => {
    if (r.cancelled) return 'avbruten';
    const it = r.items;
    if (!it.length || it.every(i => i.status === 'utkast')) return 'ny';
    const acc = it.some(i => i.status === 'accepterad');
    if (r.date < EB.TODAY && acc) return 'avslutad';
    if (it.some(i => i.status === 'vantar' || i.status === 'utkast')) return 'skickad';
    if (it.some(i => i.status === 'offert')) return 'offerter';
    if (acc) return 'bokad';
    return 'ny';
  };
  EB.REQ_STATUS = {
    ny: { label: 'Ny', cls: 'st-new' },
    skickad: { label: 'Inväntar offerter', cls: 'st-wait' },
    offerter: { label: 'Hos kund', cls: 'st-info' },
    bokad: { label: 'Bokad', cls: 'st-ok' },
    avslutad: { label: 'Genomförd', cls: 'st-muted' },
    avbruten: { label: 'Avbruten', cls: 'st-muted' },
  };
  EB.ITEM_STATUS = {
    utkast: { label: 'Ej skickad', cls: 'st-muted' },
    vantar: { label: 'Inväntar offert', cls: 'st-wait' },
    offert: { label: 'Offert lämnad', cls: 'st-info' },
    accepterad: { label: 'Accepterad', cls: 'st-ok' },
    avbojd: { label: 'Avböjd av kund', cls: 'st-muted' },
    nekad: { label: 'Tackade nej', cls: 'st-muted' },
  };
  EB.invoiceStatus = r => {
    const inv = r.invoice;
    if (!inv) return null;
    if (inv.status === 'skickad' && inv.due < EB.TODAY) return 'forfallen';
    return inv.status;
  };
  EB.INV_STATUS = {
    utkast: { label: 'Utkast', cls: 'st-muted' }, skickad: { label: 'Skickad', cls: 'st-wait' },
    betald: { label: 'Betald', cls: 'st-ok' }, forfallen: { label: 'Förfallen', cls: 'st-bad' },
  };
  EB.pill = (meta) => `<span class="status ${meta.cls}">${meta.label}</span>`;

  /* ---------- Gemensamma åtgärder ---------- */
  EB.log = (r, who, text) => { r.log = r.log || []; r.log.push({ at: EB.nowIso(), who, text }); };
  EB.acceptItem = (r, item, who) => {
    const s = EB.supplier(item.supplierId);
    item.status = 'accepterad';
    // Andra offerter i samma kategori avböjs automatiskt
    r.items.forEach(o => { if (o !== item && o.status === 'offert' && EB.supplier(o.supplierId).cat === s.cat) o.status = 'avbojd'; });
    EB.log(r, who, `Accepterade offert från ${s.name}`);
  };
  EB.declineItem = (r, item, who) => { item.status = 'avbojd'; EB.log(r, who, `Avböjde offert från ${EB.supplier(item.supplierId).name}`); };
  EB.thread = (reqId, supplierId) => EB.db.messages.filter(m => m.reqId === reqId && m.supplierId === Number(supplierId)).sort((a, b) => a.at.localeCompare(b.at));
  EB.sendMessage = (reqId, supplierId, from, who, text) => {
    EB.db.messages.push({ id: EB.uid('m'), reqId, supplierId: Number(supplierId), from, who, at: EB.nowIso(), text });
  };
  EB.addToBasket = id => { if (!EB.db.basket.includes(id)) EB.db.basket.push(id); };

  /* ---------- Format ---------- */
  const MON = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const MONTH = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
  const WD = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
  EB.MONTH = MONTH; EB.MON = MON;
  EB.parse = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  EB.iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  EB.addDays = (s, n) => { const d = EB.parse(s); d.setDate(d.getDate() + n); return EB.iso(d); };
  EB.daysUntil = s => Math.round((EB.parse(s) - EB.parse(EB.TODAY)) / 864e5);
  EB.fmt = {
    kr: n => Math.round(n).toLocaleString('sv-SE') + ' kr',
    num: n => Math.round(n).toLocaleString('sv-SE'),
    tkr: n => n >= 1e6 ? (n / 1e6).toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + ' mkr' : Math.round(n / 1000).toLocaleString('sv-SE') + ' tkr',
    date: s => { const d = EB.parse(s); return d.getDate() + ' ' + MONTH[d.getMonth()] + ' ' + d.getFullYear(); },
    short: s => { const d = EB.parse(s); return d.getDate() + ' ' + MON[d.getMonth()]; },
    shortY: s => { const d = EB.parse(s); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); },
    weekday: s => WD[EB.parse(s).getDay()],
    when: s => { // tidsstämpel relativt demodatumet
      const day = s.slice(0, 10), t = s.slice(11, 16);
      const diff = EB.daysUntil(day);
      if (diff === 0) return 'i dag ' + t;
      if (diff === -1) return 'i går ' + t;
      return EB.fmt.short(day) + (t ? ' ' + t : '');
    },
    rating: n => n.toFixed(1).replace('.', ','),
  };
  EB.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  EB.initials = name => name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

  /* ---------- Ikoner ---------- */
  const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    lokal: `<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5M9 11h.01M15 11h.01"/>`,
    scen: `<path d="M2 20h20M4 20v-5h16v5M5 15V4M19 15V4M5 4h14M5 8l4-4M9 8l4-4M13 8l4-4M5 8h14"/>`,
    ljud: `<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="14.5" r="3.5"/><circle cx="12" cy="6.5" r="1.3"/>`,
    ljus: `<path d="M8 3h8l2 6H6zM12 9v2M7 21l5-8 5 8M3 12l2 1M21 12l-2 1"/>`,
    monter: `<path d="M3 21V9h18v12M3 9l2-5h14l2 5M8 21v-6h8v6M7 4v5M17 4v5"/>`,
    talt: `<path d="M2 20L12 4l10 16zM9 20l3-5 3 5M12 4V2"/>`,
    mobler: `<path d="M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3M3 12a2 2 0 012 2v1h14v-1a2 2 0 114 0v4H1v-4a2 2 0 012-2zM5 18v2M19 18v2"/>`,
    catering: `<path d="M4 17a8 8 0 0116 0M2 17h20M12 9V7M10 7h4M3 20h18"/>`,
    personal: `<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0M16 4.8a3.2 3.2 0 010 6.4M18.5 20a6 6 0 00-2.2-4.6"/>`,
    transport: `<path d="M2 5h12v11H2zM14 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>`,
    search: `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>`,
    list: `<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3M9 10h6M9 14h6M9 18h3"/>`,
    check: `<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.4"/>`,
    plus: `<path d="M12 5v14M5 12h14" stroke-width="2.2"/>`,
    minus: `<path d="M5 12h14" stroke-width="2.2"/>`,
    close: `<path d="M6 6l12 12M18 6L6 18" stroke-width="2"/>`,
    arrow: `<path d="M5 12h14M13 6l6 6-6 6" stroke-width="2"/>`,
    back: `<path d="M19 12H5M11 6l-6 6 6 6" stroke-width="2"/>`,
    chevron: `<path d="M9 6l6 6-6 6" stroke-width="2"/>`,
    chevronL: `<path d="M15 6l-6 6 6 6" stroke-width="2"/>`,
    info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-width="2"/>`,
    logo: `<path d="M4 6h16M4 12h10M4 18h16" stroke-width="2.4"/>`,
    grid: `<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>`,
    inbox: `<path d="M3 13l3-8h12l3 8v6a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M3 13h5l1 3h6l1-3h5"/>`,
    calendar: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>`,
    users: `<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0112 0M16 4.8a3.2 3.2 0 010 6.4M18.5 20a6 6 0 00-2.2-4.6"/>`,
    store: `<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>`,
    wallet: `<path d="M3 7a2 2 0 012-2h13v4M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>`,
    gear: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,
    chat: `<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>`,
    box: `<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>`,
    user: `<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,
    logout: `<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11"/>`,
    send: `<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>`,
    clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
    alert: `<path d="M12 3l10 18H2zM12 10v4M12 17.5h.01"/>`,
    edit: `<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>`,
    trash: `<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>`,
    external: `<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>`,
    file: `<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h7M9 17h5"/>`,
    bank: `<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>`,
    phone: `<path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>`,
    mail: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>`,
    pin: `<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>`,
    star: `<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill="currentColor" stroke="none"/>`,
    eye: `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
    bell: `<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 003.4 0"/>`,
    note: `<path d="M5 3h14v18l-7-4-7 4z"/>`,
    refresh: `<path d="M20 11a8 8 0 00-14.9-3M4 4v4h4M4 13a8 8 0 0014.9 3M20 20v-4h-4"/>`,
    building: `<path d="M4 21V4h11v17M15 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18"/>`,
  };
  EB.icon = (name, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" ${P} aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ---------- UI-hjälp ---------- */
  EB.toast = (msg, kind) => {
    let host = document.getElementById('eb-toasts');
    if (!host) { host = document.createElement('div'); host.id = 'eb-toasts'; host.className = 'toasts'; host.setAttribute('role', 'status'); document.body.appendChild(host); }
    const t = document.createElement('div');
    t.className = 'toast-msg' + (kind ? ' ' + kind : '');
    t.innerHTML = EB.icon(kind === 'warn' ? 'alert' : 'check') + '<span>' + EB.esc(msg) + '</span>';
    host.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
  };

  // Sidopanel (drawer). render() returnerar HTML; anropa EB.panel.refresh() efter ändringar.
  EB.panel = (() => {
    let el, ov, renderFn = null, lastFocus = null;
    function ensure() {
      if (el) return;
      ov = document.createElement('div'); ov.className = 'overlay'; ov.hidden = true;
      el = document.createElement('aside'); el.className = 'drawer'; el.hidden = true;
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      document.body.append(ov, el);
      ov.addEventListener('click', close);
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) close(); });
    }
    function open(fn, opts) {
      ensure(); renderFn = fn; lastFocus = document.activeElement;
      el.classList.toggle('wide', !!(opts && opts.wide));
      refresh();
      el.hidden = false; ov.hidden = false;
      requestAnimationFrame(() => { el.classList.add('show'); ov.classList.add('show'); });
      document.body.classList.add('noscroll');
      setTimeout(() => { const f = el.querySelector('[data-autofocus]') || el.querySelector('.drawer-close'); f && f.focus(); }, 60);
    }
    function refresh() {
      if (!renderFn || !el) return;
      const body = el.querySelector('.drawer-body'); const st = body ? body.scrollTop : 0;
      el.innerHTML = renderFn();
      const nb = el.querySelector('.drawer-body'); if (nb) nb.scrollTop = st;
      el.querySelectorAll('.drawer-close').forEach(b => b.addEventListener('click', close));
    }
    function close() {
      if (!el || el.hidden) return;
      el.classList.remove('show'); ov.classList.remove('show'); renderFn = null;
      document.body.classList.remove('noscroll');
      setTimeout(() => { el.hidden = true; ov.hidden = true; }, 260);
      lastFocus && lastFocus.focus && lastFocus.focus();
    }
    return { open, refresh, close, isOpen: () => !!renderFn, el: () => el };
  })();

  // Enkel hash-router för appsidor
  EB.router = (views, def, render) => {
    const go = () => { const v = location.hash.slice(1); render(views.includes(v) ? v : def); };
    window.addEventListener('hashchange', go);
    go();
  };

  // Sidomeny för appsidor
  EB.sideNav = (items, current) => items.map(it => `
    <a class="side-link${it.id === current ? ' active' : ''}" href="#${it.id}"${it.id === current ? ' aria-current="page"' : ''}>
      ${EB.icon(it.icon)}<span>${it.label}</span>${it.count ? `<span class="side-count">${it.count}</span>` : ''}
    </a>`).join('');

  // Avatar
  EB.avatar = (name, h) => `<span class="avatar" style="--h:${h != null ? h : (name.length * 37) % 360}">${EB.esc(EB.initials(name))}</span>`;

  // Delegerad klick-hantering: data-act="namn" → handlers[namn](el, event)
  EB.actions = (root, handlers) => {
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const fn = handlers[el.dataset.act];
      if (fn) { e.preventDefault(); fn(el, e); }
    });
  };
})();
