/** FIFA-style 3-letter country codes → ISO 3166-1 alpha-2 for flag emoji. */
const ISO2: Record<string, string> = {
  AFG: "AF",
  AUS: "AU",
  BAN: "BD",
  BHR: "BH",
  BHU: "BT",
  BRU: "BN",
  CAM: "KH",
  CHN: "CN",
  GUM: "GU",
  HKG: "HK",
  IDN: "ID",
  IND: "IN",
  IRN: "IR",
  IRQ: "IQ",
  JOR: "JO",
  JPN: "JP",
  KGZ: "KG",
  KOR: "KR",
  KSA: "SA",
  KUW: "KW",
  LAO: "LA",
  LBN: "LB",
  MAC: "MO",
  MAS: "MY",
  MDV: "MV",
  MNG: "MN",
  MYA: "MM",
  NEP: "NP",
  NMI: "MP",
  OMA: "OM",
  PAK: "PK",
  PHI: "PH",
  PLE: "PS",
  PRK: "KP",
  QAT: "QA",
  SGP: "SG",
  SRI: "LK",
  SYR: "SY",
  THA: "TH",
  TJK: "TJ",
  TKM: "TM",
  TLS: "TL",
  TPE: "TW",
  UAE: "AE",
  UZB: "UZ",
  VIE: "VN",
  YEM: "YE",
};

const regionalIndicators = (iso2: string): string =>
  [...iso2]
    .map((char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65))
    .join("");

/** Flag emoji for a FIFA country code (e.g. 'THA' → 🇹🇭). Empty string when
 * the code is unknown. */
export const flagEmoji = (countryCode: string | undefined): string => {
  const iso2 = countryCode ? ISO2[countryCode] : undefined;
  return iso2 ? regionalIndicators(iso2) : "";
};
