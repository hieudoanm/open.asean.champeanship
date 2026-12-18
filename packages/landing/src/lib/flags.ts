/** FIFA-style 3-letter country codes → ISO 3166-1 alpha-2 for flag emoji. */
const ISO2: Record<string, string> = {
  THA: 'TH',
  VIE: 'VN',
  IDN: 'ID',
  MAS: 'MY',
  PHI: 'PH',
  SGP: 'SG',
  MYA: 'MM',
  CAM: 'KH',
  LAO: 'LA',
  BRU: 'BN',
  TLS: 'TL',
  JPN: 'JP',
  KOR: 'KR',
  CHN: 'CN',
  PRK: 'KP',
  HKG: 'HK',
  TPE: 'TW',
  MNG: 'MN',
  MAC: 'MO',
  GUM: 'GU',
  AUS: 'AU'
};

const regionalIndicators = (iso2: string): string =>
  [...iso2]
    .map((char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65))
    .join('');

/** Flag emoji for a FIFA country code (e.g. 'THA' → 🇹🇭). Empty string when
 * the code is unknown. */
export const flagEmoji = (countryCode: string | undefined): string => {
  const iso2 = countryCode ? ISO2[countryCode] : undefined;
  return iso2 ? regionalIndicators(iso2) : '';
};
