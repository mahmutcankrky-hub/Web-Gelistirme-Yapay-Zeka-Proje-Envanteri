import React, { useState, useEffect, useMemo } from "react";
import {
  Factory, ShieldCheck, AlertTriangle, Leaf, Recycle, Zap, Droplets,
  Plus, Search, CheckCircle2, XCircle, Play, FileText, QrCode,
  Activity, Layers, ArrowRight, Download, Command,
  Sliders, Flame, RefreshCw, Award
} from "lucide-react";
import {
  INITIAL_INVENTORY,
  BOM_RECIPES,
  INITIAL_WASTE_POOL,
  INITIAL_LOGS
} from "./data/initialData";

export default function App() {
  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem("ecocore_inventory_v1");
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [wastePool, setWastePool] = useState(() => {
    const saved = localStorage.getItem("ecocore_waste_v1");
    return saved ? JSON.parse(saved) : INITIAL_WASTE_POOL;
  });

  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem("ecocore_logs_v1");
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [currentRole, setCurrentRole] = useState("Fabrika Müdürü");
  const [activeTab, setActiveTab] = useState("digital-twin");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Tümü");
  const [onlyCritical, setOnlyCritical] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Hammadde",
    unit: "kg",
    quantity: 100,
    minStock: 50,
    unitCost: 100,
    co2PerUnit: 2.0,
    recyclableRate: 80,
    supplier: "Yerel Yeşil Tedarikçi (ISO 14001)"
  });

  const [productionQty, setProductionQty] = useState(10);
  const [productionFeedback, setProductionFeedback] = useState(null);
  const [selectedPassportItem, setSelectedPassportItem] = useState(null);

  const [simRecycledRate, setSimRecycledRate] = useState(25);
  const [simSolarEnergy, setSimSolarEnergy] = useState(30);
  const [simScrapReduction, setSimScrapReduction] = useState(15);

  const [activeCrisis, setActiveCrisis] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");

  useEffect(() => {
    localStorage.setItem("ecocore_inventory_v1", JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem("ecocore_waste_v1", JSON.stringify(wastePool));
  }, [wastePool]);

  useEffect(() => {
    localStorage.setItem("ecocore_logs_v1", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addAuditLog = (action, detail, sdgImpact = "SDG 9") => {
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString("tr-TR")} ${now.toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    })}`;
    const entry = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      timestamp: formattedDate,
      role: currentRole,
      action,
      detail,
      sdgImpact
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const metrics = useMemo(() => {
    const totalValue = inventory.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
    const criticalItems = inventory.filter((item) => item.quantity <= item.minStock);
    const quarantineItems = inventory.filter((item) => item.qualityStatus === "Karantina");
    const totalCo2 = inventory.reduce((sum, item) => sum + item.quantity * item.co2PerUnit, 0);
    const avgRecyclable =
      inventory.reduce((sum, item) => sum + item.recyclableRate, 0) / (inventory.length || 1);

    const totalWaste = wastePool.reduce((sum, w) => sum + w.quantity, 0);
    const recoveredWaste = wastePool
      .filter((w) => w.recoveryType !== "Bertaraf")
      .reduce((sum, w) => sum + w.quantity, 0);
    const circularityRate = totalWaste > 0 ? Math.round((recoveredWaste / totalWaste) * 100) : 100;

    const lowCarbonBonus = totalCo2 < 12000 ? 35 : 20;
    const circularBonus = Math.round((circularityRate / 100) * 35);
    const qualityPenalty = quarantineItems.length * 4 + criticalItems.length * 5;
    const rawSdgScore = Math.min(100, Math.max(35, lowCarbonBonus + circularBonus + Math.round(avgRecyclable * 0.3) - qualityPenalty));

    const sdgGrade =
      rawSdgScore >= 85 ? "A+ (Yeşil Lider)" : rawSdgScore >= 70 ? "A (AB Uyumlu)" : rawSdgScore >= 55 ? "B (Geliştirilmeli)" : "C (Kritik Risk)";

    return {
      totalValue,
      criticalItems,
      quarantineItems,
      totalCo2: Math.round(totalCo2),
      circularityRate,
      sdgScore: rawSdgScore,
      sdgGrade
    };
  }, [inventory, wastePool]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.lotNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = categoryFilter === "Tümü" || item.category === categoryFilter;
      const matchesCrit = !onlyCritical || item.quantity <= item.minStock;
      return matchesSearch && matchesCat && matchesCrit;
    });
  }, [inventory, searchTerm, categoryFilter, onlyCritical]);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    const generatedSku = `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
    const generatedLot = `LOT-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const created = {
      ...newItem,
      id: generatedSku,
      lotNumber: generatedLot,
      qualityStatus: "Karantina",
      dailyUsage: Math.max(5, Math.round(newItem.quantity / 15)),
      lastAudit: new Date().toISOString().split("T")[0]
    };

    setInventory((prev) => [created, ...prev]);
    addAuditLog(
      "YENİ MAL KABUL (KARANTİNA)",
      `${created.id} (${created.name}) - ${created.quantity} ${created.unit} depoya alındı, Kalite Kontrol onayı bekliyor.`,
      "SDG 12"
    );
    setNewItem({
      name: "",
      category: "Hammadde",
      unit: "kg",
      quantity: 100,
      minStock: 50,
      unitCost: 100,
      co2PerUnit: 2.0,
      recyclableRate: 80,
      supplier: "Yerel Yeşil Tedarikçi (ISO 14001)"
    });
    setShowAddModal(false);
  };

  const handleStockAdjustment = (id, delta, isScrap = false) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, item.quantity + delta);

        if (isScrap && delta < 0) {
          const scrapAmount = Math.abs(delta);
          setWastePool((wPrev) => [
            {
              id: `WST-${Date.now().toString().slice(-3)}`,
              date: new Date().toISOString().split("T")[0],
              materialName: `${item.name} (Üretim Firesi)`,
              quantity: scrapAmount,
              unit: item.unit,
              recoveryType: item.recyclableRate >= 70 ? "Geri Dönüştürülebilir" : "Yeniden İşlenebilir",
              sdgTag: "SDG 12.5"
            },
            ...wPrev
          ]);
          addAuditLog(
            "FİRE & DÖNGÜSEL HAVUZ AKTARIMI",
            `${item.name} kaleminden ${scrapAmount} ${item.unit} fire ayrıldı ve SDG 12 geri kazanım havuzuna işlendi.`,
            "SDG 12"
          );
        } else {
          addAuditLog(
            delta > 0 ? "STOK GİRİŞİ" : "ÜRETİME SEVK",
            `${item.name} (${item.lotNumber}) miktarı ${delta > 0 ? `+${delta}` : delta} ${item.unit} güncellendi.`,
            "SDG 9"
          );
        }

        return { ...item, quantity: nextQty, lastAudit: new Date().toISOString().split("T")[0] };
      })
    );
  };

  const handleQualityDecision = (id, decision) => {
    if (currentRole === "Depo Operatörü") {
      alert("Yetki Hatası: Depo Operatörü kalite kontrol karantinasını onaylayamaz! Lütfen sağ üstten 'Kalite Kontrol Mühendisi' veya 'Fabrika Müdürü' rolüne geçin.");
      return;
    }
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        addAuditLog(
          `KALİTE KARARI: ${decision.toUpperCase()}`,
          `${item.id} (${item.lotNumber}) partisi ${currentRole} tarafından '${decision}' olarak işaretlendi.`,
          "SDG 12"
        );
        return { ...item, qualityStatus: decision, lastAudit: new Date().toISOString().split("T")[0] };
      })
    );
  };

  const handleRunProduction = () => {
    const recipe = BOM_RECIPES[0];
    const qty = Number(productionQty);
    if (qty <= 0) return;

    const shortages = [];
    recipe.materials.forEach((req) => {
      const stockItem = inventory.find((i) => i.sku === req.sku || i.id === req.sku);
      const needed = req.qtyPerUnit * qty;
      if (!stockItem) {
        shortages.push(`${req.name} bulunamadı`);
      } else if (stockItem.qualityStatus !== "Onaylı") {
        shortages.push(`${stockItem.name} KARANTİNADA (Kalite onayı gerekli)`);
      } else if (stockItem.quantity < needed) {
        shortages.push(`${stockItem.name} yetersiz (Gereken: ${needed}, Mevcut: ${stockItem.quantity})`);
      }
    });

    if (shortages.length > 0) {
      setProductionFeedback({
        type: "error",
        title: "Üretim Emri Bloklandı (Stok / Kalite Engeli)",
        messages: shortages
      });
      return;
    }

    const usedLots = [];
    setInventory((prev) =>
      prev.map((item) => {
        const reqMat = recipe.materials.find((m) => m.sku === item.id);
        if (reqMat) {
          usedLots.push(item.lotNumber);
          return { ...item, quantity: item.quantity - reqMat.qtyPerUnit * qty };
        }
        if (item.id === recipe.productSku) {
          return {
            ...item,
            quantity: item.quantity + qty,
            lotNumber: `DPP-2026-${Math.floor(100 + Math.random() * 899)}`,
            traceability: usedLots.length > 0 ? usedLots : item.traceability
          };
        }
        return item;
      })
    );

    const totalEnergy = (recipe.energyKwhPerUnit * qty).toFixed(1);
    const totalWater = recipe.waterLiterPerUnit * qty;
    const totalCo2Emitted = (24.5 * qty).toFixed(1);

    addAuditLog(
      "BOM ÜRETİM EMRİ TAMAMLANDI",
      `${qty} adet ${recipe.productName} üretildi. Enerji: ${totalEnergy} kWh | Su: ${totalWater} L | Karbon: ${totalCo2Emitted} kg CO2e.`,
      "SDG 9 & 13"
    );

    setProductionFeedback({
      type: "success",
      title: `${qty} Adet Üretim Başarıyla Tamamlandı!`,
      messages: [
        `Hammaddeler stoktan otomatik düşüldü ve Dijital Ürün Pasaportu (DPP) güncellendi.`,
        `Çevresel Etki Bilançosu: ${totalCo2Emitted} kg CO₂e | ${totalEnergy} kWh Enerji | ${totalWater} Litre Su.`,
        `AB Sınırda Karbon (CBAM) Durumu: UYGUN (Birim emisyon 24.5 kg < 30.0 kg eşiği).`
      ]
    });
  };

  const handleExportCSV = () => {
    const headers = ["SKU", "Urun Adi", "Kategori", "Miktar", "Birim", "Min Stok", "Birim Maliyet", "CO2 (kg)", "Kalite Durumu", "Lot No"];
    const rows = inventory.map((i) => [
      i.id,
      `"${i.name}"`,
      i.category,
      i.quantity,
      i.unit,
      i.minStock,
      i.unitCost,
      i.co2PerUnit,
      i.qualityStatus,
      i.lotNumber
    ]);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EcoCore_MES_Denetim_Raporu_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addAuditLog("CSV DENETİM RAPORU İNDİRİLDİ", "Tüm stok ve karbon envanteri dışa aktarıldı.", "SDG 12");
  };

  const handleResetDemo = () => {
    setInventory(INITIAL_INVENTORY);
    setWastePool(INITIAL_WASTE_POOL);
    setLogs(INITIAL_LOGS);
    setActiveCrisis(null);
    setProductionFeedback(null);
  };

  const simulatedImpact = useMemo(() => {
    const co2SavedTons = ((metrics.totalCo2 * (simRecycledRate * 0.4 + simSolarEnergy * 0.5)) / 100000).toFixed(2);
    const financialSaving = Math.round(Number(co2SavedTons) * 85 * 38);
    const projectedSdg = Math.min(100, metrics.sdgScore + Math.round((simRecycledRate + simSolarEnergy + simScrapReduction) / 12));
    return { co2SavedTons, financialSaving, projectedSdg };
  }, [metrics, simRecycledRate, simSolarEnergy, simScrapReduction]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-3.5 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <Factory className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">EcoCore MES</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  SDG & Dijital İkiz v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400">Sürdürülebilir Üretim, Stok & Yeşil Mutabakat Denetim Platformu</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 rounded-lg transition"
            >
              <Command className="w-3.5 h-3.5 text-emerald-400" />
              <span>Hızlı Komut</span>
              <kbd className="px-1.5 py-0.5 text-[10px] bg-slate-900 rounded border border-slate-700 text-slate-400">⌘K</kbd>
            </button>

            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span className="text-xs text-slate-400">Aktif Rol:</span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                <option value="Fabrika Müdürü" className="bg-slate-900">Fabrika Müdürü (Tam Yetki)</option>
                <option value="Kalite Kontrol Mühendisi" className="bg-slate-900">Kalite Kontrol Mühendisi</option>
                <option value="Depo Operatörü" className="bg-slate-900">Depo Operatörü</option>
              </select>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition"
              title="Resmi Denetim Raporunu Yazdır / PDF Kaydet"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>Denetim Raporu</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Canlı SDG Denetim Skoru</span>
              <Award className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.sdgScore}</span>
              <span className="text-sm text-slate-400">/ 100</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                {metrics.sdgGrade}
              </span>
              <span className="text-[11px] text-slate-400">SDG 9 • 12 • 13</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Envanter Karbon Yükü</span>
              <Leaf className="w-5 h-5 text-teal-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.totalCo2.toLocaleString("tr-TR")}</span>
              <span className="text-xs text-slate-400">kg CO₂e</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-teal-400">
              <Recycle className="w-3.5 h-3.5" />
              <span>Döngüsel Atık Kazanımı: %{metrics.circularityRate}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Denetim & Risk Durumu</span>
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-4">
              <div>
                <span className="text-3xl font-extrabold text-rose-400">{metrics.criticalItems.length}</span>
                <span className="text-xs text-slate-400 ml-1">Kritik Stok</span>
              </div>
              <div className="h-6 w-px bg-slate-800" />
              <div>
                <span className="text-3xl font-extrabold text-amber-400">{metrics.quarantineItems.length}</span>
                <span className="text-xs text-slate-400 ml-1">Karantina</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {metrics.criticalItems.length > 0
                ? `Acil sipariş: ${metrics.criticalItems[0].name}`
                : "Tüm güvenlik stokları optimum seviyede"}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Toplam Stok Değeri</span>
              <Activity className="w-5 h-5 text-sky-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              {currentRole === "Depo Operatörü" ? (
                <span className="text-lg font-bold text-slate-500">Yetki Kısıtlı (Gizli)</span>
              ) : (
                <span className="text-3xl font-extrabold text-white">
                  ₺{metrics.totalValue.toLocaleString("tr-TR")}
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Aktif {inventory.length} SKU • AB CBAM İhracat Uygun
            </p>
          </div>
        </section>

        <nav className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-2 rounded-xl border border-slate-800 no-print">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "digital-twin", label: "1. Canlı Dijital İkiz & Kriz Testi", icon: Factory },
              { id: "inventory", label: "2. Stok, Lot & Kalite Kontrol", icon: Layers },
              { id: "production", label: "3. BOM Üretim & Karbon Hesabı", icon: Zap },
              { id: "sdg-simulator", label: "4. SDG What-If Simülatörü", icon: Sliders },
              { id: "audit", label: `5. Denetim İzi (${logs.length})`, icon: ShieldCheck }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg border border-slate-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel / CSV İndir</span>
            </button>
            <button
              onClick={handleResetDemo}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg border border-slate-700"
              title="Varsayılan Demo Verilerine Dön"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>

        {activeTab === "digital-twin" && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    Canlı Tesis Topolojisi & Malzeme-Karbon Akış Haritası
                  </h2>
                  <p className="text-xs text-slate-400">
                    İstasyonların üzerine tıklayarak ilgili birimin operasyonel ve SDG denetim ekranına geçiş yapabilirsiniz.
                  </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  ISO 14001 & AB Yeşil Mutabakat İzleme Aktif
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
                <div
                  onClick={() => setActiveTab("inventory")}
                  className={`cursor-pointer rounded-xl p-4 border-2 transition hover:scale-[1.02] ${
                    metrics.quarantineItems.length > 0
                      ? "bg-amber-950/20 border-amber-500/60"
                      : "bg-slate-950 border-slate-800 hover:border-emerald-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase text-amber-400">İstasyon 01</span>
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Mal Kabul & Kalite Karantina</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Hammadde girişi, Lot kayıt ve ISO numune test alanı.
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Onay Bekleyen:</span>
                    <span className="font-bold text-amber-400">{metrics.quarantineItems.length} Parti</span>
                  </div>
                </div>

                <div
                  onClick={() => {
                    setOnlyCritical(true);
                    setActiveTab("inventory");
                  }}
                  className={`cursor-pointer rounded-xl p-4 border-2 transition hover:scale-[1.02] ${
                    metrics.criticalItems.length > 0
                      ? "bg-rose-950/20 border-rose-500/60"
                      : "bg-slate-950 border-slate-800 hover:border-emerald-500/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase text-rose-400">İstasyon 02</span>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Hammadde & Yarı Mamul Deposu</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Güvenlik stoğu, günlük tüketim hızı ve Scope 3 emisyon takibi.
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Kritik Seviye:</span>
                    <span className="font-bold text-rose-400">{metrics.criticalItems.length} SKU</span>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("production")}
                  className="cursor-pointer rounded-xl p-4 border-2 bg-sky-950/20 border-sky-500/50 transition hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase text-sky-400">İstasyon 03 • SDG 9</span>
                    <Zap className="w-4 h-4 text-sky-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">BOM Üretim & Montaj Hattı</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Otomatik reçete düşümü, kWh enerji ve su tüketimi denetimi.
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Hat Verimliliği:</span>
                    <span className="font-bold text-sky-400">%94.2 Aktif</span>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("sdg-simulator")}
                  className="cursor-pointer rounded-xl p-4 border-2 bg-emerald-950/20 border-emerald-500/50 transition hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase text-emerald-400">İstasyon 04 • SDG 12-13</span>
                    <Recycle className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-sm text-white">Döngüsel Atık & AB DPP Sevkiyat</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Fire geri kazanım havuzu ve Dijital Ürün Pasaportu (QR) çıkışı.
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Geri Kazanım:</span>
                    <span className="font-bold text-emerald-400">%{metrics.circularityRate}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <h2 className="text-base font-bold text-white">Tedarik Zinciri & İklim Krizi Stres Testi</h2>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Fabrikanın dış şoklara karşı dayanıklılığını (Survival Days & SDG Direnci) tek tıkla test edin:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() =>
                    setActiveCrisis({
                      title: "Senaryo A: Ana Tedarikçi Lojistik Kesintisi (14 Gün Sevkiyat Yok)",
                      survivalDays: 5,
                      bottleneck: "Endüstriyel SKF Seramik Rulman (Mevcut: 180 adet, Günlük tüketim: 35 adet)",
                      recommendation: "Acil durum güvenlik stoğu 5. günde tükenecek. Yerel alternatif tedarikçiden 350 adet hızlandırılmış sipariş açılmalı."
                    })
                  }
                  className="text-left p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-orange-500/50 transition"
                >
                  <span className="text-xs font-bold text-orange-400">Kriz Testi #1</span>
                  <p className="text-sm font-semibold text-white mt-1">14 Günlük Hammadde Tedarik Kesintisi</p>
                </button>

                <button
                  onClick={() =>
                    setActiveCrisis({
                      title: "Senaryo B: AB Sınırda Karbon Vergisi (CBAM) %40 Artış Şoku",
                      survivalDays: 30,
                      bottleneck: "Polipropilen Granül (6.2 kg CO2e/kg yüksek emisyon katsayısı)",
                      recommendation: "Birincil Polipropilen yerine %80 geri dönüştürülmüş polimer kullanımıyla yıllık €14.200 karbon vergisi tasarrufu sağlanabilir (SDG 13)."
                    })
                  }
                  className="text-left p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-orange-500/50 transition"
                >
                  <span className="text-xs font-bold text-amber-400">Kriz Testi #2</span>
                  <p className="text-sm font-semibold text-white mt-1">AB Karbon Vergisi & Emisyon Kotası Şoku</p>
                </button>

                <button
                  onClick={() =>
                    setActiveCrisis({
                      title: "Senaryo C: Hammadde Partisinde %15 Kalite Bozulması (Toplu Karantina)",
                      survivalDays: 8,
                      bottleneck: "Polipropilen Granül (LOT-2026-PPL09) halihazırda karantinada",
                      recommendation: "Karantinadaki 620 kg parti reddedilirse üretim hattı 8 gün içinde durur. CAPA kök neden analizi başlatılmalı (SDG 12)."
                    })
                  }
                  className="text-left p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-orange-500/50 transition"
                >
                  <span className="text-xs font-bold text-rose-400">Kriz Testi #3</span>
                  <p className="text-sm font-semibold text-white mt-1">Toplu Lot Karantinası & Fire Artışı</p>
                </button>
              </div>

              {activeCrisis && (
                <div className="mt-4 p-4 rounded-xl bg-orange-950/30 border border-orange-500/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-orange-300">{activeCrisis.title}</h4>
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Tahmini Dayanma Süresi: {activeCrisis.survivalDays} Gün
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    <strong>İlk Darboğaz:</strong> {activeCrisis.bottleneck}
                  </p>
                  <p className="text-xs text-emerald-300">
                    <strong>AI Denetçi Aksiyon Planı:</strong> {activeCrisis.recommendation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white">Endüstriyel Stok, Lot & Kalite Denetim Envanteri</h2>
                <p className="text-xs text-slate-400">
                  Yeni giren malzemeler otomatik Karantina statüsünde açılır; Kalite Mühendisi onayı olmadan üretime sokulamaz.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Mal Kabul / Stok Ekle</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="SKU, Ürün Adı veya Lot No ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["Tümü", "Hammadde", "Yarı Mamul", "Mamul"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      categoryFilter === cat
                        ? "bg-slate-800 text-white border-emerald-500"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                <input
                  type="checkbox"
                  checked={onlyCritical}
                  onChange={(e) => setOnlyCritical(e.target.checked)}
                  className="accent-rose-500"
                />
                <span>Sadece Kritik Stoklar</span>
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                    <th className="py-3 px-3">SKU & Lot Künyesi</th>
                    <th className="py-3 px-3">Malzeme & Kategori</th>
                    <th className="py-3 px-3">Mevcut Stok / Tükenme</th>
                    <th className="py-3 px-3">Karbon & SDG</th>
                    <th className="py-3 px-3">Kalite Durumu</th>
                    <th className="py-3 px-3 text-right">Denetim & İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-xs">
                  {filteredInventory.map((item) => {
                    const isCritical = item.quantity <= item.minStock;
                    const runwayDays = Math.round(item.quantity / (item.dailyUsage || 1));

                    return (
                      <tr key={item.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-white">{item.id}</div>
                          <div className="text-[11px] font-mono text-slate-400">{item.lotNumber}</div>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-slate-100">{item.name}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300">
                              {item.category}
                            </span>
                            <span className="text-[11px] text-slate-500">{item.supplier}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-sm ${isCritical ? "text-rose-400" : "text-white"}`}>
                              {item.quantity} {item.unit}
                            </span>
                            {isCritical && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                KRİTİK (Min: {item.minStock})
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Tahmini Süre: <strong className={runwayDays <= 7 ? "text-amber-400" : "text-slate-300"}>~{runwayDays} Gün</strong>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                item.co2PerUnit <= 3.5
                                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                  : "bg-orange-500/15 text-orange-400 border border-orange-500/30"
                              }`}
                            >
                              {item.co2PerUnit} kg CO₂e/{item.unit}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            Geri Dönüşüm: %{item.recyclableRate}
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          {item.qualityStatus === "Onaylı" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Onaylı
                            </span>
                          )}
                          {item.qualityStatus === "Karantina" && (
                            <div className="space-y-1.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400">
                                <AlertTriangle className="w-3.5 h-3.5" /> Karantina
                              </span>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleQualityDecision(item.id, "Onaylı")}
                                  className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold"
                                >
                                  Onayla
                                </button>
                                <button
                                  onClick={() => handleQualityDecision(item.id, "Ret")}
                                  className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold"
                                >
                                  Reddet
                                </button>
                              </div>
                            </div>
                          )}
                          {item.qualityStatus === "Ret" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-400">
                              <XCircle className="w-3.5 h-3.5" /> Uygunsuz (Ret)
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleStockAdjustment(item.id, 50, false)}
                              className="px-2 py-1 bg-slate-800 hover:bg-emerald-600/30 text-emerald-400 rounded border border-slate-700 font-bold"
                              title="Stok Girişi (+50)"
                            >
                              +50
                            </button>
                            <button
                              onClick={() => handleStockAdjustment(item.id, -20, false)}
                              className="px-2 py-1 bg-slate-800 hover:bg-sky-600/30 text-sky-400 rounded border border-slate-700 font-bold"
                              title="Üretime Sevk (-20)"
                            >
                              -20
                            </button>
                            <button
                              onClick={() => handleStockAdjustment(item.id, -10, true)}
                              className="px-2 py-1 bg-slate-800 hover:bg-amber-600/30 text-amber-400 rounded border border-slate-700"
                              title="Fire Ayır ve Geri Dönüşüm Havuzuna Gönder (-10)"
                            >
                              Fire
                            </button>
                            <button
                              onClick={() => setSelectedPassportItem(item)}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                              title="Dijital Ürün Pasaportu (DPP) & QR Etiket"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "production" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 uppercase">Ürün Ağacı (BOM) Reçetesi</span>
                  <h2 className="text-lg font-bold text-white mt-0.5">{BOM_RECIPES[0].productName}</h2>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  AB CBAM Eşiği: &lt; {BOM_RECIPES[0].cbamLimitCo2} kg CO₂e
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Zap className="w-4 h-4 text-amber-400" /> Enerji Tüketimi
                  </div>
                  <div className="text-lg font-bold text-white mt-1">{BOM_RECIPES[0].energyKwhPerUnit} kWh / adet</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Droplets className="w-4 h-4 text-sky-400" /> Su Ayak İzi (SDG 6)
                  </div>
                  <div className="text-lg font-bold text-white mt-1">{BOM_RECIPES[0].waterLiterPerUnit} Litre / adet</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Leaf className="w-4 h-4 text-emerald-400" /> Birim Karbon
                  </div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">24.5 kg CO₂e</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase text-slate-400 mb-2.5">1 Adet Mamul İçin Gerekli Bileşenler:</h3>
                <div className="space-y-2">
                  {BOM_RECIPES[0].materials.map((mat) => {
                    const currentStock = inventory.find((i) => i.id === mat.sku);
                    const totalNeeded = mat.qtyPerUnit * productionQty;
                    const enough = currentStock && currentStock.quantity >= totalNeeded && currentStock.qualityStatus === "Onaylı";
                    return (
                      <div key={mat.sku} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <div>
                          <span className="font-bold text-white">{mat.name}</span>
                          <span className="text-slate-400 ml-2">({mat.qtyPerUnit} {currentStock?.unit}/adet)</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-400">
                            Gereken: <strong className="text-white">{totalNeeded}</strong> / Mevcut: <strong>{currentStock?.quantity ?? 0}</strong>
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${enough ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}>
                            {enough ? "HAZIR" : "YETERSİZ / KARANTİNA"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white">Yeni Üretim Emri Başlat</h3>
                <p className="text-xs text-slate-400">
                  Üretim başlatıldığında hammaddeler stoktan otomatik düşülür, mamul lotuna işlenir ve çevresel ayak izi denetlenir.
                </p>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Üretilecek Mamul Adedi:</label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={productionQty}
                    onChange={(e) => setProductionQty(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tahmini Karbon Salınımı:</span>
                    <span className="font-bold text-amber-400">{(productionQty * 24.5).toFixed(1)} kg CO₂e</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tahmini Enerji Yükü:</span>
                    <span className="font-bold text-white">{(productionQty * 14.5).toFixed(1)} kWh</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Su Tüketimi:</span>
                    <span className="font-bold text-sky-400">{productionQty * 32} Litre</span>
                  </div>
                </div>

                <button
                  onClick={handleRunProduction}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition"
                >
                  <Play className="w-4 h-4" />
                  <span>Üretim Emrini Onayla ve Başlat</span>
                </button>
              </div>

              {productionFeedback && (
                <div
                  className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                    productionFeedback.type === "success"
                      ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-200"
                      : "bg-rose-950/40 border-rose-500/40 text-rose-200"
                  }`}
                >
                  <div className="font-bold">{productionFeedback.title}</div>
                  <ul className="list-disc pl-4 space-y-1">
                    {productionFeedback.messages.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "sdg-simulator" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase">Karar Destek Sistemi (DSS)</span>
                <h2 className="text-base font-bold text-white mt-0.5">"What-If" Karbon & SDG Dönüşüm Simülatörü</h2>
                <p className="text-xs text-slate-400">
                  Parametreleri değiştirerek fabrikanın AB Karbon Kredisi kazancını ve SDG Uyumluluk Skorunu simüle edin.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">Geri Dönüştürülmüş Hammadde Kullanım Artışı (SDG 12)</span>
                    <span className="font-bold text-emerald-400">+%{simRecycledRate}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="80"
                    value={simRecycledRate}
                    onChange={(e) => setSimRecycledRate(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">Çatı GES / Yenilenebilir Enerji Payı (SDG 7 & 13)</span>
                    <span className="font-bold text-amber-400">%{simSolarEnergy}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={simSolarEnergy}
                    onChange={(e) => setSimSolarEnergy(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">Üretim Hattı Fire Azaltma Hedefi (SDG 9)</span>
                    <span className="font-bold text-sky-400">-%{simScrapReduction}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={simScrapReduction}
                    onChange={(e) => setSimScrapReduction(Number(e.target.value))}
                    className="w-full accent-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                  <span className="text-[11px] text-emerald-300">Hedef SDG Skoru</span>
                  <div className="text-2xl font-extrabold text-white mt-1">{simulatedImpact.projectedSdg}/100</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Yıllık CO₂ Tasarrufu</span>
                  <div className="text-2xl font-extrabold text-teal-400 mt-1">{simulatedImpact.co2SavedTons} Ton</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Karbon Kredisi Kazancı</span>
                  <div className="text-2xl font-extrabold text-amber-400 mt-1">₺{simulatedImpact.financialSaving.toLocaleString("tr-TR")}</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-teal-400 uppercase">SDG 12.5 Döngüsel Ekonomi</span>
                  <h2 className="text-base font-bold text-white mt-0.5">Üretim Firesi & Geri Kazanım Havuzu</h2>
                </div>
                <Recycle className="w-5 h-5 text-teal-400" />
              </div>

              <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                {wastePool.map((w) => (
                  <div key={w.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white">{w.materialName}</div>
                      <div className="text-slate-400 mt-0.5">Tarih: {w.date} • Etiket: {w.sdgTag}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-teal-400">{w.quantity} {w.unit}</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-teal-500/15 text-teal-300">
                        {w.recoveryType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Kurumsal Denetim İzi (ISO & SDG Audit Trail)</h2>
                <p className="text-xs text-slate-400">
                  Sistemde yapılan tüm mal kabul, kalite onay, üretim ve fire işlemleri zaman damgası ve kullanıcı rolüyle kayıt altındadır.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {logs.map((log) => (
                <div key={log.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-500">{log.timestamp}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-400">
                        {log.role}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400">
                        {log.action}
                      </span>
                    </div>
                    <p className="text-slate-200">{log.detail}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900 text-teal-400 border border-slate-800">
                    {log.sdgImpact}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Yeni Stok / Mal Kabul Kaydı</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Malzeme / Ürün Adı *</label>
                <input
                  required
                  type="text"
                  placeholder="Örn: 6061 Alüminyum Profil"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Kategori</label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="Hammadde">Hammadde</option>
                    <option value="Yarı Mamul">Yarı Mamul</option>
                    <option value="Mamul">Mamul</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Birim</label>
                  <select
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="kg">kg</option>
                    <option value="adet">adet</option>
                    <option value="litre">litre</option>
                    <option value="metre">metre</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Giriş Miktarı</label>
                  <input
                    type="number"
                    min="1"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Min. Güvenlik Stoğu</label>
                  <input
                    type="number"
                    min="1"
                    value={newItem.minStock}
                    onChange={(e) => setNewItem({ ...newItem, minStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Birim Maliyet (₺)</label>
                  <input
                    type="number"
                    min="1"
                    value={newItem.unitCost}
                    onChange={(e) => setNewItem({ ...newItem, unitCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Karbon Ayak İzi (kg CO₂e/birim)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={newItem.co2PerUnit}
                    onChange={(e) => setNewItem({ ...newItem, co2PerUnit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Geri Dönüşüm Oranı (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newItem.recyclableRate}
                    onChange={(e) => setNewItem({ ...newItem, recyclableRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Tedarikçi & Çevre Sertifikası</label>
                <input
                  type="text"
                  value={newItem.supplier}
                  onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Karantinaya Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedPassportItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-6 h-6 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                    AB Dijital Ürün Pasaportu (DPP)
                  </h3>
                  <p className="text-[11px] text-slate-500">EcoCore MES Doğrulanmış Raf & İzlenebilirlik Etiketi</p>
                </div>
              </div>
              <button onClick={() => setSelectedPassportItem(null)} className="text-slate-400 hover:text-slate-700">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-100 flex justify-between items-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Ürün / Malzeme</div>
                  <div className="font-bold text-sm text-slate-900">{selectedPassportItem.name}</div>
                  <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                    SKU: {selectedPassportItem.id} • {selectedPassportItem.lotNumber}
                  </div>
                </div>
                <div className="w-14 h-14 bg-slate-900 text-white rounded-lg flex flex-col items-center justify-center text-[9px] font-mono">
                  <QrCode className="w-8 h-8 text-emerald-400" />
                  <span>VERIFIED</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Karbon Ayak İzi</span>
                  <strong className="text-emerald-700">{selectedPassportItem.co2PerUnit} kg CO₂e / {selectedPassportItem.unit}</strong>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Döngüsel Geri Dönüşüm</span>
                  <strong className="text-teal-700">%{selectedPassportItem.recyclableRate} Geri Kazanılabilir</strong>
                </div>
              </div>

              {selectedPassportItem.traceability && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[11px] font-bold text-emerald-900 mb-1">
                    Üretim Lot Soy Ağacı (Geriye Dönük İzlenebilirlik):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPassportItem.traceability.map((lot) => (
                      <span key={lot} className="px-2 py-0.5 rounded bg-white border border-emerald-300 font-mono text-[11px] text-emerald-800">
                        {lot}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Raf Etiketi Yazdır
              </button>
              <button
                onClick={() => setSelectedPassportItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {commandOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="p-3 border-b border-slate-800 flex items-center gap-2">
              <Command className="w-4 h-4 text-emerald-400" />
              <input
                autoFocus
                type="text"
                placeholder="Gitmek istediğiniz modülü veya aksiyonu yazın..."
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-white focus:outline-none"
              />
              <button onClick={() => setCommandOpen(false)} className="text-xs text-slate-400">ESC</button>
            </div>
            <div className="p-2 space-y-1 text-xs">
              {[
                { label: "Dijital İkiz & Kriz Stres Testine Git", action: () => setActiveTab("digital-twin") },
                { label: "Kritik Stokları Filtrele ve Göster", action: () => { setOnlyCritical(true); setActiveTab("inventory"); } },
                { label: "Yeni Mal Kabul / Stok Ekleme Penceresini Aç", action: () => setShowAddModal(true) },
                { label: "BOM Üretim Emri & Karbon Hesabına Git", action: () => setActiveTab("production") },
                { label: "SDG What-If Simülatörünü Aç", action: () => setActiveTab("sdg-simulator") },
                { label: "Excel / CSV Denetim Raporu İndir", action: handleExportCSV }
              ]
                .filter((cmd) => cmd.label.toLowerCase().includes(commandQuery.toLowerCase()))
                .map((cmd, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      cmd.action();
                      setCommandOpen(false);
                      setCommandQuery("");
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-between"
                  >
                    <span>{cmd.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}