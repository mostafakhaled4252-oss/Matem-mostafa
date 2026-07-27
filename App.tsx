import { useState, useCallback } from "react";

// ─────────────────────────────────────────────
//  إعدادات Telegram Bot الثابتة
// ─────────────────────────────────────────────
const TELEGRAM_TOKEN = "8180330448:AAH9q1CqfmFG3VFMvZxxBdM88Q5fxqiY4DE";
const TELEGRAM_CHAT_ID = "7779722645";

// ─────────────────────────────────────────────
//  بيانات قائمة الطعام
// ─────────────────────────────────────────────
interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  emoji: string;
  category: string;
  badge?: string;
}

const MENU_ITEMS: MenuItem[] = [
  // 🍕 بيتزا
  {
    id: "pizza-margherita",
    name: "بيتزا مارغريتا",
    description: "صلصة طماطم، جبن موزاريلا، ريحان طازج",
    price: "٢٥ ريال",
    emoji: "🍕",
    category: "بيتزا",
    badge: "الأكثر طلباً",
  },
  {
    id: "pizza-special",
    name: "بيتزا سبيشال",
    description: "دجاج، فلفل، بصل، زيتون، جبن مزدوج",
    price: "٣٥ ريال",
    emoji: "🍕",
    category: "بيتزا",
  },
  {
    id: "pizza-pepperoni",
    name: "بيتزا بيبروني",
    description: "شرائح بيبروني مع جبن موزاريلا سائل",
    price: "٣٠ ريال",
    emoji: "🍕",
    category: "بيتزا",
  },

  // 🍔 برجر
  {
    id: "burger-classic",
    name: "برجر كلاسيك",
    description: "لحم بقري، خس، طماطم، جبن شيدر، صوص خاص",
    price: "٢٨ ريال",
    emoji: "🍔",
    category: "برجر",
    badge: "🔥 جديد",
  },
  {
    id: "burger-double",
    name: "دبل برجر",
    description: "قرصان لحم بقري، بيض مقلي، جبن مزدوج",
    price: "٤٢ ريال",
    emoji: "🍔",
    category: "برجر",
  },
  {
    id: "burger-crispy",
    name: "كريسبي تشيكن برجر",
    description: "دجاج مقرمش، كول سلو، صوص حار",
    price: "٣٢ ريال",
    emoji: "🍗",
    category: "برجر",
  },

  // 🌯 شاورما
  {
    id: "shawarma-chicken",
    name: "شاورما دجاج",
    description: "دجاج متبل، ثوم، خضار طازجة، طحينة",
    price: "٢٠ ريال",
    emoji: "🌯",
    category: "شاورما",
    badge: "الأفضل",
  },
  {
    id: "shawarma-meat",
    name: "شاورما لحم",
    description: "لحم بقري حجازي، بصل، بهارات خاصة",
    price: "٢٥ ريال",
    emoji: "🌯",
    category: "شاورما",
  },
  {
    id: "shawarma-mix",
    name: "شاورما مكسة",
    description: "مزيج دجاج ولحم مع صوصات متنوعة",
    price: "٣٠ ريال",
    emoji: "🌯",
    category: "شاورما",
  },

  // 🍟 وجبات سريعة
  {
    id: "fries-large",
    name: "بطاطس مقلية كبيرة",
    description: "بطاطس طازجة مقرمشة مع صوص كيتشب",
    price: "١٢ ريال",
    emoji: "🍟",
    category: "وجبات سريعة",
  },
  {
    id: "nuggets",
    name: "نجتس دجاج ١٢ قطعة",
    description: "قطع دجاج مقرمشة مع صوص ديب",
    price: "٢٢ ريال",
    emoji: "🍗",
    category: "وجبات سريعة",
    badge: "🔥 حار",
  },
  {
    id: "hotdog",
    name: "هوت دوق",
    description: "نقانق، مخلل، خردل، كيتشب",
    price: "١٨ ريال",
    emoji: "🌭",
    category: "وجبات سريعة",
  },

  // 🥗 سلطات
  {
    id: "salad-caesar",
    name: "سلطة سيزر",
    description: "خس روماني، دجاج مشوي، كروتون، جبن بارميزان",
    price: "١٨ ريال",
    emoji: "🥗",
    category: "سلطات",
  },
  {
    id: "salad-greek",
    name: "سلطة يونانية",
    description: "خضار طازجة، زيتون، جبن فيتا، زيت زيتون",
    price: "١٦ ريال",
    emoji: "🥗",
    category: "سلطات",
  },

  // 🍰 حلويات
  {
    id: "cheesecake",
    name: "تشيز كيك",
    description: "تشيز كيك نيويورك مع صوص التوت",
    price: "٢٢ ريال",
    emoji: "🍰",
    category: "حلويات",
    badge: "💝 مميز",
  },
  {
    id: "brownie",
    name: "براوني بالشوكولاتة",
    description: "براوني ساخن مع آيس كريم فانيليا",
    price: "٢٠ ريال",
    emoji: "🍫",
    category: "حلويات",
  },

  // 🥤 مشروبات
  {
    id: "pepsi",
    name: "بيبسي",
    description: "مشروب غازي بارد",
    price: "٧ ريال",
    emoji: "🥤",
    category: "مشروبات",
  },
  {
    id: "juice-orange",
    name: "عصير برتقال طازج",
    description: "عصير طبيعي ١٠٠٪ طازج",
    price: "١٥ ريال",
    emoji: "🍊",
    category: "مشروبات",
    badge: "طازج",
  },
  {
    id: "juice-mango",
    name: "عصير مانجو",
    description: "مانجو طبيعية مع قليل من الحليب",
    price: "١٨ ريال",
    emoji: "🥭",
    category: "مشروبات",
  },
  {
    id: "coffee",
    name: "قهوة عربية",
    description: "قهوة عربية أصيلة بالهيل والزعفران",
    price: "١٢ ريال",
    emoji: "☕",
    category: "مشروبات",
  },
  {
    id: "water",
    name: "مياه معدنية",
    description: "زجاجة مياه ٥٠٠ مل",
    price: "٣ ريال",
    emoji: "💧",
    category: "مشروبات",
  },
];

const CATEGORIES = [
  { name: "الكل", emoji: "🍽️" },
  { name: "بيتزا", emoji: "🍕" },
  { name: "برجر", emoji: "🍔" },
  { name: "شاورما", emoji: "🌯" },
  { name: "وجبات سريعة", emoji: "🍟" },
  { name: "سلطات", emoji: "🥗" },
  { name: "حلويات", emoji: "🍰" },
  { name: "مشروبات", emoji: "🥤" },
];

// ─────────────────────────────────────────────
//  المكون الرئيسي
// ─────────────────────────────────────────────
export default function App() {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // تصفية العناصر حسب الفئة
  const filteredItems =
    activeCategory === "الكل"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  // تبديل حالة التحديد
  const toggleItem = useCallback((id: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // إرسال الطلب عبر Telegram
  const handleSubmit = async () => {
    if (selectedItems.size === 0) {
      setErrorMsg("⚠️ يرجى اختيار صنف واحد على الأقل!");
      return;
    }
    setErrorMsg("");
    setIsLoading(true);
    setStatus("idle");

    const chosen = MENU_ITEMS.filter((item) => selectedItems.has(item.id));
    const lines = chosen.map(
      (item) => `• ${item.emoji} ${item.name} — ${item.price}`
    );

    const now = new Date();
    const timeStr = now.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dateStr = now.toLocaleDateString("ar-SA");

    const text =
      `🍽️ *طلب جديد من مطعم القصر*\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      (customerName ? `👤 *الزبون:* ${customerName}\n` : "") +
      (tableNumber ? `🪑 *الطاولة / الملاحظة:* ${tableNumber}\n` : "") +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `📋 *الأصناف المطلوبة:*\n${lines.join("\n")}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      (notes ? `📝 *ملاحظات إضافية:* ${notes}\n` : "") +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `🕐 *وقت الطلب:* ${timeStr} — ${dateStr}`;

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text,
            parse_mode: "Markdown",
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.ok) {
        setStatus("success");
        // تفريغ الحقول
        setSelectedItems(new Set());
        setNotes("");
        setTableNumber("");
        setCustomerName("");
        setActiveCategory("الكل");
        // إخفاء رسالة النجاح بعد 5 ثوانٍ
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        throw new Error(data.description || "فشل الإرسال");
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        "عذراً، تعذر إرسال الطلب!\n" +
        "يرجى التحقق من الأسباب الشائعة التالية:\n" +
        "- ضعف أو انقطاع في الاتصال بالإنترنت.\n" +
        "- متصفحك يمنع إرسال البيانات في الخلفية (جرب متصفحاً آخر).\n" +
        "- شبكة الواي فاي الحالية تحظر بعض الروابط (جرب استخدام بيانات الهاتف).\n\n" +
        "يرجى المحاولة مرة أخرى."
      );
      setTimeout(() => setStatus("idle"), 8000);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCount = selectedItems.size;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    typeof window !== "undefined" ? window.location.href : "https://restaurant.app"
  )}&color=B45309&bgcolor=FFFBEB&margin=10`;

  return (
    <div
      className="min-h-screen"
      style={{ background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 30%, #fbbf24 60%, #f59e0b 100%)" }}
      dir="rtl"
    >
      {/* ─── Header ─── */}
      <header
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #78350f 0%, #92400e 40%, #b45309 100%)",
        }}
      >
        {/* Decorative circles */}
        <div className="absolute top-0 left-0 w-40 h-40 rounded-full opacity-10 -translate-x-16 -translate-y-16"
          style={{ background: "#fbbf24" }} />
        <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full opacity-10 translate-x-12 translate-y-12"
          style={{ background: "#fbbf24" }} />

        <div className="relative z-10 text-center py-8 px-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-3 shadow-xl"
            style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)" }}>
            <span className="text-4xl">👑</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-wide drop-shadow-lg">
            مطعم القصر
          </h1>
          <p className="text-amber-200 text-sm mt-1 font-medium tracking-widest">
            ✨ أشهى الأطباق وأفخم الأجواء ✨
          </p>
        </div>
      </header>

      {/* ─── QR Section ─── */}
      <section className="mx-4 -mt-1">
        <div className="max-w-md mx-auto">
          <div
            className="rounded-3xl shadow-2xl p-6 text-center"
            style={{ background: "rgba(255,251,235,0.97)" }}
          >
            <p className="text-amber-800 font-bold text-base mb-4">
              📱 امسح الرمز لفتح قائمة الطعام في هاتفك!
            </p>
            <div className="flex justify-center">
              <div
                className="p-3 rounded-2xl shadow-lg"
                style={{ background: "linear-gradient(135deg, #fef3c7, #fde68a)" }}
              >
                <img
                  src={qrUrl}
                  alt="QR Code لقائمة الطعام"
                  className="w-36 h-36 rounded-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            </div>
            <p className="text-amber-600 text-xs mt-3 font-medium">
              🔗 شارك مع أصدقائك لتجربة أفضل!
            </p>
          </div>
        </div>
      </section>

      {/* ─── Main Content ─── */}
      <main className="max-w-2xl mx-auto px-4 pb-32 mt-6">

        {/* ─── Customer Info ─── */}
        <div
          className="rounded-3xl shadow-xl p-5 mb-6"
          style={{ background: "rgba(255,251,235,0.97)" }}
        >
          <h2 className="text-amber-900 font-black text-lg mb-4 flex items-center gap-2">
            <span className="text-2xl">👤</span> معلومات الزبون
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-amber-800 text-sm font-bold mb-1 block">
                اسم الزبون (اختياري)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثال: أحمد محمد"
                className="w-full px-4 py-3 rounded-xl border-2 border-amber-200 focus:border-amber-500 focus:outline-none text-amber-900 font-medium placeholder-amber-300 transition-colors"
                style={{ background: "#fffbeb" }}
              />
            </div>
            <div>
              <label className="text-amber-800 text-sm font-bold mb-1 block">
                رقم الطاولة أو ملاحظة
              </label>
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="مثال: طاولة ٥ أو توصيل"
                className="w-full px-4 py-3 rounded-xl border-2 border-amber-200 focus:border-amber-500 focus:outline-none text-amber-900 font-medium placeholder-amber-300 transition-colors"
                style={{ background: "#fffbeb" }}
              />
            </div>
          </div>
        </div>

        {/* ─── Category Tabs ─── */}
        <div
          className="rounded-3xl shadow-xl p-4 mb-6 overflow-hidden"
          style={{ background: "rgba(255,251,235,0.97)" }}
        >
          <h2 className="text-amber-900 font-black text-lg mb-3 flex items-center gap-2">
            <span className="text-2xl">🍽️</span> قائمة الطعام
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
                  activeCategory === cat.name
                    ? "text-white shadow-lg scale-105"
                    : "text-amber-700 hover:bg-amber-100"
                }`}
                style={
                  activeCategory === cat.name
                    ? { background: "linear-gradient(135deg, #b45309, #92400e)" }
                    : { background: "#fef3c7" }
                }
              >
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── Menu Items ─── */}
        <div className="space-y-3 mb-6">
          {filteredItems.map((item) => {
            const isSelected = selectedItems.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`rounded-2xl shadow-lg p-4 cursor-pointer transition-all duration-200 border-2 ${
                  isSelected
                    ? "border-amber-500 scale-[1.01] shadow-amber-200"
                    : "border-transparent hover:border-amber-200 hover:shadow-xl"
                }`}
                style={{
                  background: isSelected
                    ? "linear-gradient(135deg, #fffbeb, #fef3c7)"
                    : "rgba(255,251,235,0.97)",
                }}
              >
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <div
                    className={`flex-shrink-0 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                      isSelected
                        ? "border-amber-500"
                        : "border-amber-300"
                    }`}
                    style={
                      isSelected
                        ? { background: "linear-gradient(135deg, #f59e0b, #b45309)" }
                        : { background: "#fffbeb" }
                    }
                  >
                    {isSelected && (
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>

                  {/* Emoji */}
                  <div
                    className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-md"
                    style={{ background: "linear-gradient(135deg, #fef3c7, #fde68a)" }}
                  >
                    {item.emoji}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-amber-900 text-base leading-tight">
                        {item.name}
                      </h3>
                      {item.badge && (
                        <span
                          className="text-white text-xs px-2 py-0.5 rounded-full font-bold"
                          style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)" }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-amber-600 text-xs mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex-shrink-0 text-right">
                    <span
                      className="font-black text-sm px-3 py-1 rounded-xl"
                      style={{
                        background: isSelected
                          ? "linear-gradient(135deg, #b45309, #92400e)"
                          : "linear-gradient(135deg, #fbbf24, #f59e0b)",
                        color: isSelected ? "#fff" : "#78350f",
                      }}
                    >
                      {item.price}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─── Notes ─── */}
        <div
          className="rounded-3xl shadow-xl p-5 mb-6"
          style={{ background: "rgba(255,251,235,0.97)" }}
        >
          <h2 className="text-amber-900 font-black text-lg mb-3 flex items-center gap-2">
            <span className="text-2xl">📝</span> ملاحظات إضافية
          </h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: بدون بصل، حار زيادة، الطلب بسرعة..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border-2 border-amber-200 focus:border-amber-500 focus:outline-none text-amber-900 font-medium placeholder-amber-300 resize-none transition-colors"
            style={{ background: "#fffbeb" }}
          />
        </div>

        {/* ─── Summary ─── */}
        {selectedCount > 0 && (
          <div
            className="rounded-3xl shadow-xl p-5 mb-4 border-2 border-amber-400"
            style={{ background: "linear-gradient(135deg, #fffbeb, #fef3c7)" }}
          >
            <h3 className="text-amber-900 font-black text-base mb-3 flex items-center gap-2">
              <span className="text-xl">🛒</span> ملخص طلبك ({selectedCount} صنف)
            </h3>
            <div className="space-y-2">
              {MENU_ITEMS.filter((item) => selectedItems.has(item.id)).map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-amber-800 font-medium">
                      {item.emoji} {item.name}
                    </span>
                    <span className="text-amber-700 font-bold">{item.price}</span>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* ─── Error Message ─── */}
        {errorMsg && (
          <div
            className="rounded-2xl p-4 mb-4 text-center font-bold text-sm"
            style={{ background: "#fef2f2", color: "#dc2626", border: "2px solid #fca5a5" }}
          >
            {errorMsg}
          </div>
        )}
      </main>

      {/* ─── Fixed Submit Button ─── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 p-4"
        style={{
          background: "linear-gradient(to top, rgba(120,53,15,0.98), rgba(120,53,15,0.8))",
          backdropFilter: "blur(10px)",
        }}
      >
        <div className="max-w-2xl mx-auto">
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className={`w-full py-4 rounded-2xl text-white font-black text-lg shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 ${
              isLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:scale-[1.02] hover:shadow-amber-400/40 active:scale-95"
            }`}
            style={{
              background: isLoading
                ? "#d97706"
                : "linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)",
              boxShadow: "0 8px 32px rgba(245, 158, 11, 0.4)",
            }}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>جاري إرسال الطلب...</span>
              </>
            ) : (
              <>
                <span className="text-2xl">🚀</span>
                <span>إرسال الطلب</span>
                {selectedCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-black"
                    style={{ background: "rgba(255,255,255,0.25)" }}
                  >
                    {selectedCount}
                  </span>
                )}
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─── Success Modal ─── */}
      {status === "success" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            style={{ background: "#fff" }}
          >
            {/* Animated checkmark */}
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-5 shadow-xl"
              style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
            >
              <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="text-2xl font-black text-gray-800 mb-2">
              🎉 تم الإرسال بنجاح!
            </h2>
            <p className="text-gray-500 font-medium mb-1">
              تم استلام طلبك وسيتم تحضيره قريباً
            </p>
            <p className="text-gray-400 text-sm mb-6">
              ستُغلق هذه النافذة تلقائياً بعد لحظات
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setStatus("idle")}
                className="flex-1 py-3 rounded-xl text-white font-bold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #f59e0b, #b45309)" }}
              >
                طلب جديد 🍽️
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Error Modal ─── */}
      {status === "error" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            style={{ background: "#fff" }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)" }}
            >
              <span className="text-4xl">❌</span>
            </div>
            <h2 className="text-xl font-black text-gray-800 mb-2">
              فشل الإرسال!
            </h2>
            <p className="text-gray-500 text-sm mb-5 text-right whitespace-pre-line leading-relaxed">
              {errorMsg}
            </p>
            <button
              onClick={() => setStatus("idle")}
              className="w-full py-3 rounded-xl text-white font-bold"
              style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)" }}
            >
              حسناً، سأحاول مجدداً
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
