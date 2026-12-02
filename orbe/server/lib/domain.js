/** Shared vocabulary for profiles, vacancies and matching. */
/** Launch trades. New trades are added here (and in the app strings, CV labels and content) — no schema change. */
export const TRADES = ['welder', 'pipefitter', 'boilermaker', 'metalworker'];
export const MATERIALS = ['carbon_steel', 'stainless', 'chrome_moly', 'duplex', 'nickel_alloys', 'aluminium', 'galvanized', 'copper_nickel', 'hdpe'];
export const PROCESSES = ['SMAW', 'GTAW', 'GMAW', 'FCAW', 'SAW', 'Orbital GTAW'];
export const POSITIONS = ['1G', '2G', '3G', '4G', '5G', '6G', '6GR', '1F', '2F', '3F', '4F'];
export const STANDARDS = ['ASME B31.1', 'ASME B31.3', 'ASME B16.5', 'ASME B16.9', 'ASME IX', 'ASME VIII', 'API 1104', 'API 650', 'AWS D1.1', 'EN ISO 9606-1', 'EN ISO 9606-2', 'EN ISO 3834', 'EN 1090-2', 'EN 13480', 'PED 2014/68/EU'];
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native'];
export const levelRank = (l) => LEVELS.indexOf(l);
export const AVAILABILITY = ['immediate', '30d', '90d', 'unavailable'];
