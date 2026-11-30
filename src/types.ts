// Ma'lumot turlari. Qurilma ma'lumoti data/devices.json dan (scripts/build_devices.py).

export type Lang = 'uz' | 'ru';
export type Kind =
  | 'mcb' | 'rcbo' | 'rccb' | 'switch' | 'contactor' | 'impulse'
  | 'voltage' | 'phase' | 'bypass' | 'changeover' | 'timer' | 'monitor' | 'stabilizer';

export interface Variant {
  id: string;
  label: string;        // C16, 40A, 63A …
  curve?: string;
  amps?: string;
  leakage?: string;     // mA
  priceNo?: string;     // praysdagi raqam
  nameRu?: string;      // praysdagi nom
  form?: string;        // stabilizator: floor | wall | ''
  priceRange?: string;  // stabilizator: prays nomidagi diapazon (taqqoslash uchun)
}

export interface Device {
  id: string;
  brand: 'CNC Electric' | 'DigiTOP' | 'Upower';
  series: string;
  poles: string;
  kind: Kind;
  prefix: string;
  name: Record<Lang, string>;
  placement: 'din' | 'external';
  width: { mm: number | null; modules: number | null; source: string; verified: boolean };
  image: { front?: string; ratio?: number; card?: string; isFront?: boolean };
  variants: Variant[];
  icn?: string;
  stabilizer?: {
    type: string; power: number | null; wall: boolean;
    input: string; output: string; cutoff: string;   // pasportdan (verified) yoki prays nomidan
    source: string; verified: boolean;
    bypass: boolean;                                  // pasport: o'rnatilgan bypass avtomati bor
    current: number | null;                           // pasport: maks. tok, A
    derate: [number, number][] | null;                // pasport grafigi: [kirish V, % quvvat]
  };
}

export type Feed = 'stab' | 'direct';

/** Liniya kabeli — ПУЭ ma'lumotnomasi uchun (elektrik kiritadi). mm2 = 0 / lay = '' — hali tanlanmagan. */
export interface Cable { kind: 'wire' | 'cable'; mat: 'cu' | 'al'; mm2: number; lay: string }

export interface Item {
  id: string;
  deviceId: string;
  variantId: string;      // '' — nominal tanlanmagan (elektrik tanlaydi)
  code: string;
  load: string;          // yuklama kaliti (i18n: load.*) yoki ''
  text: string;          // qo'lda yozilgan yorliq matni (bo'sh bo'lsa — yuklama nomi)
  room: string;          // '@kitchen' yoki erkin matn
  icon: string | null;   // null — yuklamaga qarab
  color: number | null;  // null — yuklamaga qarab
  feed?: Feed;           // stabilizatorli shchitda
  cable?: Cable;         // ПУЭ ma'lumotnomasi
}

export interface Row { id: string; items: Item[] }

export type PanelType = 'home' | 'stab';

/** Quvvat kalkulyatori qatori. kw = null — ro'yxatdagi taxminiy qiymat ishlatiladi. */
export interface Appliance {
  id: string; key: string; name: string; qty: number; kw: number | null; room: string; itemId: string | null;
  stab?: boolean;   // stabilizator hisobiga kiradimi (foydalanuvchi belgisi; yo'q bo'lsa — standart)
  motor?: boolean;  // dvigatel asosiy iste'molchi (× 3); yo'q bo'lsa — ro'yxatdagi belgi
}

export interface Project {
  v: 1;
  name: string;
  type: PanelType;
  modulesPerRow: number; // qator sig'imi, modul (18 mm)
  labelHeight: number;   // mm
  showNominal: boolean;
  showIcon: boolean;
  labelLang: Lang;
  stabilizer: { deviceId: string; variantId: string } | null;
  rows: Row[];
  appliances?: Appliance[];
  minV?: number | null;  // stabilizator tanlash: uydagi eng past kirish kuchlanishi, V (foydalanuvchi tanlaydi)
}

export type Mode = 'calc' | 'build' | 'label' | 'result';
export type Paper = 'a4l' | 'a4p' | 'a3l';
export type Category = 'mcb' | 'rcbo' | 'rccb' | 'switch' | 'relay' | 'stab';
