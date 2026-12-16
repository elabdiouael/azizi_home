export type StoreSettings = {
  storeName: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  announcement: string;
  announcementAr: string;
  heroEyebrow: string;
  heroEyebrowAr: string;
  heroTitle: string;
  heroTitleAr: string;
  heroSubtitle: string;
  heroSubtitleAr: string;
  heroImage: string;
  promoTitle: string;
  promoTitleAr: string;
  promoText: string;
  promoTextAr: string;
  promoImage: string;
  promoLink: string;
  aboutTitle: string;
  aboutTitleAr: string;
  aboutText: string;
  aboutTextAr: string;
  aboutImage: string;
  shippingFee: number;
  freeShippingThreshold: number;
  deliveryDelay: string;
  deliveryDelayAr: string;
  showroomMapUrl: string;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Azizi Home",
  logoUrl: "",
  phone: "+212 6 00 00 00 00",
  whatsapp: "212600000000",
  email: "contact@azizihome.ma",
  address: "Showroom Azizi Home",
  city: "Casablanca",
  openingHours: "Lun – Sam : 10h – 20h",
  instagram: "https://www.instagram.com/azizihomeofficial/",
  facebook: "",
  tiktok: "",
  announcement: "Livraison partout au Maroc · Paiement à la livraison",
  announcementAr: "التوصيل لجميع مدن المغرب · الدفع عند الاستلام",
  heroEyebrow: "Nouvelle collection",
  heroEyebrowAr: "تشكيلة جديدة",
  heroTitle: "L'art de vivre, chez vous.",
  heroTitleAr: "فن العيش، في بيتك.",
  heroSubtitle:
    "Salons, canapés et objets de décoration choisis avec soin pour donner du caractère à chaque pièce de votre maison.",
  heroSubtitleAr:
    "صالونات، كنابات وقطع ديكور مختارة بعناية لتمنح كل ركن في بيتك طابعاً خاصاً.",
  heroImage: "/media/images/hero-salon.jpg",
  promoTitle: "Jusqu'à -30% sur les salons",
  promoTitleAr: "تخفيضات تصل إلى 30% على الصالونات",
  promoText: "Une sélection de pièces phares à prix doux, pour une durée limitée.",
  promoTextAr: "تشكيلة من أجمل القطع بأثمنة مناسبة، لفترة محدودة.",
  promoImage: "/media/images/velvet-sofa.jpg",
  promoLink: "/boutique?promo=1",
  aboutTitle: "Une maison qui vous ressemble",
  aboutTitleAr: "بيت يشبهك",
  aboutText:
    "Chez Azizi Home, nous sélectionnons des meubles et des objets de décoration qui allient confort, qualité et élégance. Notre équipe vous accompagne du choix jusqu'à la livraison, partout au Maroc.",
  aboutTextAr:
    "في Azizi Home، نختار أثاثاً وقطع ديكور تجمع بين الراحة والجودة والأناقة. فريقنا يرافقك من الاختيار حتى التوصيل، في جميع أنحاء المغرب.",
  aboutImage: "/media/images/travertine-decor.jpg",
  shippingFee: 49,
  freeShippingThreshold: 3000,
  deliveryDelay: "24h à 72h selon la ville",
  deliveryDelayAr: "من 24 إلى 72 ساعة حسب المدينة",
  showroomMapUrl: "",
};
