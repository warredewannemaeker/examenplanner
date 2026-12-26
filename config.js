/* ============================================================
   CONFIG – alle aanpasbare begingegevens op één plek.
   Wat Marik in de app wijzigt, wordt apart bewaard en gaat
   altijd voor op deze beginwaarden. Verander bestaande id's
   niet: opgeslagen gegevens verwijzen ernaar.
   ============================================================ */
const CONFIG = {
  app: 'mariks-examenplanner',
  versie: 1,
  naam: 'Marik',

  // Vakken: `aantal` hoofdstukken wordt automatisch genummerd (Hoofdstuk 1, 2, …)
  vakken: [
    { id: 'chemie',       naam: 'Chemie',                           kort: 'Chemie',        aantal: 16, eenheid: 'Hoofdstuk', datum: '2027-01-04', kleur: '#1f8c76' },
    { id: 'levensmid',    naam: 'Levensmiddelen & verpakkingsleer', kort: 'Levensmiddelen', aantal: 36, eenheid: 'Hoofdstuk', datum: '2027-01-08', kleur: '#b97f14' },
    { id: 'psychologie',  naam: 'Psychologie',                      kort: 'Psychologie',   aantal: 12, eenheid: 'Hoofdstuk', datum: '2027-01-12', kleur: '#8a6bb0', optioneel: true },
    { id: 'kooklab',      naam: 'Kooklab',                          kort: 'Kooklab',       aantal: 6,  eenheid: 'Deel',      datum: '2027-01-15', kleur: '#cc5f3f' },
    { id: 'microbio',     naam: 'Microbiologie',                    kort: 'Microbiologie', aantal: 7,  eenheid: 'Hoofdstuk', datum: '2027-01-18', kleur: '#3f7fb5' },
    { id: 'practicum',    naam: 'Practicum',                        kort: 'Practicum',     aantal: 5,  eenheid: 'Hoofdstuk', datum: '2027-01-21', kleur: '#7d8f1f' },
    { id: 'onderzoek',    naam: 'Onderzoeksskills',                 kort: 'Onderzoek',     aantal: 5,  eenheid: 'Hoofdstuk', datum: '2027-01-26', kleur: '#b8517f' },
  ],
  kleuren: ['#1f8c76', '#b97f14', '#8a6bb0', '#cc5f3f', '#3f7fb5', '#7d8f1f', '#b8517f', '#5b6f64'],

  statussen: ['Nog niet begonnen', 'Aan het studeren', 'Geleerd, nog herhalen', 'Herhaald en beheerst'],
  moeilijkheden: [
    { naam: 'Niet ingesteld', uitleg: '' },
    { naam: 'Makkelijk',      uitleg: 'Ik begrijp de leerstof goed.' },
    { naam: 'Gemiddeld',      uitleg: 'Ik begrijp het grotendeels, maar moet nog oefenen.' },
    { naam: 'Moeilijk',       uitleg: 'Ik heb extra uitleg of oefening nodig.' },
    { naam: 'Heel moeilijk',  uitleg: 'Dit hoofdstuk vraagt extra aandacht.' },
  ],
  activiteiten: ['Studeren', 'Herhalen', 'Samenvatten', 'Oefeningen maken', 'Proefexamen'],
  avond: { gym: 'Gym', chill: 'Chill', vrij: 'Vrije keuze' },
  prioriteiten: { 1: 'Laag', 2: 'Normaal', 3: 'Hoog' },

  // Voorstel voor herhalen: dagen na leren, na 1e en na 2e herhaling
  herhaalDagen: [2, 5, 10],
  // Hoe moeilijker, hoe sneller het voorstel (index = moeilijkheidsgraad 0–4)
  herhaalFactor: [1, 1.3, 1, 0.7, 0.5],

  gymWeekdoel: 3,
  supplementUur: '08:00',
  gewoontes: [],                 // begint leeg: Marik kiest zelf
  gewoonteIdeeen: {
    ochtend: ['Bed opmaken', 'Ontbijten', 'Groot glas water', 'Dagplanning bekijken'],
    avond: ['Tas klaarzetten', 'Planning voor morgen maken', 'Gsm weg voor het slapen', 'Op tijd slapen'],
    supplement: [],
  },
  standaarddag: [],              // begint leeg: Marik stelt die zelf samen
};
