import type { Lang } from "../i18n/translations";
import { translations } from "../i18n/translations";
import { places, type Place, type PlaceCategory } from "../data/places";
import type { WeatherCondition } from "../data/weather";
import { isDangerousWeather } from "../data/weather";
import { estimatePlaceCost } from "./placeCost";

function pick(seed: string, variants: string[]): string {
  if (variants.length === 1) return variants[0];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return variants[Math.abs(h) % variants.length];
}

function weatherLabel(lang: Lang, w: WeatherCondition): string {
  return translations[lang].weather[w as keyof typeof translations.ar.weather] ?? w;
}

function byCategory(cat: PlaceCategory): Place[] {
  return places.filter((p) => p.category === cat);
}

function formatPlaceLine(p: Place, ar: boolean): string {
  const cost = estimatePlaceCost(p);
  const costStr =
    cost === 0
      ? ar
        ? "دخول تقريباً مجاني"
        : "mostly free entry"
      : ar
        ? `تكلفة تقديرية ~${cost} ر.س`
        : `~${cost} SAR est.`;
  return ar
    ? `• ${p.name.ar} (★${p.rating}) — ${costStr}`
    : `• ${p.name.en} (★${p.rating}) — ${costStr}`;
}

function listPlaces(list: Place[], ar: boolean, max = 4): string {
  return list.slice(0, max).map((p) => formatPlaceLine(p, ar)).join("\n");
}

function matches(q: string, ...words: string[]): boolean {
  return words.some((w) => q.includes(w.toLowerCase()));
}

export function getGuideReply(
  input: string,
  lang: Lang,
  weather: WeatherCondition
): string {
  const q = input.toLowerCase().trim();
  const ar = lang === "ar";
  const wLabel = weatherLabel(lang, weather);
  const danger = isDangerousWeather(weather);

  // ——— تحية ———
  if (
    matches(q, "مرحب", "هلا", "السلام", "hello", "hi", "hey", "صباح", "مساء")
  ) {
    return pick(q, ar
      ? [
          `أهلاً في عين الباحة! الطقس الآن: ${wLabel}. اسألني عن ذي عين، رغدان، جدولك، أو أماكن الأكل.`,
          `مرحباً! أنا مرشدك في الباحة — الطقس: ${wLabel}. جرّب: «وين أقرب حديقة؟» أو «سوّي لي خطة يومين».`,
          `هلا والله! اليوم الجو ${wLabel}. تبي توصية مطعم، تراث، أو خطة رحلة؟`,
        ]
      : [
          `Welcome to Ain Al-Baha! Weather: ${wLabel}. Ask about Thee Ain, Raghadan, your plan, or food spots.`,
          `Hi! I'm your Al-Baha guide — it's ${wLabel} now. Try: «Best park for families?»`,
          `Hello! Current weather: ${wLabel}. I can suggest heritage sites, cafés, or a 2-day plan.`,
        ]);
  }

  // ——— ذي عين ———
  if (
    matches(q, "ذي عين", "thee ain", "dhee ain", "عين ذي", "قرية عين", "thee")
  ) {
    const p = places.find((x) => x.id === "view-thee-ain");
    if (!p) return ar ? "قرية ذي عين من أهم المعالم التراثية." : "Thee Ain is a key heritage site.";
    return pick(q, ar
      ? [
          `قرية عين ذي عين الأثرية ⛰ تقييم ${p.rating}. ${p.description.ar} الأوقات غالباً 9ص–5م. افتح «الأماكن» واضغط الخريطة للموقع الدقيق.`,
          `ذي عين قرية حجرية على جبل أبيض — من أجمل تراث الباحة. نصيحة: زُرها صباحاً قبل الضباب. ${p.address.ar}`,
          `لو باقي يوم واحد، ذي عين أولوية! مدة الزيارة ${p.durationHours} ساعات. التكلفة التقديرية ~${estimatePlaceCost(p)} ر.س.`,
        ]
      : [
          `Thee Ain Heritage Village ⛰ rated ${p.rating}. ${p.description.en} Usually open ~9 AM–5 PM. Use «Places» → Open in Maps.`,
          `Stone village on a white mountain — top heritage spot. Tip: go morning before fog. ${p.address.en}`,
          `If you have one day, prioritize Thee Ain! Visit ~${p.durationHours} hours. Est. ~${estimatePlaceCost(p)} SAR.`,
        ]);
  }

  // ——— رغدان ———
  if (matches(q, "رغدان", "raghadan", "تلفريك", "cable")) {
    const p = places.find((x) => x.id === "park-raghadan");
    return pick(q, ar
      ? [
          `غابة رغدان 🌲 تقييم ${p?.rating ?? 4.9}. ${p?.description.ar ?? ""} أوقات العمل غالباً 2م–7م. فيها تلفريك ومقاهي موسمية.`,
          `رغدان وجهة عائلية — ممرات حجرية وجسر معلق. نصيحة: خذ سترة؛ الجو ${wLabel} هناك أبرد.`,
          `من أشهر حدائق الباحة. ادمجها مع حديقة اللافندر قريبة منها في نفس اليوم.`,
        ]
      : [
          `Raghadan Forest 🌲 rated ${p?.rating ?? 4.9}. ${p?.description.en ?? ""} Often 2 PM–7 PM. Cable car & seasonal cafés.`,
          `Family-friendly forest with stone paths and a bridge. Bring a layer — it's ${wLabel} there.`,
          `Iconic Al-Baha park. Pair it with nearby Lavender Park the same day.`,
        ]);
  }

  // ——— حسام / حدائق ———
  if (
    matches(q, "حسام", "hassam", "حديق", "منتزه", "غابة", "park", "forest", "garden")
  ) {
    const parks = byCategory("park").sort((a, b) => b.rating - a.rating);
    const list = listPlaces(parks, ar, 5);
    return pick(q, ar
      ? [
          `أفضل الحدائق والمنتزهات:\n${list}\nتصفّح تبويب «الأماكن» → حدائق.`,
          `للعائلة أنصح: رغدان، الأمير حسام، سلطان بن سلمان. الجو الحالي ${wLabel} — راقب السلامة إذا مطر.`,
          `الحدائق كثيرها دخولها بسيط. اختر 1–2 باليوم عشان ما تتعب — الباقي في «جدولك» يوزّعها.`,
        ]
      : [
          `Top parks & forests:\n${list}\nBrowse «Places» → Gardens.`,
          `For families: Raghadan, Prince Hassam, Sultan Park. Weather now: ${wLabel}.`,
          `Don't rush all parks in one day — use «My Plan» to spread them across your trip.`,
        ]);
  }

  // ——— جدول / ميزانية ———
  if (
    matches(
      q,
      "جدول",
      "خطة",
      "برنامج",
      "رحلة",
      "يوم",
      "ميزان",
      "تكلف",
      "plan",
      "schedule",
      "budget",
      "itinerary",
      "trip"
    )
  ) {
    return pick(q, ar
      ? [
          "تبويب «جدولك»: اختر الجو، عدد الأيام، واكتب ميزانيتك بالريال. كل محطة فيها تكلفة تقديرية وخريطة.",
          "لخطة يومين بـ 500 ر.س: جدولك يوزّع تراث + حديقة + مزرعة/مطعم — مو 3 حدائق متتالية.",
          "الخطة تتكيّف مع طقس الباحة الحي. بعد «أنشئ الخطة» افتح الخريطة لكل محطة.",
          "نصيحة: حط ميزانية واقعية (300–800/يوم) وشوف المجموع تحت الخطة قبل ما تطلع.",
        ]
      : [
          "«My Plan» tab: pick mood, days, enter budget in SAR. Each stop shows est. cost + map.",
          "For 2 days at 500 SAR: the planner mixes heritage + one park + farm/food — not three parks in a row.",
          "Plans adapt to live Al-Baha weather. Tap «Build plan» then open maps per stop.",
          "Tip: set a realistic daily budget and check the total under your itinerary.",
        ]);
  }

  // ——— طقس ———
  if (
    matches(
      q,
      "طقس",
      "جو",
      "حرارة",
      "ضباب",
      "مطر",
      "شمس",
      "ليل",
      "weather",
      "fog",
      "rain",
      "temperature",
      "cold"
    )
  ) {
    const dangerNote = danger
      ? ar
        ? "⚠️ أجواء خطرة — زر SOS أو تبويب السلامة."
        : "⚠️ Dangerous — use SOS or Safety tab."
      : ar
        ? "الأجواء مناسبة للزيارة مع الحذر."
        : "Conditions OK for visiting — stay cautious.";
    return pick(q, ar
      ? [
          `طقس الباحة الآن (مباشر): ${wLabel}. ${dangerNote}`,
          `الجو في المدينة: ${wLabel}. في الضباب: قلّل السرعة. في الليل: ${wLabel} مو «مشمس».`,
          `${wLabel} حالياً. للضباب: ذي عين وتراث جميل. للمطر: مقاهي ومطاعم داخلية أفضل.`,
          `يتحدّث تلقائياً كل نصف ساعة. اضغط زر الطقس فوق للتحديث.`,
        ]
      : [
          `Live Al-Baha weather: ${wLabel}. ${dangerNote}`,
          `City conditions: ${wLabel}. At night we show «clear night», not sunny.`,
          `${wLabel} now. Fog → heritage sites shine. Rain → prefer cafés & restaurants.`,
          `Auto-refreshes every 30 min. Tap the weather pill at the top to refresh.`,
        ]);
  }

  // ——— سلامة ———
  if (
    matches(
      q,
      "سلام",
      "sos",
      "طوارئ",
      "امان",
      "أمان",
      "safety",
      "emergency",
      "911",
      "998"
    )
  ) {
    return pick(q, ar
      ? [
          "تبويب «السلامة» فيه نصائح حسب الطقس. طوارئ: 911 موحّد، دفاع مدني 998، شرطة 999، إسعاف 997.",
          "عند المطر أو العاصفة يظهر SOS أحمر. تجنّب السيول والمنحدرات في الأجواء الخطرة.",
          "في الضباب: أنوار المركبة + مسافات آمنة. احمل ماءً في النهار المشمس.",
          "لو ضباب كثيف على رغدان — أجّل التلفريك واختر مقهى قريب.",
        ]
      : [
          "«Safety» tab has weather-based tips. Emergency: 911, Civil Defense 998, Police 999, Ambulance 997.",
          "Rain/storm triggers the red SOS button. Avoid flash-flood paths and steep slopes.",
          "In fog: headlights on, slow down. Carry water on sunny afternoons.",
          "Heavy fog at Raghadan? Skip the cable car and pick a nearby café.",
        ]);
  }

  // ——— مطاعم ———
  if (matches(q, "مطعم", "أكل", "غدا", "عشا", "restaurant", "food", "lunch", "dinner", "eat")) {
    const rests = byCategory("restaurant");
    const cafes = byCategory("cafe").slice(0, 2);
    const list = listPlaces([...rests, ...cafes], ar, 5);
    return pick(q, ar
      ? [
          `ذوّاق الباحة:\n${list}`,
          "مطعم البستان لبناني ممتاز، فيفث سيزون تجربة عربية. للقهوة: سول أو كالما.",
          "بعد الحدائق: باورو أو بوكا دي قريبة من أجواء رغدان. شوف التقييم في بطاقة كل مكان.",
        ]
      : [
          `Food picks:\n${list}`,
          "Al-Bustan (Lebanese) and Fifth Season stand out. For coffee: Soul or Kalma.",
          "After parks: Bawro or Bocca Di near Raghadan vibes. Check ratings on each card.",
        ]);
  }

  // ——— مقاهي ———
  if (matches(q, "مقهى", "قهو", "كافيه", "cafe", "coffee")) {
    const list = listPlaces(byCategory("cafe"), ar, 5);
    return pick(q, ar
      ? [
          `مقاهي مميزة:\n${list}`,
          "كالما طابقين وجلسات خارجية. 8OZ أجواء حديثة. سول تراثي أندلسي.",
          "في الجو البارد (${wLabel}): قهوة ساخنة في باورو داخل الغابة.",
        ]
      : [
          `Cafés to try:\n${list}`,
          "Kalma has two floors; 8OZ is modern; Soul is heritage-style.",
          `In ${wLabel} weather, hot drinks at Bawro in the forest area hit different.`,
        ]);
  }

  // ——— مزارع ———
  if (matches(q, "مزرع", "farm", "لوز", "زيتون")) {
    const list = listPlaces(byCategory("farm"), ar, 4);
    return pick(q, ar
      ? [
          `سياحة زراعية:\n${list}`,
          "مزرعة الزيتونة فيها طيور وفراشات. بساتين اللوز فيها أكواخ. الدوسية أكبر مزرعة عطرية.",
          "مناسبة للعائلة — خصص نصف يوم. ادمج مزرعة مع غداء في مطعم قريب.",
        ]
      : [
          `Farm experiences:\n${list}`,
          "Al-Zaytounah farm has birds & butterflies. Busatin Al-Luz has cabins. Al-Dawsiah is aromatic herbs.",
          "Family-friendly — allow half a day. Pair a farm visit with lunch nearby.",
        ]);
  }

  // ——— فنادق / أكواخ ———
  if (matches(q, "فندق", "شاليه", "أكواخ", "إقام", "hotel", "cabin", "chalet", "stay", "sleep")) {
    const hotels = byCategory("hotel");
    const cabins = byCategory("cabin");
    const list = listPlaces([...hotels, ...cabins], ar, 5);
    return pick(q, ar
      ? [
          `إقامة:\n${list}`,
          "للرفاهية: فندق المنتزه الوطني أو شاليهات كاردڤ. للأجواء الريفية: أكواخ سار الريفية.",
          "ضع ميزانية أعلى في «جدولك» لو تبي إقامة — التكلفة التقديرية أعلى من الحدائق.",
        ]
      : [
          `Where to stay:\n${list}`,
          "Luxury: National Park Hotel or Kardv chalets. Rustic: Sar Rural Cabins.",
          "Raise your plan budget if lodging is included — stays cost more than parks.",
        ]);
  }

  // ——— تراث ———
  if (matches(q, "تراث", "قلعة", "متحف", "heritage", "fort", "museum", "castle")) {
    const list = listPlaces(
      places.filter((p) => p.category === "heritage" || p.id === "view-thee-ain"),
      ar,
      4
    );
    return pick(q, ar
      ? [
          `تراث الباحة:\n${list}`,
          "قلعة بخروش تاريخية + متحف الأخوين. ذي عين القلب — لا تفوتها.",
          `في الجو ${wLabel} التراث والقرى الحجرية أجمل — صوّر صباحاً.`,
        ]
      : [
          `Heritage highlights:\n${list}`,
          "Bukhrouch Fort & Al-Akhawayn Museum. Thee Ain is the must-see.",
          `In ${wLabel} weather, stone villages look magical — go early for photos.`,
        ]);
  }

  // ——— شلال / مطل ———
  if (matches(q, "شلال", "سد", "مطل", "waterfall", "dam", "view")) {
    const list = listPlaces(byCategory("viewpoint"), ar, 4);
    return pick(q, ar
      ? [
          `طبيعة ومطلات:\n${list}`,
          "شلال صفا البراق قريب من المدينة. سد وادي العقيق أكبر سد بالمنطقة.",
          "تجنّب المرتفعات إذا الجو عاصف أو مطر غزير.",
        ]
      : [
          `Nature & viewpoints:\n${list}`,
          "Safa Al-Buraq waterfall near the city. Al-Aqiq dam is the largest in the area.",
          "Skip exposed viewpoints during storms or heavy rain.",
        ]);
  }

  // ——— إنجازات ———
  if (matches(q, "إنجاز", "شارة", "achievement", "badge", "progress")) {
    return pick(q, ar
      ? [
          "تبويب «الإنجازات»: سجّل زيارة من بطاقة المكان. كل زيارة تفتح شارات ومستويات.",
          "حاول تنوّع: حديقة + مقهى + تراث + مزرعة = شارات أسرع.",
          "لو زرت 10 أماكن مختلفة تقدّمك يقفز — شوف شريط التقدم هناك.",
        ]
      : [
          "«Achievements» tab: tap «Mark visited» on place cards to earn badges.",
          "Mix categories — park + café + heritage + farm unlocks faster.",
          "Visit 10 unique spots and your progress bar jumps — check the tab.",
        ]);
  }

  // ——— خريطة / موقع ———
  if (matches(q, "خريطة", "موقع", "وين", "كيف اوصل", "map", "location", "where", "directions")) {
    return pick(q, ar
      ? [
          "كل بطاقة مكان فيها «افتح الخريطة» — يفتح Google Maps على الاسم والإحداثيات.",
          "ما نحتاج تبحث يدوي: ادخل «الأماكن»، اختر المكان، اضغط الخريطة.",
          "للخطة: كل محطة في «جدولك» فيها نفس زر الخريطة والصورة.",
        ]
      : [
          "Every place card has «Open in Maps» — Google Maps with name + coordinates.",
          "No manual search: go to «Places», pick a spot, tap the map button.",
          "In «My Plan», each stop also has map + photo.",
        ]);
  }

  // ——— دليل PDF ———
  if (matches(q, "دليل", "pdf", "كتيب", "guide book", "brochure")) {
    return pick(q, ar
      ? [
          "فوق في تبويب «المرشد» فيه «الدليل السياحي الرسمي» — افتح أو حمّل PDF كامل.",
          "الموقع مبني على نفس الدليل — الأماكن والصور منه. PDF للقراءة التفصيلية.",
        ]
      : [
          "In «Guide» tab: «Official tourism guide» — open or download the full PDF.",
          "The site uses that guide for places & photos. PDF is for deep reading.",
        ]);
  }

  // ——— شكر / وداع ———
  if (matches(q, "شكر", "مشكور", "thanks", "thank", "bye", "مع السلام")) {
    return pick(q, ar
      ? [
          "العفو! رحلة سعيدة في الباحة 🌲",
          "تسلم! إذا احتجت شيء اسألني مرة ثانية.",
          "بالتوفيق — لا تنسى تسجّل زياراتك في الإنجازات!",
        ]
      : [
          "You're welcome! Enjoy Al-Baha 🌲",
          "Anytime — ask again if you need more tips.",
          "Have a great trip — mark visits for achievements!",
        ]);
  }

  // ——— افتراضي متنوع ———
  return pick(q, ar
    ? [
        "جرب تسأل:\n• وين قرية ذي عين؟\n• أفضل حديقة للعائلة؟\n• سوّي خطة 300 ر.س ليومين\n• وش الطقس الحين؟\n• وين أكل زين؟",
        "أقدر أساعدك في: الأماكن، الجدول، الطقس، السلامة، الإقامة، والأكل. اكتب سؤالك بحرية.",
        `الجو الآن ${wLabel}. اسأل عن رغدان، حسام، مزارع، أو مطاعم — كل مكان له خريطة.`,
        "ما فهمت بالضبط — حدّد مكان أو موضوع: تراث، حدائق، مقاهي، فنادق، أو خطة رحلة.",
      ]
    : [
        "Try asking:\n• Where is Thee Ain?\n• Best family park?\n• Plan 300 SAR for 2 days\n• Current weather?\n• Good restaurants?",
        "I cover: places, itineraries, weather, safety, stays & food. Ask anything.",
        `Weather is ${wLabel}. Ask about Raghadan, farms, cafés — each has a map.`,
        "Not sure I got that — mention a place or topic: heritage, parks, food, hotels, or your plan.",
      ]);
}
