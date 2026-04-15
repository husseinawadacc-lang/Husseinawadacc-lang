export interface Stock {
  symbol: string;
  nameAr: string;
  nameEn: string;
  sector: string;
  sectorAr: string;
}

export const EGX_STOCKS: Stock[] = [
  { symbol: "COMI", nameAr: "البنك التجاري الدولي", nameEn: "Commercial International Bank", sector: "Banking", sectorAr: "البنوك" },
  { symbol: "HRHO", nameAr: "هيرمس القابضة", nameEn: "EFG Hermes", sector: "Financial Services", sectorAr: "الخدمات المالية" },
  { symbol: "EAST", nameAr: "إيست", nameEn: "Eastern Company", sector: "Tobacco", sectorAr: "التبغ" },
  { symbol: "ORWE", nameAr: "أوراسكوم للتشييد", nameEn: "Orascom Construction", sector: "Construction", sectorAr: "البناء والتشييد" },
  { symbol: "OTMT", nameAr: "اوراسكوم للاتصالات", nameEn: "Orascom Telecom Media", sector: "Telecom", sectorAr: "الاتصالات" },
  { symbol: "EGTS", nameAr: "مصر للسياحة", nameEn: "Egypt Tourism", sector: "Tourism", sectorAr: "السياحة" },
  { symbol: "SWDY", nameAr: "السويدي للكابلات", nameEn: "Elsewedy Electric", sector: "Energy", sectorAr: "الطاقة" },
  { symbol: "ABUK", nameAr: "أبو قير للأسمدة", nameEn: "Abu Qir Fertilizers", sector: "Chemicals", sectorAr: "الكيماويات" },
  { symbol: "IRON", nameAr: "الحديد والصلب", nameEn: "Egyptian Iron & Steel", sector: "Steel", sectorAr: "الحديد والصلب" },
  { symbol: "PHDC", nameAr: "بالم هيلز", nameEn: "Palm Hills Developments", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "MNHD", nameAr: "مدينة نصر للإسكان", nameEn: "Madinat Nasr Housing", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "TMGH", nameAr: "طلعت مصطفى", nameEn: "Talaat Moustafa Group", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "ETEL", nameAr: "المصرية للاتصالات", nameEn: "Telecom Egypt", sector: "Telecom", sectorAr: "الاتصالات" },
  { symbol: "EGCH", nameAr: "القاهرة للاتصالات", nameEn: "Cairo Communication", sector: "Telecom", sectorAr: "الاتصالات" },
  { symbol: "ORAS", nameAr: "أوراسكوم للفنادق", nameEn: "Orascom Hotels", sector: "Tourism", sectorAr: "السياحة" },
  { symbol: "CLHO", nameAr: "سيتي إيدج", nameEn: "City Edge", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "HELI", nameAr: "هيلوبوليس", nameEn: "Heliopolis", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "NCGR", nameAr: "النساجون الشرقيون", nameEn: "Nile Cotton Ginning", sector: "Textiles", sectorAr: "المنسوجات" },
  { symbol: "ALEX", nameAr: "بنك الإسكندرية", nameEn: "Bank of Alexandria", sector: "Banking", sectorAr: "البنوك" },
  { symbol: "NSGB", nameAr: "البنك الأهلي سوسيتيه", nameEn: "National Societe Generale", sector: "Banking", sectorAr: "البنوك" },
  { symbol: "JUFO", nameAr: "جهينة للصناعات الغذائية", nameEn: "Juhayna Food Industries", sector: "Food", sectorAr: "الغذاء" },
  { symbol: "ISPH", nameAr: "العربي لإدارة الأصول", nameEn: "Arabian Healthcare", sector: "Healthcare", sectorAr: "الرعاية الصحية" },
  { symbol: "SAUD", nameAr: "السعودية المصرية", nameEn: "Saudi Egyptian Construction", sector: "Construction", sectorAr: "البناء والتشييد" },
  { symbol: "MFPC", nameAr: "مصر للصناعات الكيماوية", nameEn: "Egyptian Financial Products", sector: "Chemicals", sectorAr: "الكيماويات" },
  { symbol: "AMOC", nameAr: "التكرير الإسكندرية", nameEn: "Alexandria Mineral Oils", sector: "Oil & Gas", sectorAr: "النفط والغاز" },
  { symbol: "SGIO", nameAr: "سيناء للإسمنت", nameEn: "Sinai Cement", sector: "Materials", sectorAr: "مواد البناء" },
  { symbol: "MFIAD", nameAr: "مصر الجديدة للإسكان", nameEn: "Misr New Housing", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "FWRY", nameAr: "المطاحن الأولى", nameEn: "First Milling", sector: "Food", sectorAr: "الغذاء" },
  { symbol: "OCDI", nameAr: "أوراسكوم للتطوير", nameEn: "Orascom Development", sector: "Real Estate", sectorAr: "العقارات" },
  { symbol: "SPMD", nameAr: "سبيد ميديكال", nameEn: "Speed Medical", sector: "Healthcare", sectorAr: "الرعاية الصحية" },
];

export const SECTORS = [
  "الكل",
  "البنوك",
  "الخدمات المالية",
  "العقارات",
  "الاتصالات",
  "الطاقة",
  "الكيماويات",
  "الغذاء",
  "الرعاية الصحية",
  "البناء والتشييد",
  "السياحة",
  "مواد البناء",
  "النفط والغاز",
  "الحديد والصلب",
  "المنسوجات",
  "التبغ",
];
