/**
 * Project features and countries are stored once, in Turkish (projects.services, projects.location).
 * English and German pages read them from here; an unknown term is shown as stored.
 */
const TERMS: Record<string, { en: string; de: string }> = {
  'Açık devre soğutma': { en: 'Open circuit cooling', de: 'Offener Kühlkreislauf' },
  'AVM soğutma': { en: 'Shopping centre cooling', de: 'Kühlung für Einkaufszentren' },
  'Boya & kalıp soğutma': { en: 'Paint shop and mould cooling', de: 'Kühlung für Lackiererei und Werkzeuge' },
  'Çatı montajı': { en: 'Rooftop installation', de: 'Dachmontage' },
  'Çöl iklimi': { en: 'Desert climate', de: 'Wüstenklima' },
  'Endüstriyel servis soğutma': { en: 'Industrial service cooling', de: 'Kühlung industrieller Nebenanlagen' },
  'Endüstriyel soğutma': { en: 'Industrial cooling', de: 'Industriekühlung' },
  'Estetik tasarım': { en: 'Architectural appearance', de: 'Ansprechende Gestaltung' },
  'FRP kapor': { en: 'FRP casing', de: 'GFK-Gehäuse' },
  'Gıda üretimi soğutma': { en: 'Food production cooling', de: 'Kühlung für die Lebensmittelproduktion' },
  'HVAC soğutma': { en: 'HVAC cooling', de: 'Klimakälte' },
  'İhracat projesi': { en: 'Export project', de: 'Exportprojekt' },
  'İlaç & kimya soğutma': { en: 'Pharmaceutical and chemical cooling', de: 'Kühlung für Pharma und Chemie' },
  'Kablo üretim soğutma': { en: 'Cable production cooling', de: 'Kühlung für die Kabelfertigung' },
  'Kapalı devre': { en: 'Closed circuit', de: 'Geschlossener Kreislauf' },
  'Kapalı devre HVAC': { en: 'Closed circuit HVAC', de: 'Klimakälte im geschlossenen Kreislauf' },
  'Kapalı devre soğutma': { en: 'Closed circuit cooling', de: 'Geschlossener Kühlkreislauf' },
  'Kombine soğutma sistemi': { en: 'Combined cooling system', de: 'Kombiniertes Kühlsystem' },
  'Montaj ve devreye alma': { en: 'Installation and commissioning', de: 'Montage und Inbetriebnahme' },
  'Otel soğutma': { en: 'Hotel cooling', de: 'Hotelkühlung' },
  'Otomotiv endüstrisi soğutma': { en: 'Automotive industry cooling', de: 'Kühlung für die Automobilindustrie' },
  'Özel aksesuar montajı': { en: 'Custom accessories fitted', de: 'Montage von Sonderzubehör' },
  'Petrokimya soğutma': { en: 'Petrochemical cooling', de: 'Kühlung für die Petrochemie' },
  'Plastik sektörü soğutma': { en: 'Plastics industry cooling', de: 'Kühlung für die Kunststoffindustrie' },
  'Proses gazı soğutma': { en: 'Process gas cooling', de: 'Prozessgaskühlung' },
  'Proses soğutma': { en: 'Process cooling', de: 'Prozesskühlung' },
  'Rafineri soğutma': { en: 'Refinery cooling', de: 'Raffineriekühlung' },
  'Serpantinli ısı değiştirici': { en: 'Coil heat exchanger', de: 'Rohrschlangen-Wärmeübertrager' },
  'Sessiz çalışma': { en: 'Quiet operation', de: 'Leiser Betrieb' },
  'Süreç sıcaklık kontrolü': { en: 'Process temperature control', de: 'Prozesstemperaturregelung' },
  'Tekstil endüstrisi soğutma': { en: 'Textile industry cooling', de: 'Kühlung für die Textilindustrie' },
  'Yağ proses soğutma': { en: 'Edible oil process cooling', de: 'Prozesskühlung für Speiseöl' },
  'Yıl boyu soğutma hizmeti': { en: 'Year-round cooling', de: 'Ganzjähriger Kühlbetrieb' },
  'Yüksek debili soğutma sistemi': { en: 'High-flow cooling system', de: 'Kühlsystem mit hohem Volumenstrom' },
  'Yüksek kapasite': { en: 'High capacity', de: 'Hohe Leistung' },
  'Yüksek kapasite proje': { en: 'High-capacity project', de: 'Projekt mit hoher Leistung' },
  'Yüksek sıcaklık toleransı': { en: 'High temperature tolerance', de: 'Hohe Temperaturbeständigkeit' },
  'Yükseklik projelendirme': { en: 'High-rise engineering', de: 'Planung für große Höhen' },
  'Suudi Arabistan': { en: 'Saudi Arabia', de: 'Saudi-Arabien' },
  İran: { en: 'Iran', de: 'Iran' },
};

export function projectTerm(term: string, locale: string): string {
  return locale === 'en' || locale === 'de' ? (TERMS[term]?.[locale] ?? term) : term;
}
