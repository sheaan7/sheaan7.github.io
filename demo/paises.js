// Precios inventados para cada país: no son conversiones. Orden: corte, color, barba.
const PAISES = {
  AR: ['ARS', [16000, 55000, 10000], /^America\/(Argentina\/.+|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario)$/],
  BO: ['BOB', [50, 220, 35], /La_Paz$/],
  BR: ['BRL', [55, 190, 40], /(Araguaina|Bahia|Belem|Boa_Vista|Campo_Grande|Cuiaba|Eirunepe|Fortaleza|Maceio|Manaus|Noronha|Porto_Velho|Recife|Rio_Branco|Santarem|Sao_Paulo)$/],
  CA: ['CAD', [38, 125, 26], /(Atikokan|Blanc-Sablon|Cambridge_Bay|Creston|Dawson|Dawson_Creek|Edmonton|Fort_Nelson|Glace_Bay|Goose_Bay|Halifax|Inuvik|Iqaluit|Moncton|Montreal|Rankin_Inlet|Regina|Resolute|St_Johns|Swift_Current|Toronto|Vancouver|Whitehorse|Winnipeg)$/],
  CL: ['CLP', [12000, 40000, 8000], /(Santiago|Punta_Arenas|Coyhaique|Pacific\/Easter)$/],
  CO: ['COP', [30000, 120000, 20000], /Bogota$/],
  CR: ['CRC', [7500, 30000, 5000], /Costa_Rica$/],
  DO: ['DOP', [600, 2600, 400], /Santo_Domingo$/],
  EC: ['USD', [10, 38, 7], /(Guayaquil|Galapagos)$/],
  SV: ['USD', [8, 34, 5], /El_Salvador$/],
  ES: ['EUR', [18, 45, 12], /(Madrid|Ceuta|Canary)$/],
  US: ['USD', [32, 110, 22], /(New_York|Los_Angeles|Chicago|Denver)$/],
  GT: ['GTQ', [80, 350, 50], /Guatemala$/],
  HN: ['HNL', [200, 850, 130], /Tegucigalpa$/],
  MX: ['MXN', [220, 900, 150], /(Bahia_Banderas|Cancun|Chihuahua|Ciudad_Juarez|Hermosillo|Matamoros|Mazatlan|Merida|Mexico_City|Monterrey|Ojinaga|Tijuana)$/],
  NI: ['NIO', [250, 1100, 170], /Managua$/],
  PA: ['USD', [12, 48, 9], /Panama$/],
  PY: ['PYG', [60000, 260000, 40000], /Asuncion$/],
  PE: ['PEN', [35, 130, 25], /Lima$/],
  PR: ['USD', [22, 80, 16], /Puerto_Rico$/],
  GB: ['GBP', [20, 65, 14], /London$/],
  UY: ['UYU', [650, 2400, 420], /Montevideo$/],
  VE: ['USD', [9, 35, 6], /Caracas$/],
};

// Sin precios propios: euros en Europa y dólares en el resto
export const paisDeZona = zona => Object.keys(PAISES).find(p => PAISES[p][2].test(zona)) ?? (/^Europe\//.test(zona) ? 'ES' : 'US');

export function preciosDe(pais) {
  const [moneda, [corte, color, barba]] = PAISES[pais];
  const formato = new Intl.NumberFormat(`es-${pais}`, { style: 'currency', currency: moneda, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return { corte: formato.format(corte), color: formato.format(color), barba: formato.format(barba) };
}

export function listaPaises() {
  const nombres = new Intl.DisplayNames('es', { type: 'region' });
  return Object.entries(PAISES).map(([codigo, [moneda]]) => [codigo, `${nombres.of(codigo)} (${moneda})`]).sort((a, b) => a[1].localeCompare(b[1], 'es'));
}
