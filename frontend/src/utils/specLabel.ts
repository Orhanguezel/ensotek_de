/** Kayıtlarda aynı özellik üç dilde farklı anahtarla tutulur; hepsi tek etikete bağlanır. */
const ALIASES: Record<string, readonly string[]> = {
  series: ['serie', 'serien', 'seri'],
  cellType: ['zelltyp', 'hucreTipi'],
  capacityConditions: ['betriebsbedingungen', 'kapasiteKosullari'],
  purpose: ['amac', 'zweck'],
  location: ['konum', 'einbauort'],
  material: ['malzeme'],
  materialOptions: ['malzemeSecenekleri'],
  materialBelow55C: ['malzeme55Alti', 'materialUnter55C'],
  materialAbove55C: ['malzeme55Ustu', 'materialUeber55C'],
  temperatureThreshold: ['sicaklikEsigi', 'temperaturSchwelle'],
  temperature: ['sicaklik', 'temperatur'],
  design: ['tasarim', 'konstruktion'],
  compatibility: ['uyumluluk', 'kompatibilitaet'],
  useCases: ['kullanim', 'einsatz', 'application', 'applications', 'kullanimAlanlari'],
  service: ['kullanimKosulu', 'recommendedProcess'],
  principle: ['prinzip', 'calismaPrensibi'],
  function: ['gorev', 'fonksiyon', 'funktion'],
  types: ['tipler', 'typen'],
  manufacturing: ['uretim', 'herstellung', 'process', 'verfahren'],
  quantity: ['adet', 'menge'],
  packaging: ['paket', 'verpackung'],
  dimensions: ['olculer', 'abmessungen'],
  productName: ['urunAdi', 'produktname'],
  density: ['yogunluk', 'dichte'],
  benefits: ['avantaj', 'avantajlar', 'benefit', 'vorteil', 'vorteile'],
  typicalIndustries: ['tipikTesisler', 'typischeAnlagen'],
  bestFor: ['uygunluk', 'geeignetFuer'],
  maintenance: ['bakim', 'wartung'],
  installation: ['montaj', 'montage', 'mounting'],
  performance: ['performans', 'leistung'],
  adjustment: ['ayar', 'einstellung'],
  connection: ['baglanti', 'verbindung'],
  connectionPlate: ['baglantiTablasi'],
  features: ['ozellikler', 'eigenschaften'],
  selection: ['secim', 'auswahl'],
  bladeMaterials: ['kanatMalzemeleri', 'fluegelMaterial'],
  housing: ['govde', 'gehaeuse'],
  insulation: ['yalitim', 'isolation'],
  protection: ['koruma', 'schutzart'],
  fanSpeed: ['umfangsgeschwindigkeit'],
  fanDiameterNote: ['durchmesserHinweis'],
};

const CANONICAL = new Map(
  Object.entries(ALIASES).flatMap(([key, aliases]) => [key, ...aliases].map((name) => [name, key] as const)),
);

/** Çeviri anahtarı; bilinmeyen alan için undefined. */
export const specLabelKey = (key: string): string | undefined => CANONICAL.get(key);

/** Tanınmayan anahtarı okunur yazar: `hucreSayisi` → `Hucre sayisi`; `CF-30` gibi kodlar aynen kalır. */
export function readableSpecKey(key: string): string {
  if (!/^[a-z]/.test(key)) return key;
  const words = key.replace(/_/g, ' ').replace(/([a-z\d])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`);
  return words.charAt(0).toUpperCase() + words.slice(1);
}
