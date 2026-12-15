/**
 * Creates/updates the database schema, then seeds rich demo content with
 * local studio photography, playable showroom videos, and 3D furniture models.
 *   npm run setup                  -> migrate + seed if empty
 *   npm run setup -- --reset-demo  -> wipe catalogue/orders and reseed rich demo data
 */
import { migrate } from "drizzle-orm/libsql/migrator";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import { db, schema } from "../src/db";
import { DEFAULT_SETTINGS } from "../src/lib/settings";
import type { Model3DArchetype } from "../src/lib/product-preview";

const photo = (name: string) => `/media/images/${name}`;
const video = (name: string) => `/media/videos/${name}`;

const CATEGORIES = [
  {
    slug: "salons-marocains",
    name: "Salons marocains",
    nameAr: "صالونات مغربية",
    description: "Salons marocains contemporains & beldi façonnés sur mesure en bois de cèdre massif.",
    descriptionAr: "صالونات مغربية عصرية وتقليدية مصنوعة حسب المقاس من خشب الأرز الصلب.",
    image: photo("hero-salon.jpg"),
  },
  {
    slug: "canapes",
    name: "Canapés & Fauteuils",
    nameAr: "كنابات وفوتويات",
    description: "Assises sculpturales en bouclette, velours côtelé et rotin tressé main.",
    descriptionAr: "كنابات وفوتويات فاخرة بقماش البوكليت والمخمل والخيزران اليدوي.",
    image: photo("velvet-sofa.jpg"),
  },
  {
    slug: "chambre",
    name: "Chambre à coucher",
    nameAr: "غرف النوم",
    description: "Lits capitonnés dignes d'un riad de luxe et chevets en bois massif.",
    descriptionAr: "أسرّة مبطنة بطابع الرياض الفاخر وطاولات سرير من الخشب الطبيعي.",
    image: photo("royal-bed.jpg"),
  },
  {
    slug: "salle-a-manger",
    name: "Salle à manger",
    nameAr: "غرفة الطعام",
    description: "Grandes tables en cèdre massif et chaises en velours aux teintes chaudes.",
    descriptionAr: "طاولات طعام من خشب الأرز الصلب وكراسي مخملية بألوان دافئة.",
    image: photo("cedar-dining.jpg"),
  },
  {
    slug: "tables",
    name: "Tables & Rangements",
    nameAr: "طاولات وخزائن",
    description: "Travertin naturel, cannage artisanal et pièces d'appoint sculpturales.",
    descriptionAr: "حجر الترافرتين الطبيعي، القصب اليدوي وخزائن عصرية.",
    image: photo("table-travertine-round.jpg"),
  },
  {
    slug: "decoration",
    name: "Décoration",
    nameAr: "ديكور",
    description: "Miroirs en laiton brossé, céramiques de Safi et poufs en cuir cousus main.",
    descriptionAr: "مرايا نحاسية، فخار آسفي وبوفات جلدية مطروزة يدوياً.",
    image: photo("travertine-decor.jpg"),
  },
  {
    slug: "luminaires",
    name: "Luminaires",
    nameAr: "إنارة",
    description: "Lanternes ciselées, lampadaires arc en laiton et suspensions naturelles.",
    descriptionAr: "فوانيس منقوشة ومصابيح أرضية من النحاس وثريات طبيعية.",
    image: photo("lantern-pendant-gold.jpg"),
  },
  {
    slug: "tapis-textiles",
    name: "Tapis & Textiles",
    nameAr: "زرابي ومفروشات",
    description: "Tapis Beni Ouarain en laine pure et coussins tissés dans l'Atlas.",
    descriptionAr: "زرابي بني وراين من الصوف الطبيعي ومخدات منسوجة في الأطلس.",
    image: photo("rug-beni-ouarain.jpg"),
  },
];

type Seed = {
  name: string;
  nameAr: string;
  cat: string;
  price: number;
  compare?: number;
  stock: number;
  images: string[];
  videoUrl: string;
  model3d: Model3DArchetype;
  colors?: string[];
  dimensions?: string;
  material?: string;
  featured?: boolean;
  description: string;
  descriptionAr: string;
};

const PRODUCTS: Seed[] = [
  {
    name: "Salon marocain moderne Lina",
    nameAr: "صالون مغربي عصري لينا",
    cat: "salons-marocains",
    price: 14900,
    compare: 18900,
    stock: 4,
    featured: true,
    images: [photo("hero-salon.jpg"), photo("salon-lina-detail.jpg"), photo("salon-table-detail.jpg")],
    videoUrl: video("salon-reel.mp4"),
    model3d: "salon",
    colors: ["Caramel", "Beige sable", "Vert olive", "Gris perle"],
    dimensions: "Configuration en L · 6,20 m linéaires",
    material: "Cèdre massif sculpté, mousse haute résilience, lin & velours",
    description:
      "Un salon marocain revisité aux lignes architecturales épurées et à l'assise généreuse. Socle en cèdre massif gravé à la main, coussins déhoussables et finitions haute couture. Fabriqué sur mesure selon les dimensions de votre pièce.",
    descriptionAr:
      "صالون مغربي بلمسة عصرية وخطوط معمارية أنيقة وجلسة مريحة. قاعدة من خشب الأرز المنقوش يدوياً، مخدات قابلة للغسل وتشطيبات فاخرة. يُصنع حسب مقاسات غرفتك.",
  },
  {
    name: "Salon Beldi Prestige Marrakech",
    nameAr: "صالون بلدي بريستيج مراكش",
    cat: "salons-marocains",
    price: 19500,
    compare: 22900,
    stock: 3,
    featured: true,
    images: [photo("salon-lina-detail.jpg"), photo("hero-salon.jpg"), photo("travertine-decor.jpg")],
    videoUrl: video("salon-reel.mp4"),
    model3d: "salon",
    colors: ["Bordeaux", "Bleu nuit", "Beige sable", "Or"],
    dimensions: "Configuration en U · 8 m linéaires",
    material: "Bois de hêtre sculpté, tissu brocart & velours de soie",
    description:
      "L'élégance majestueuse du salon traditionnel marocain alliée au confort contemporain. Boiseries finement sculptées, coussins brodés main et finitions en laiton doré pour recevoir en grand.",
    descriptionAr:
      "أناقة الصالون المغربي التقليدي مع راحة عصرية. خشب منقوش بدقة، مخدات مطروزة يدوياً ولمسات من النحاس الذهبي لاستقبال الضيوف برقي.",
  },
  {
    name: "Canapé d'angle Oslo",
    nameAr: "كنبة زاوية أوسلو",
    cat: "canapes",
    price: 8490,
    compare: 10990,
    stock: 6,
    featured: true,
    images: [photo("velvet-sofa.jpg"), photo("sofa-oslo-detail.jpg"), photo("hero-salon.jpg")],
    videoUrl: video("sofa-reel.mp4"),
    model3d: "sofa",
    colors: ["Vert sauge", "Terracotta", "Gris anthracite", "Écru"],
    dimensions: "L 280 × P 180 × H 85 cm",
    material: "Structure pin massif, tissu bouclette & velours antitache",
    description:
      "Un canapé d'angle profond et enveloppant, pensé pour les moments de partage. Méridienne réversible gauche/droite, coussins déhoussables et confort longue durée.",
    descriptionAr:
      "كنبة زاوية عميقة ومريحة، مثالية للسهرات العائلية. جزء قابل للتبديل يميناً أو يساراً مع قماش مقاوم للبقع وراحة تدوم طويلاً.",
  },
  {
    name: "Canapé 3 places Lounge Velours",
    nameAr: "كنبة 3 مقاعد لاونج مخمل",
    cat: "canapes",
    price: 6290,
    compare: 7490,
    stock: 8,
    featured: true,
    images: [photo("sofa-oslo-detail.jpg"), photo("velvet-sofa.jpg")],
    videoUrl: video("sofa-reel.mp4"),
    model3d: "sofa",
    colors: ["Terracotta", "Beige", "Bleu canard", "Vert émeraude"],
    dimensions: "L 220 × P 95 × H 80 cm",
    material: "Velours côtelé épais, piétement laiton brossé",
    description:
      "Lignes organiques arrondies et velours côtelé d'une douceur remarquable : le Lounge illumine instantanément un salon contemporain.",
    descriptionAr:
      "خطوط دائرية ناعمة وقماش مخملي فخم: كنبة لاونج تمنح صالونك لمسة عصرية دافئة.",
  },
  {
    name: "Fauteuil Bouclette Nova",
    nameAr: "فوتوي بوكليت نوفا",
    cat: "canapes",
    price: 2190,
    compare: 2690,
    stock: 12,
    featured: true,
    images: [photo("armchair-nova-boucle.jpg"), photo("boucle-rattan-pair.jpg")],
    videoUrl: video("armchair-reel.mp4"),
    model3d: "armchair",
    colors: ["Blanc cassé", "Caramel", "Vert sauge"],
    dimensions: "L 82 × P 80 × H 76 cm",
    material: "Tissu bouclette laineux, socle bois noyer massif",
    description:
      "Un fauteuil cocooning à la silhouette sculpturale enveloppante. Idéal en coin lecture ou en duo autour d'une table basse en travertin.",
    descriptionAr:
      "فوتوي مريح بتصميم نحتي يحتضنك. مثالي لركن القراءة أو كزوج حول طاولة الصالون.",
  },
  {
    name: "Fauteuil Rotin Riad",
    nameAr: "فوتوي الخيزران رياض",
    cat: "canapes",
    price: 1490,
    stock: 10,
    images: [photo("armchair-riad-rattan.jpg"), photo("boucle-rattan-pair.jpg")],
    videoUrl: video("armchair-reel.mp4"),
    model3d: "armchair",
    colors: ["Naturel", "Chêne naturel", "Beige"],
    dimensions: "L 74 × P 76 × H 88 cm",
    material: "Rotin naturel tressé main, coussin lin lavé",
    description:
      "Tressé à la main par nos artisans, le fauteuil Riad apporte une chaleur solaire et authentique aussi bien dans un salon que sur une terrasse couverte.",
    descriptionAr:
      "منسوج يدوياً من طرف حرفيينا، يضفي فوتوي رياض دفئاً وأصالة طبيعية لصالونك أو التراس.",
  },
  {
    name: "Lit Capitonné Royal 160",
    nameAr: "سرير رويال المبطن 160",
    cat: "chambre",
    price: 6900,
    compare: 7900,
    stock: 5,
    featured: true,
    images: [photo("royal-bed.jpg"), photo("bed-royal-detail.jpg")],
    videoUrl: video("bed-reel.mp4"),
    model3d: "bed",
    colors: ["Gris perle", "Beige sable", "Vert émeraude", "Bleu nuit"],
    dimensions: "160 × 200 cm · tête de lit H 140 cm",
    material: "Velours mat soyeux, sommier à lattes renforcé inclus",
    description:
      "Une tête de lit haute à cannelures verticales majestueuses pour une chambre digne d'un riad 5 étoiles. Sommier à lattes inclus, coffre disponible sur demande.",
    descriptionAr:
      "رأس سرير عالٍ ومبطن بخطوط عمودية فاخرة لغرفة نوم بطابع فندقي راقٍ. القاعدة الخشبية متضمنة.",
  },
  {
    name: "Lit Suite Majorelle 180",
    nameAr: "سرير سويت ماجوريل 180",
    cat: "chambre",
    price: 8400,
    stock: 4,
    images: [photo("bed-royal-detail.jpg"), photo("royal-bed.jpg")],
    videoUrl: video("bed-reel.mp4"),
    model3d: "bed",
    colors: ["Beige", "Terracotta", "Gris clair"],
    dimensions: "180 × 200 cm · King Size",
    material: "Tissu lin & velours, structure bois massif",
    description:
      "Format King Size pensé pour un confort absolu, finitions passepoilées et pieds discrets en laiton brossé.",
    descriptionAr:
      "حجم كينغ سايز لراحة مطلقة، مع تشطيبات أنيقة وأرجل من النحاس المصقول.",
  },
  {
    name: "Table de chevet Atlas Cèdre",
    nameAr: "طاولة سرير أطلس من الأرز",
    cat: "chambre",
    price: 890,
    stock: 20,
    images: [photo("nightstand-atlas.jpg"), photo("royal-bed.jpg")],
    videoUrl: video("bed-reel.mp4"),
    model3d: "coffee-table",
    colors: ["Chêne naturel", "Noyer"],
    dimensions: "L 50 × P 40 × H 58 cm",
    material: "Bois de cèdre massif sculpté main",
    description:
      "Chevet artisanal sculpté à la main avec tiroir et placard, finition bois naturel ciré à la cire d'abeille.",
    descriptionAr:
      "طاولة سرير تقليدية منقوشة يدوياً بدرج وخزانة، بلمسة خشب طبيعي مصقول.",
  },
  {
    name: "Table à manger Cèdre 6 places",
    nameAr: "طاولة طعام أرز 6 أشخاص",
    cat: "salle-a-manger",
    price: 5900,
    compare: 6800,
    stock: 4,
    featured: true,
    images: [photo("cedar-dining.jpg"), photo("table-cedar-detail.jpg")],
    videoUrl: video("dining-reel.mp4"),
    model3d: "dining-table",
    colors: ["Chêne naturel", "Noyer"],
    dimensions: "L 200 × l 95 × H 76 cm",
    material: "Bois de cèdre massif de l'Atlas",
    description:
      "Une table conviviale au plateau épais en bois massif pour partager de beaux repas. Chaque pièce révèle un veinage organique unique.",
    descriptionAr:
      "طاولة طعام فخمة من خشب الأرز الصلب لمشاركة أجمل اللحظات العائلية. كل قطعة فريدة بعروقها الطبيعية.",
  },
  {
    name: "Chaise Velours Céline (lot de 2)",
    nameAr: "كرسي سيلين مخمل (زوج)",
    cat: "salle-a-manger",
    price: 1590,
    compare: 1990,
    stock: 15,
    images: [photo("chair-celine-velvet.jpg"), photo("cedar-dining.jpg")],
    videoUrl: video("dining-reel.mp4"),
    model3d: "armchair",
    colors: ["Moutarde", "Vert olive", "Rose poudré", "Beige"],
    dimensions: "L 50 × P 56 × H 83 cm",
    material: "Velours épais, pieds bois & métal",
    description:
      "Dossier ergonomique enveloppant et assise garnie de mousse haute densité pour prolonger les dîners en tout confort. Vendues par lot de deux.",
    descriptionAr:
      "ظهر مريح ومقعد بإسفنج عالي الكثافة لأمسيات عشاء مريحة. تباع كزوج.",
  },
  {
    name: "Buffet Zellige & Cannage",
    nameAr: "بوفي زليج وقصب طبيعي",
    cat: "tables",
    price: 4290,
    stock: 3,
    images: [photo("buffet-zellige-cane.jpg"), photo("cedar-dining.jpg")],
    videoUrl: video("dining-reel.mp4"),
    model3d: "dining-table",
    colors: ["Chêne naturel", "Noyer"],
    dimensions: "L 165 × P 45 × H 82 cm",
    material: "Bois massif, portes en cannage rotin naturel",
    description:
      "Buffet 4 portes au cannage naturel ajouré, parfait pour ranger votre vaisselle tout en structurant la salle à manger.",
    descriptionAr:
      "بوفي بأربعة أبواب من القصب الطبيعي المنسوج، مثالي لترتيب الأواني مع لمسة ديكور راقية.",
  },
  {
    name: "Table basse Travertin Sculpturale",
    nameAr: "طاولة صالون ترافرتين منحوتة",
    cat: "tables",
    price: 2490,
    compare: 2990,
    stock: 7,
    featured: true,
    images: [photo("table-travertine-round.jpg"), photo("travertine-decor.jpg"), photo("salon-table-detail.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "coffee-table",
    colors: ["Travertin", "Beige sable"],
    dimensions: "Ø 95 × H 36 cm",
    material: "Pierre travertin naturelle adoucie",
    description:
      "Une pièce maîtresse en pierre travertin naturelle aux bords bruts ciselés, posée sur un piétement architectural croisé.",
    descriptionAr:
      "قطعة فنية من حجر الترافرتين الطبيعي بحواف منحوتة وقاعدة معمارية متقاطعة تخطف الأنظار.",
  },
  {
    name: "Table basse Flûtée Riad",
    nameAr: "طاولة صالون ترافرتين رياض",
    cat: "tables",
    price: 2890,
    stock: 5,
    images: [photo("salon-table-detail.jpg"), photo("hero-salon.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "coffee-table",
    colors: ["Travertin", "Écru"],
    dimensions: "110 × 110 × H 34 cm",
    material: "Travertin naturel massif",
    description:
      "Format carré généreux avec piétement cannelé inspiré des colonnes de riads marocains.",
    descriptionAr:
      "تصميم مربع واسع بقاعدة مضلعة مستوحاة من أعمدة الرياضات المغربية.",
  },
  {
    name: "Miroir Arche Doré Laiton",
    nameAr: "مرآة القوس الذهبية من النحاس",
    cat: "decoration",
    price: 1190,
    compare: 1450,
    stock: 9,
    featured: true,
    images: [photo("mirror-arch-brass.jpg"), photo("travertine-decor.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "mirror",
    colors: ["Laiton doré", "Noir"],
    dimensions: "65 × 135 cm",
    material: "Laiton massif ciselé main, verre haute clarté",
    description:
      "Un miroir en arche polylobée inspiré des palais de Fès et Marrakech, parfait pour agrandir l'espace et capter la lumière naturelle.",
    descriptionAr:
      "مرآة على شكل قوس مغربي أصيل من النحاس المنقوش، لتوسيع المساحة وعكس الإضاءة الطبيعية.",
  },
  {
    name: "Vase en céramique Safi Bleu Royal",
    nameAr: "مزهرية فخار آسفي الأزرق الملكي",
    cat: "decoration",
    price: 340,
    stock: 30,
    images: [photo("vase-lantern-safi.jpg"), photo("travertine-decor.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "mirror",
    colors: ["Bleu", "Blanc", "Terracotta"],
    dimensions: "H 34 cm · Ø 22 cm",
    material: "Céramique façonnée et peinte à la main",
    description:
      "Vase façonné, gravé et émaillé à la main par nos maîtres potiers de Safi. Sublime seul ou garni de branches d'olivier.",
    descriptionAr:
      "مزهرية مصنوعة ومزخرفة ومزججة يدوياً من طرف معلمي الفخار بآسفي.",
  },
  {
    name: "Pouf en cuir brodé Fès",
    nameAr: "بوف جلد فاسي مطروز",
    cat: "decoration",
    price: 490,
    compare: 620,
    stock: 25,
    images: [photo("pouf-leather-camel.jpg"), photo("travertine-decor.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "armchair",
    colors: ["Camel", "Blanc", "Noir", "Terracotta"],
    dimensions: "Ø 54 × H 32 cm",
    material: "Cuir pleine fleur tanné végétal, broderie soie",
    description:
      "Pouf marocain authentique en cuir souple surpiqué et brodé à la main. Livré rembourré ou vide selon votre préférence.",
    descriptionAr:
      "بوف مغربي أصيل من الجلد الطبيعي المطروز يدوياً، متوفر مع الحشو أو فارغاً حسب اختيارك.",
  },
  {
    name: "Tapis Beni Ouarain Atlas",
    nameAr: "زربية بني وراين الأطلس",
    cat: "tapis-textiles",
    price: 3200,
    compare: 3800,
    stock: 4,
    featured: true,
    images: [photo("rug-beni-ouarain.jpg"), photo("boucle-rattan-pair.jpg"), photo("hero-salon.jpg")],
    videoUrl: video("textile-reel.mp4"),
    model3d: "coffee-table",
    colors: ["Écru & noir", "Beige sable"],
    dimensions: "200 × 300 cm",
    material: "100% laine vierge naturelle, noué main",
    description:
      "Tapis berbère authentique noué à la main dans le Moyen Atlas. Laine épaisse ultra-douce aux losanges graphiques intemporels.",
    descriptionAr:
      "زربية أمازيغية أصيلة منسوجة يدوياً في الأطلس المتوسط من الصوف الطبيعي الكثيف والناعم.",
  },
  {
    name: "Set de coussins Berbères (lot de 2)",
    nameAr: "طقم مخدات أمازيغية (زوج)",
    cat: "tapis-textiles",
    price: 390,
    stock: 40,
    images: [photo("salon-lina-detail.jpg"), photo("velvet-sofa.jpg")],
    videoUrl: video("textile-reel.mp4"),
    model3d: "sofa",
    colors: ["Terracotta", "Écru & noir", "Beige sable"],
    dimensions: "45 × 45 cm · lot de 2 avec garnissage",
    material: "Coton & laine tissés à la main",
    description:
      "Duo de coussins tissés aux motifs géométriques berbères, garnissage plumes & fibres inclus.",
    descriptionAr:
      "مخدتان منسوجتان بزخارف أمازيغية أصيلة مع الحشو الفاخر.",
  },
  {
    name: "Lanterne Royale en Cuivre Ciselé",
    nameAr: "فانوس ملكي من النحاس المنقوش",
    cat: "luminaires",
    price: 790,
    compare: 950,
    stock: 16,
    featured: true,
    images: [photo("lantern-pendant-gold.jpg"), photo("vase-lantern-safi.jpg")],
    videoUrl: video("lighting-reel.mp4"),
    model3d: "lamp",
    colors: ["Laiton doré", "Cuivre brossé"],
    dimensions: "H 52 cm · Ø 32 cm",
    material: "Cuivre & laiton ajouré à la main",
    description:
      "Lanterne marocaine ciselée à la main qui projette une dentelle d'ombres et de lumière dorée sur vos murs dès la tombée du soir.",
    descriptionAr:
      "فانوس مغربي منقوش يدوياً يعكس زخارف ضوئية ساحرة ودافئة على جدران منزلك.",
  },
  {
    name: "Lampadaire Arc Laiton Brossé",
    nameAr: "مصباح أرضي قوس نحاسي",
    cat: "luminaires",
    price: 1890,
    compare: 2290,
    stock: 6,
    images: [photo("lamp-arc-brass.jpg"), photo("velvet-sofa.jpg")],
    videoUrl: video("lighting-reel.mp4"),
    model3d: "lamp",
    colors: ["Laiton doré", "Noir"],
    dimensions: "H 195 cm · portée 110 cm",
    material: "Laiton brossé, abat-jour lin naturel, socle lesté",
    description:
      "Un lampadaire arc au dessin sculptural pour surplomber élégamment un canapé d'angle ou un fauteuil de lecture.",
    descriptionAr:
      "مصباح أرضي بتصميم قوس أنيق لإنارة ركن الكنبة بضوء دافئ وهادئ.",
  },
  {
    name: "Suspension Verre & Fer Forgé Palma",
    nameAr: "ثريا زجاج وحديد مطروق بالما",
    cat: "luminaires",
    price: 1150,
    stock: 9,
    images: [photo("cedar-dining.jpg"), photo("lantern-pendant-gold.jpg")],
    videoUrl: video("lighting-reel.mp4"),
    model3d: "lamp",
    colors: ["Noir", "Cuivre brossé"],
    dimensions: "Ø 45 × H 50 cm",
    material: "Fer forgé patiné, verre soufflé",
    description:
      "Suspension artisanale qui diffuse une lumière douce et chaleureuse au-dessus d'une table à manger ou dans une entrée.",
    descriptionAr:
      "ثريا تقليدية من الحديد المطروق والزجاج تنشر ضوءاً دافئاً فوق طاولة الطعام.",
  },
  {
    name: "Lanterne de Table Médina",
    nameAr: "فانوس طاولة المدينة",
    cat: "luminaires",
    price: 520,
    stock: 22,
    images: [photo("vase-lantern-safi.jpg"), photo("travertine-decor.jpg")],
    videoUrl: video("lighting-reel.mp4"),
    model3d: "lamp",
    colors: ["Cuivre brossé", "Laiton doré"],
    dimensions: "H 36 cm",
    material: "Cuivre martelé main",
    description:
      "Lanterne d'ambiance à poser sur une table basse ou une console pour créer instantanément une atmosphère chaleureuse.",
    descriptionAr:
      "فانوس أنيق يوضع على طاولة الصالون لإضفاء أجواء دافئة ومريحة.",
  },
  {
    name: "Console Entrée Travertin & Laiton",
    nameAr: "كونسول مدخل ترافرتين ونحاس",
    cat: "tables",
    price: 3490,
    compare: 3990,
    stock: 5,
    images: [photo("travertine-decor.jpg"), photo("mirror-arch-brass.jpg")],
    videoUrl: video("travertine-reel.mp4"),
    model3d: "mirror",
    colors: ["Travertin", "Laiton doré"],
    dimensions: "L 120 × P 38 × H 82 cm",
    material: "Pierre travertin, structure laiton brossé",
    description:
      "Console fine et aérienne parfaite pour accueillir un miroir arche et vos objets de décoration dès l'entrée.",
    descriptionAr:
      "كونسول أنيق ومناسب لمدخل المنزل مع مرآة القوس وقطع الديكور الفاخرة.",
  },
];

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seedCatalogue() {
  const catIds = new Map<string, number>();
  for (const [i, c] of CATEGORIES.entries()) {
    const [row] = await db.insert(schema.categories).values({ ...c, sortOrder: i }).returning();
    catIds.set(c.slug, row.id);
  }
  const now = Math.floor(Date.now() / 1000);
  for (const [i, p] of PRODUCTS.entries()) {
    await db.insert(schema.products).values({
      name: p.name,
      nameAr: p.nameAr,
      slug: slugify(p.name),
      description: p.description,
      descriptionAr: p.descriptionAr,
      price: p.price,
      compareAtPrice: p.compare ?? null,
      stock: p.stock,
      sku: `AZ-${String(i + 1).padStart(3, "0")}`,
      categoryId: catIds.get(p.cat) ?? null,
      images: p.images,
      videoUrl: p.videoUrl,
      model3d: p.model3d,
      colors: p.colors ?? [],
      dimensions: p.dimensions ?? null,
      material: p.material ?? null,
      featured: !!p.featured,
      active: true,
      createdAt: new Date((now - i * 86400 * 2) * 1000),
      updatedAt: new Date((now - i * 86400 * 2) * 1000),
    });
  }
  console.log(`✓ ${CATEGORIES.length} catégories et ${PRODUCTS.length} produits (photos + vidéos + 3D)`);
}

async function seedDemoOrders() {
  const prods = await db.select().from(schema.products);
  const names = [
    "Salma Benali",
    "Youssef El Amrani",
    "Imane Tazi",
    "Karim Berrada",
    "Nadia Ouazzani",
    "Omar Chraibi",
    "Hajar Alaoui",
    "Mehdi Bennis",
    "Sara Idrissi",
    "Anas Fassi",
  ];
  const cities = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Kénitra", "Meknès"];
  const statuses = [
    "delivered",
    "delivered",
    "delivered",
    "shipped",
    "confirmed",
    "preparing",
    "new",
    "new",
    "cancelled",
    "delivered",
  ] as const;
  const now = Date.now();
  for (let i = 0; i < 30; i++) {
    const n = 1 + (i % 3);
    const picked = Array.from({ length: n }, (_, k) => prods[(i * 7 + k * 5) % prods.length]);
    const items = picked.map((p, k) => ({ p, qty: 1 + ((i + k) % 2) }));
    const subtotal = items.reduce((s, x) => s + x.p.price * x.qty, 0);
    const shipping = subtotal >= 3000 ? 0 : 49;
    const status = statuses[i % statuses.length];
    const created = new Date(now - (i * 0.95 + 0.2) * 86400000);
    const [order] = await db
      .insert(schema.orders)
      .values({
        number: `AZ${10001 + i}`,
        customerName: names[i % names.length],
        phone: `06${String(10000000 + ((i * 7919) % 89999999)).padStart(8, "0")}`,
        city: cities[i % cities.length],
        address: `${12 + i} Rue des Orangers, Quartier ${["Maârif", "Agdal", "Guéliz", "Malabata", "Hay Riad"][i % 5]}`,
        subtotal,
        shippingFee: shipping,
        total: subtotal + shipping,
        status,
        createdAt: created,
        updatedAt: created,
      })
      .returning();
    await db.insert(schema.orderItems).values(
      items.map((x) => ({
        orderId: order.id,
        productId: x.p.id,
        name: x.p.name,
        image: x.p.images[0] ?? null,
        price: x.p.price,
        quantity: x.qty,
        color: x.p.colors[0] ?? null,
      })),
    );
    await db.insert(schema.orderEvents).values({ orderId: order.id, status: "new", createdAt: created });
    if (status !== "new") {
      await db.insert(schema.orderEvents).values({
        orderId: order.id,
        status,
        createdAt: new Date(created.getTime() + 3600_000 * 18),
      });
    }
  }
  console.log("✓ 30 commandes de démonstration");
}

async function seedDemoMessages() {
  const existing = await db.select({ n: sql<number>`count(*)` }).from(schema.messages);
  if (Number(existing[0]?.n ?? 0) > 0) return;
  await db.insert(schema.messages).values([
    {
      name: "Kenza El Fassi",
      phone: "0661442290",
      email: "kenza.fassi@example.ma",
      message: "Bonjour, est-il possible de commander le Salon Lina en 7,5 mètres sur mesure pour notre villa à Bouskoura ?",
      read: false,
    },
    {
      name: "Reda Bennani",
      phone: "0663891023",
      email: "reda.bennani@example.ma",
      message: "Salam, j'ai testé la vue 3D du Canapé Oslo en Vert sauge, livrez-vous à Rabat cette semaine ?",
      read: false,
    },
  ]);
  console.log("✓ Messages clients de démonstration");
}

async function main() {
  const url = process.env.DATABASE_URL ?? "file:./data/azizi.db";
  if (url.startsWith("file:")) fs.mkdirSync("./data", { recursive: true });

  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✓ Base de données à jour");

  const reset = process.argv.includes("--reset-demo");
  if (reset) {
    await db.delete(schema.orderEvents);
    await db.delete(schema.orderItems);
    await db.delete(schema.orders);
    await db.delete(schema.products);
    await db.delete(schema.categories);
    await db.delete(schema.coupons);
    await db.delete(schema.messages);
    await db.delete(schema.settings);
    console.log("✓ Données réinitialisées");
  }

  const [{ n: adminCount }] = await db.select({ n: sql<number>`count(*)` }).from(schema.admins);
  if (Number(adminCount) === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@azizihome.ma").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "azizi2026";
    await db.insert(schema.admins).values({
      name: "Administrateur",
      email,
      passwordHash: await bcrypt.hash(password, 10),
    });
    console.log(`✓ Compte admin créé : ${email} / ${password}`);
  }

  const [{ n: catCount }] = await db.select({ n: sql<number>`count(*)` }).from(schema.categories);
  if (Number(catCount) === 0 && !process.argv.includes("--no-demo")) {
    await seedCatalogue();
    await seedDemoOrders();
    await seedDemoMessages();
    await db
      .insert(schema.coupons)
      .values([
        { code: "BIENVENUE10", type: "percent", value: 10, minOrder: 1000 },
        { code: "AZIZI3D", type: "percent", value: 15, minOrder: 2500 },
        { code: "SHOWROOM300", type: "fixed", value: 300, minOrder: 3000 },
      ])
      .onConflictDoNothing();
    console.log("✓ Codes promo BIENVENUE10, AZIZI3D, SHOWROOM300");
  }

  const existing = await db.query.settings.findFirst();
  if (!existing) {
    await db.insert(schema.settings).values({ key: "store", value: DEFAULT_SETTINGS });
    console.log("✓ Paramètres par défaut (médias locaux haute résolution)");
  }
  console.log("Terminé.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
