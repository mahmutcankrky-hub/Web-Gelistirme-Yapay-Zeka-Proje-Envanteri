export const INITIAL_INVENTORY = [
  {
    id: "SKU-1001",
    name: "304 Paslanmaz Çelik Sac (Geri Dönüştürülmüş)",
    category: "Hammadde",
    unit: "kg",
    quantity: 1450,
    minStock: 500,
    unitCost: 145,
    co2PerUnit: 1.8,
    recyclableRate: 95,
    lotNumber: "LOT-2026-STL88",
    qualityStatus: "Onaylı",
    supplier: "EkoMetal A.Ş. (ISO 14001)",
    dailyUsage: 85,
    lastAudit: "2026-12-10"
  },
  {
    id: "SKU-1002",
    name: "Endüstriyel SKF Seramik Rulman",
    category: "Hammadde",
    unit: "adet",
    quantity: 180,
    minStock: 250,
    unitCost: 420,
    co2PerUnit: 3.4,
    recyclableRate: 70,
    lotNumber: "LOT-2026-BRG14",
    qualityStatus: "Onaylı",
    supplier: "NordicMotion Ltd.",
    dailyUsage: 35,
    lastAudit: "2026-12-11"
  },
  {
    id: "SKU-1003",
    name: "Polipropilen Granül (Birincil)",
    category: "Hammadde",
    unit: "kg",
    quantity: 620,
    minStock: 400,
    unitCost: 68,
    co2PerUnit: 6.2,
    recyclableRate: 40,
    lotNumber: "LOT-2026-PPL09",
    qualityStatus: "Karantina",
    supplier: "PetroKimya San.",
    dailyUsage: 60,
    lastAudit: "2026-12-12"
  },
  {
    id: "SKU-2001",
    name: "Yüksek Verimli Pompa Gövdesi (CNC İşlenmiş)",
    category: "Yarı Mamul",
    unit: "adet",
    quantity: 95,
    minStock: 40,
    unitCost: 1250,
    co2PerUnit: 9.5,
    recyclableRate: 90,
    lotNumber: "LOT-2026-SMP41",
    qualityStatus: "Onaylı",
    supplier: "İç Üretim - Hat B",
    dailyUsage: 12,
    lastAudit: "2026-12-11"
  },
  {
    id: "SKU-3001",
    name: "EcoFlow Endüstriyel Su Pompası (IE5 Motor)",
    category: "Mamul",
    unit: "adet",
    quantity: 42,
    minStock: 20,
    unitCost: 4850,
    co2PerUnit: 24.5,
    recyclableRate: 88,
    lotNumber: "DPP-2026-FIN01",
    qualityStatus: "Onaylı",
    supplier: "Ana Montaj Hattı",
    dailyUsage: 5,
    lastAudit: "2026-12-12",
    traceability: ["LOT-2026-STL88", "LOT-2026-BRG14", "LOT-2026-SMP41"]
  }
];

export const BOM_RECIPES = [
  {
    id: "BOM-01",
    productSku: "SKU-3001",
    productName: "EcoFlow Endüstriyel Su Pompası (IE5 Motor)",
    energyKwhPerUnit: 14.5,
    waterLiterPerUnit: 32,
    cbamLimitCo2: 30.0,
    materials: [
      { sku: "SKU-1001", name: "304 Paslanmaz Çelik Sac", qtyPerUnit: 8 },
      { sku: "SKU-1002", name: "Endüstriyel SKF Seramik Rulman", qtyPerUnit: 2 },
      { sku: "SKU-2001", name: "Yüksek Verimli Pompa Gövdesi", qtyPerUnit: 1 }
    ]
  }
];

export const INITIAL_WASTE_POOL = [
  {
    id: "WST-01",
    date: "2026-12-11",
    materialName: "304 Paslanmaz Çelik Talaş Firesi",
    quantity: 45,
    unit: "kg",
    recoveryType: "Geri Dönüştürülebilir",
    sdgTag: "SDG 12.5"
  },
  {
    id: "WST-02",
    date: "2026-12-12",
    materialName: "Hatalı Polipropilen Enjeksiyon Parçası",
    quantity: 12,
    unit: "kg",
    recoveryType: "Yeniden İşlenebilir",
    sdgTag: "SDG 12.2"
  }
];

export const INITIAL_LOGS = [
  {
    id: "LOG-101",
    timestamp: "12.12.2026 09:15",
    role: "Kalite Kontrol Mühendisi",
    action: "KARANTİNA GİRİŞİ",
    detail: "LOT-2026-PPL09 (Polipropilen Granül - 620 kg) numune analizi için karantinaya alındı.",
    sdgImpact: "SDG 12"
  },
  {
    id: "LOG-102",
    timestamp: "12.12.2026 11:40",
    role: "Fabrika Müdürü",
    action: "AB CBAM DOĞRULAMA",
    detail: "EcoFlow Su Pompası (24.5 kg CO2e) AB Sınırda Karbon eşiği (30 kg) altında onaylandı.",
    sdgImpact: "SDG 13"
  }
];