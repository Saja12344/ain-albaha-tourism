import { googleMapsUrl } from "../utils/maps";
import { imageFallbacks } from "./imageFallbacks";
import { googlePlaces } from "./googlePlaces";

/** صور المكان من الدليل (مضمّنة في PDF — أوضح من صفحة كاملة أو trim فارغ) */
const G = (page: number, idx = 0) =>
  `/images/guide-embed/p${String(page).padStart(2, "0")}_${String(idx).padStart(2, "0")}.jpeg`;

export type PlaceCategory =
  | "cafe"
  | "restaurant"
  | "farm"
  | "park"
  | "cabin"
  | "hotel"
  | "heritage"
  | "viewpoint";

export type WeatherTag = "foggy" | "sunny" | "cool" | "family";

export interface Place {
  id: string;
  category: PlaceCategory;
  weather: WeatherTag;
  rating: number;
  durationHours: string;
  lat: number;
  lng: number;
  mapUrl: string;
  image: string;
  imageFallback?: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  address: { ar: string; en: string };
  hours?: { ar: string; en: string };
  priceLevel: 1 | 2 | 3;
}

function place(
  p: Omit<Place, "mapUrl" | "imageFallback"> & {
    mapUrl?: string;
    imageFallback?: string;
  }
): Place {
  const g = googlePlaces[p.id];
  return {
    ...p,
    mapUrl: p.mapUrl ?? googleMapsUrl(p.name.ar, g?.placeId),
    imageFallback: p.imageFallback ?? imageFallbacks[p.id],
  };
}

export const places: Place[] = [
  // ——— الغابات والحدائق (من الدليل ص 7–16) ———
  place({
    id: "park-raghadan",
    category: "park",
    weather: "family",
    rating: 4.9,
    durationHours: "2-4",
    lat: 20.0189,
    lng: 41.4589,
    image: G(7),
    name: { ar: "غابة رغدان", en: "Raghadan Forest" },
    description: {
      ar: "وجهة مميزة بمساحات خضراء، ممرات حجرية، جسر معلق، ومقاهي ومطاعم موسمية. أوقات العمل 2 ص–7 م.",
      en: "Green forest with stone paths, suspension bridge, cafés & seasonal restaurants. Open 2 PM–7 PM.",
    },
    address: { ar: "حديقة رغدان، مدينة الباحة", en: "Raghadan Park, Al-Baha City" },
    hours: { ar: "2:00 م – 7:00 م", en: "2:00 PM – 7:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "park-hassam",
    category: "park",
    weather: "family",
    rating: 4.7,
    durationHours: "2-3",
    lat: 20.01,
    lng: 41.46,
    image: G(8),
    name: { ar: "منتزه الأمير حسام", en: "Prince Hassam Park" },
    description: {
      ar: "بحيرات صناعية، شلالات، نوافير، مسرح، وعربات طعام. أوقات العمل 2 ص–7 م.",
      en: "Lakes, waterfalls, fountains, theater & food carts. Open 2 PM–7 PM.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    hours: { ar: "2:00 م – 7:00 م", en: "2:00 PM – 7:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "park-sultan",
    category: "park",
    weather: "sunny",
    rating: 4.6,
    durationHours: "1-3",
    lat: 20.008,
    lng: 41.455,
    image: G(9),
    name: { ar: "حديقة الأمير سلطان بن سلمان", en: "Prince Sultan bin Salman Park" },
    description: {
      ar: "من أفضل منتزهات الباحة بتصميم فريد ومرافق متنوعة للعائلة. طوال اليوم.",
      en: "Top Al-Baha park with unique design & family facilities. Open all day.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    hours: { ar: "طوال اليوم", en: "All day" },
    priceLevel: 1,
  }),
  place({
    id: "park-lavender",
    category: "park",
    weather: "cool",
    rating: 4.5,
    durationHours: "1-2",
    lat: 20.016,
    lng: 41.462,
    image: G(10),
    name: { ar: "حديقة اللافندر", en: "Lavender Park" },
    description: {
      ar: "موقع بارز وسط غابة رغدان بجمال طبيعي ومقاهي. طوال اليوم.",
      en: "Notable spot inside Raghadan forest with natural beauty. All day.",
    },
    address: { ar: "غابة رغدان، الباحة", en: "Raghadan Forest, Al-Baha" },
    hours: { ar: "طوال اليوم", en: "All day" },
    priceLevel: 1,
  }),
  place({
    id: "park-danah",
    category: "park",
    weather: "family",
    rating: 4.5,
    durationHours: "2-3",
    lat: 19.95,
    lng: 41.35,
    image: G(11),
    name: { ar: "منتزه الدانة", en: "Al-Danah Park" },
    description: {
      ar: "منتزه ببلجرشي بمسطحات خضراء وألعاب أطفال ومناطق جلوس مظللة.",
      en: "Baljurashi park with green areas, kids play & shaded seating.",
    },
    address: { ar: "محافظة بلجرشي", en: "Baljurashi Governorate" },
    hours: { ar: "طوال اليوم", en: "All day" },
    priceLevel: 1,
  }),
  place({
    id: "park-janabeen",
    category: "park",
    weather: "cool",
    rating: 4.6,
    durationHours: "2-3",
    lat: 19.94,
    lng: 41.34,
    image: G(12),
    name: { ar: "منتزه سد الجنابين", en: "Janabeen Dam Park" },
    description: {
      ar: "بحيرة السد وتكوينات جغرافية جميلة في بلجرشي.",
      en: "Dam lake & scenic geology in Baljurashi.",
    },
    address: { ar: "محافظة بلجرشي", en: "Baljurashi Governorate" },
    hours: { ar: "طوال اليوم", en: "All day" },
    priceLevel: 1,
  }),
  place({
    id: "park-shurooq",
    category: "park",
    weather: "sunny",
    rating: 4.5,
    durationHours: "2-3",
    lat: 20.05,
    lng: 41.38,
    image: G(13),
    name: { ar: "منتزه الشروق", en: "Al-Shurooq Park" },
    description: {
      ar: "بحيرة، شلالات، ونافورة مائية في محافظة العقيق.",
      en: "Lake, waterfalls & fountain in Al-Aqiq.",
    },
    address: { ar: "محافظة العقيق", en: "Al-Aqiq Governorate" },
    hours: { ar: "2:00 م – 7:00 م", en: "2:00 PM – 7:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "park-khalb",
    category: "park",
    weather: "foggy",
    rating: 4.4,
    durationHours: "2-3",
    lat: 20.15,
    lng: 41.28,
    image: G(14),
    name: { ar: "منتزه الخلب", en: "Al-Khalb Park" },
    description: {
      ar: "على ربوة عالية بإطلالات واسعة وكهوف وشلالات في المندق.",
      en: "Highland park in Mandak with views, caves & waterfalls.",
    },
    address: { ar: "محافظة المندق", en: "Mandak Governorate" },
    hours: { ar: "طوال اليوم", en: "All day" },
    priceLevel: 1,
  }),
  place({
    id: "park-khairah",
    category: "park",
    weather: "cool",
    rating: 4.8,
    durationHours: "3-5",
    lat: 20.02,
    lng: 41.52,
    image: G(15),
    name: { ar: "غابة خيرة", en: "Khairah Forest" },
    description: {
      ar: "من أجمل المناطق السياحية ببني حسن — أشجار كثيفة وشلالات وبرك مائية.",
      en: "Stunning Bani Hassan forest with dense trees, falls & pools.",
    },
    address: { ar: "محافظة بني حسن", en: "Bani Hassan Governorate" },
    hours: { ar: "2:00 م – 7:00 م", en: "2:00 PM – 7:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "park-waterfalls",
    category: "park",
    weather: "family",
    rating: 4.6,
    durationHours: "2-3",
    lat: 20.025,
    lng: 41.515,
    image: G(16),
    name: { ar: "منتزه الشلال", en: "Waterfalls Park" },
    description: {
      ar: "شلالات وبحيرات مائية ومرافق للعائلات في بني حسن.",
      en: "Waterfalls, lakes & family facilities in Bani Hassan.",
    },
    address: { ar: "محافظة بني حسن", en: "Bani Hassan Governorate" },
    hours: { ar: "2:00 م – 7:00 م", en: "2:00 PM – 7:00 PM" },
    priceLevel: 1,
  }),

  // ——— مطلات وشلالات ———
  place({
    id: "view-thee-ain",
    category: "heritage",
    weather: "cool",
    rating: 5.0,
    durationHours: "3-5",
    lat: 19.7674,
    lng: 41.4342,
    image: G(20),
    name: { ar: "قرية عين ذي عين الأثرية", en: "Thee Ain Heritage Village" },
    description: {
      ar: "قرية حجرية على جبل أبيض — صعود سلالم القرية، زيارة المسجد الأثري، نبع الماء. 9 ص–5 م (120 دقيقة).",
      en: "Stone village on white mountain — stairs, heritage mosque, spring. 9 AM–5 PM (~120 min).",
    },
    address: { ar: "محافظة المخواة، الباحة", en: "Al-Mikhwah, Al-Baha" },
    hours: { ar: "9:00 ص – 5:00 م", en: "9:00 AM – 5:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "view-safa",
    category: "viewpoint",
    weather: "foggy",
    rating: 4.7,
    durationHours: "1-2",
    lat: 20.02,
    lng: 41.47,
    image: G(18, 4),
    name: { ar: "شلال صفا البراق", en: "Safa Al-Buraq Waterfall" },
    description: {
      ar: "من أبرز شلالات منطقة الباحة قرب مدينة الباحة.",
      en: "One of Al-Baha's famous waterfalls near the city.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 1,
  }),
  place({
    id: "view-aqiq-dam",
    category: "viewpoint",
    weather: "sunny",
    rating: 4.5,
    durationHours: "1-2",
    lat: 20.06,
    lng: 41.4,
    image: G(12),
    name: { ar: "سد وادي العقيق", en: "Al-Aqiq Valley Dam" },
    description: {
      ar: "أكبر سد بالمنطقة بمخزون مائي كبير يخدم أهالي الباحة.",
      en: "Region's largest dam with major water storage.",
    },
    address: { ar: "محافظة العقيق", en: "Al-Aqiq Governorate" },
    priceLevel: 1,
  }),

  // ——— قرى أثرية وتراث ———
  place({
    id: "heritage-bukhrouch",
    category: "heritage",
    weather: "cool",
    rating: 4.6,
    durationHours: "1-2",
    lat: 19.88,
    lng: 41.2,
    image: G(21),
    name: { ar: "قلعة بخروش بن علاس", en: "Bukhrouch bin Alas Fortress" },
    description: {
      ar: "قلعة تاريخية محصنة بعمر يزيد على 200 عام مع متحف وجولة تراثية. 8 ص–6 م.",
      en: "200+ year fortified castle with museum & heritage tour. 8 AM–6 PM.",
    },
    address: { ar: "محافظة القرى", en: "Al-Qura Governorate" },
    hours: { ar: "8:00 ص – 6:00 م", en: "8:00 AM – 6:00 PM" },
    priceLevel: 1,
  }),
  place({
    id: "heritage-awaid",
    category: "heritage",
    weather: "family",
    rating: 4.5,
    durationHours: "2",
    lat: 20.0,
    lng: 41.45,
    image: G(22),
    name: { ar: "نزل العائد التراثي", en: "Al-Awaed Heritage Lodge" },
    description: {
      ar: "يعكس تراث المنطقة والكرم والضيافة مع قطع أثرية ووجبات شعبية.",
      en: "Heritage hospitality with artifacts & folk meals.",
    },
    address: { ar: "بني كبير، الباحة", en: "Bani Kabir, Al-Baha" },
    hours: { ar: "11:00 ص – 9:00 م", en: "11:00 AM – 9:00 PM" },
    priceLevel: 2,
  }),
  place({
    id: "heritage-museum",
    category: "heritage",
    weather: "family",
    rating: 4.4,
    durationHours: "2",
    lat: 20.0129,
    lng: 41.4678,
    image: G(23),
    name: { ar: "متحف الأخوين", en: "Al-Akhawayn Museum" },
    description: {
      ar: "مقتنيات تراثية: أدوات زراعية، سفر، أسلحة، رقصات شعبية. 9 ص–12 م.",
      en: "Heritage artifacts, folk dance & coffee. 9 AM–12 PM.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    hours: { ar: "9:00 ص – 12:00 م", en: "9:00 AM – 12:00 PM" },
    priceLevel: 1,
  }),

  // ——— مزارع ———
  place({
    id: "farm-olive",
    category: "farm",
    weather: "family",
    rating: 4.8,
    durationHours: "2-3",
    lat: 20.015,
    lng: 41.465,
    image: G(25),
    name: { ar: "مزرعة الزيتونة", en: "Al-Zaytounah Farm" },
    description: {
      ar: "أول مزرعة سياحية معتمدة — معاصر، حديقة طيور، فراشات، فراولة، ركوب خيل.",
      en: "First certified tourism farm — olive press, birds, butterflies & more.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "farm-busatin",
    category: "farm",
    weather: "family",
    rating: 4.7,
    durationHours: "2-4",
    lat: 20.02,
    lng: 41.46,
    image: G(26),
    name: { ar: "مزرعة وأكواخ بساتين اللوز", en: "Busatin Al-Luz Farm & Cabins" },
    description: {
      ar: "مزرعة لوز مع أكواخ خشبية (غرفتين + ملحق) ومقهى للزوار.",
      en: "Almond farm with wooden cabins (2 rooms each) & café.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "farm-dawsiah",
    category: "farm",
    weather: "cool",
    rating: 4.5,
    durationHours: "1-2",
    lat: 19.9,
    lng: 41.3,
    image: G(27),
    name: { ar: "مزرعة الدوسية", en: "Al-Dawsiah Farm" },
    description: {
      ar: "أكبر مزرعة عطرية بالمملكة — نباتات طبية وعضوية ومانجو وليمون.",
      en: "Largest aromatic farm — medicinal plants, mango & lemon.",
    },
    address: { ar: "محافظة الحجرة", en: "Al-Hajrah Governorate" },
    priceLevel: 1,
  }),
  place({
    id: "farm-bridge",
    category: "farm",
    weather: "sunny",
    rating: 4.6,
    durationHours: "1-2",
    lat: 19.92,
    lng: 41.33,
    image: G(28),
    name: { ar: "مزرعة الجسر القريع", en: "Al-Jisr Al-Qari Farm" },
    description: {
      ar: "جسر معلق خشبي 100م فوق 300 شجرة وأزهار في بلجرشي.",
      en: "100m wooden suspension bridge over flowers in Baljurashi.",
    },
    address: { ar: "قرية الجسر، بلجرشي", en: "Al-Jisr Village, Baljurashi" },
    priceLevel: 2,
  }),

  // ——— أكواخ ———
  place({
    id: "cabin-sar",
    category: "cabin",
    weather: "family",
    rating: 4.6,
    durationHours: "—",
    lat: 20.01,
    lng: 41.468,
    image: G(35),
    name: { ar: "أكواخ سار الريفية", en: "Sar Rural Cabins" },
    description: {
      ar: "كوخ الفندر وكوخ إكيل — غرفتان، مسبح مغلق، منطقة شواء.",
      en: "Fender & Ekeel cabins with pool & BBQ area.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 3,
  }),
  place({
    id: "cabin-busatin",
    category: "cabin",
    weather: "cool",
    rating: 4.7,
    durationHours: "—",
    lat: 20.02,
    lng: 41.46,
    image: G(26),
    name: { ar: "أكواخ بساتين اللوز", en: "Busatin Al-Luz Cabins" },
    description: {
      ar: "أكواخ خشبية ضمن مزرعة اللوز مع إقامة وقهوة.",
      en: "Wooden cabins at the almond farm with stay & café.",
    },
    address: { ar: "مزرعة بساتين اللوز، الباحة", en: "Busatin Al-Luz Farm, Al-Baha" },
    priceLevel: 2,
  }),

  // ——— فنادق وشاليهات ———
  place({
    id: "hotel-national",
    category: "hotel",
    weather: "cool",
    rating: 4.5,
    durationHours: "—",
    lat: 19.95,
    lng: 41.34,
    image: G(30),
    name: { ar: "فندق المنتزه الوطني", en: "National Park Hotel" },
    description: {
      ar: "تحفة معمارية فاخرة في بلجرشي مع مطعم ومقهى وحدائق.",
      en: "Luxury architectural hotel in Baljurashi with restaurant.",
    },
    address: { ar: "محافظة بلجرشي", en: "Baljurashi Governorate" },
    priceLevel: 3,
  }),
  place({
    id: "hotel-maswari",
    category: "hotel",
    weather: "sunny",
    rating: 4.4,
    durationHours: "—",
    lat: 20.0129,
    lng: 41.4678,
    image: G(31),
    name: { ar: "المسواري سويتس", en: "Al-Maswari Suites" },
    description: {
      ar: "أجنحة فندقية متنوعة بمواقف خاصة في مدينة الباحة.",
      en: "Hotel suites with parking in Al-Baha city.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 3,
  }),
  place({
    id: "hotel-kardv",
    category: "hotel",
    weather: "family",
    rating: 4.6,
    durationHours: "—",
    lat: 19.92,
    lng: 41.25,
    image: G(32),
    name: { ar: "شاليهات كاردڤ", en: "Kardv Chalets" },
    description: {
      ar: "شاليهات فاخرة بمسبح وألعاب مائية ومنطقة شواء في الحجرة.",
      en: "Luxury chalets with pools & BBQ in Al-Hajrah.",
    },
    address: { ar: "محافظة الحجرة", en: "Al-Hajrah Governorate" },
    priceLevel: 3,
  }),
  place({
    id: "hotel-badr",
    category: "hotel",
    weather: "family",
    rating: 4.5,
    durationHours: "—",
    lat: 19.93,
    lng: 41.32,
    image: G(34),
    name: { ar: "شاليه البدر", en: "Al-Badr Chalet" },
    description: {
      ar: "صالة و3 غرف نوم ومسبح داخلي في بلجرشي.",
      en: "Lounge, 3 bedrooms & indoor pool in Baljurashi.",
    },
    address: { ar: "محافظة بلجرشي", en: "Baljurashi Governorate" },
    priceLevel: 3,
  }),

  // ——— مقاهي ومطاعم (من الدليل ص 38–47) ———
  place({
    id: "cafe-soul",
    category: "cafe",
    weather: "family",
    rating: 4.6,
    durationHours: "1-2",
    lat: 20.013,
    lng: 41.468,
    image: G(38),
    name: { ar: "مطعم وكافيه سول", en: "Soul Restaurant & Café" },
    description: {
      ar: "تصميم تراثي أندلسي بطابقين وجلسات داخلية وخارجية.",
      en: "Andalusian-style two-floor café & restaurant.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "cafe-bawro",
    category: "cafe",
    weather: "sunny",
    rating: 4.5,
    durationHours: "1",
    lat: 20.014,
    lng: 41.466,
    image: G(39),
    name: { ar: "كافيه باورو", en: "Bawro Café" },
    description: {
      ar: "مشروبات ساخنة وباردة وحلويات بجلسات داخلية وخارجية.",
      en: "Hot & cold drinks, desserts, indoor/outdoor seating.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "cafe-kalma",
    category: "cafe",
    weather: "foggy",
    rating: 4.5,
    durationHours: "1",
    lat: 20.012,
    lng: 41.467,
    image: G(40),
    name: { ar: "كافيه كالما", en: "Kalma Café" },
    description: {
      ar: "قهوة وحلويات بجلسات داخلية وخارجية وطابق علوي.",
      en: "Coffee & sweets with rooftop seating.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "cafe-boka",
    category: "cafe",
    weather: "cool",
    rating: 4.4,
    durationHours: "1",
    lat: 20.011,
    lng: 41.469,
    image: G(41),
    name: { ar: "كافيه بوكا دي", en: "Boka D Café" },
    description: {
      ar: "دورين بقهوة وحلويات متنوعة.",
      en: "Two floors of coffee & desserts.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "cafe-8oz",
    category: "cafe",
    weather: "sunny",
    rating: 4.5,
    durationHours: "1",
    lat: 20.015,
    lng: 41.464,
    image: G(45),
    name: { ar: "كافيه 8OZ", en: "8OZ Café" },
    description: {
      ar: "تصميم حديث ومشروبات وحلويات غربية.",
      en: "Modern design, drinks & Western desserts.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "rest-bustan",
    category: "restaurant",
    weather: "family",
    rating: 4.7,
    durationHours: "1-2",
    lat: 20.016,
    lng: 41.463,
    image: G(46),
    name: { ar: "مطعم البستان", en: "Al-Bustan Restaurant" },
    description: {
      ar: "من أفضل المطاعم اللبنانية في الباحة بتشكيلة واسعة.",
      en: "Top Lebanese restaurant in Al-Baha.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 2,
  }),
  place({
    id: "rest-fifth",
    category: "restaurant",
    weather: "sunny",
    rating: 4.6,
    durationHours: "1-2",
    lat: 20.014,
    lng: 41.465,
    image: G(47),
    name: { ar: "مطعم فيفث سيزون", en: "Fifth Season Restaurant" },
    description: {
      ar: "تجربة طعام عربية فريدة ومريحة.",
      en: "Unique comfortable Arabic dining.",
    },
    address: { ar: "مدينة الباحة", en: "Al-Baha City" },
    priceLevel: 3,
  }),
];
