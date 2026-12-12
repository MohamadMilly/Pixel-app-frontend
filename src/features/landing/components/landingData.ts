import {
  BookOpen,
  Crown,
  Handshake,
  Lightbulb,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Target,
  UserCheck,
  Video,
  type LucideIcon,
} from "lucide-react";

export interface LandingService {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface LandingFeatureItem {
  text: string;
  tier: "free" | "paid";
  isPrintRelated?: boolean;
}

export interface LandingSubject {
  name: string;
  teacher: string;
  telegramUrl: string;
  accentColor: string;
}

export interface LandingInitiative {
  title: string;
  description: string;
  telegramUrl: string;
}

export interface LandingValue {
  title: string;
  description: string;
  icon: LucideIcon;
  accentBorderClass: string;
}

export interface LandingManagementMember {
  name: string;
  role: string;
  icon: LucideIcon;
}

export interface LandingEngineer {
  name: string;
  githubUrl: string;
}

export const LANDING_LINKS = {
  telegramAddList: "https://t.me/addlist/AEJ5Lyhbq79jNGFk",
  youtube: "https://www.youtube.com/@PIXEL-8LEG",
  instagram:
    "https://www.instagram.com/pixel_educational_team?igsh=MTRpZDY2eHBvbjZrNg==",
  complaintsForm:
    "https://docs.google.com/forms/d/e/1FAIpQLSfQIXMOtpO6_6x2GWfcURddL371KyxTm35_kHKJQHj5yz817A/viewform?usp=header",
} as const;

export const LANDING_NAV_ITEMS = [
  { href: "#services", label: "خدماتنا" },
  { href: "#subjects", label: "المواد الدراسية" },
  { href: "#about", label: "من نحن" },
  { href: "#management", label: "كادر الإدارة" },
  { href: "#contact", label: "تواصل معنا" },
] as const;

export const LANDING_STATS = [
  { value: "+30 ألف", label: "طالب ومتابع في سوريا" },
  { value: "+35", label: "متطوعاً ومتطوعة جامعياً" },
  { value: "8 مواد", label: "تغطي منهاج البكالوريا" },
] as const;

export const LANDING_SERVICES: LandingService[] = [
  {
    title: "فيديوهات تعليمية",
    description:
      "شروحات مرئية شاملة ومبسطة لمنهاج البكالوريا العلمي عبر قناتنا على اليوتيوب.",
    icon: Video,
  },
  {
    title: "ملفات ونوطات دراسية",
    description:
      "ملخصات، ونماذج امتحانية، وبنوك أسئلة مصممة بدقة لمساعدتك على التفوق والمراجعة.",
    icon: BookOpen,
  },
  {
    title: "مناقشات علمية",
    description:
      "غرف تفاعلية على منصة التلغرام للإجابة عن كافة استفساراتكم ومناقشة الأفكار مع المدرّسين.",
    icon: MessageSquare,
  },
  {
    title: "استشارات ونصائح",
    description:
      "دعم نفسي وإرشادات دراسية متواصلة لمساعدتك في تنظيم وقتك وتجاوز ضغوط الامتحان.",
    icon: Lightbulb,
  },
];

export const LANDING_SERVICE_GUIDE: LandingFeatureItem[] = [
  { text: "شروحات لكامل المنهاج على يوتيوب", tier: "free" },
  { text: "الانضمام لمجموعات التلغرام التفاعلية", tier: "free" },
  { text: "التواصل مع خبراء في المواد على مدار الساعة", tier: "free" },
  { text: "قراءة النوطات بصيغة PDF", tier: "free" },
  { text: "متابعة خاصة للطلاب في مجموعات مغلقة", tier: "paid" },
  {
    text: "الحصول على النوطات والملفات ورقياً",
    tier: "paid",
    isPrintRelated: true,
  },
  { text: "دورات مكثفة ومراجعات خاصة", tier: "paid" },
  { text: "نماذج امتحانية حصرية مع سلالم التصحيح", tier: "paid" },
];

export const LANDING_SUBJECTS: LandingSubject[] = [
  {
    name: "اللغة الإنكليزية",
    teacher: "حسن عواطه",
    telegramUrl: "https://t.me/Pixel_English",
    accentColor: "#663399",
  },
  {
    name: "الرياضيات",
    teacher: "ضياء قره بللي",
    telegramUrl: "https://t.me/pixel_math",
    accentColor: "#EAB308",
  },
  {
    name: "اللغة العربية",
    teacher: "معاذ عبد الرحمن",
    telegramUrl: "https://t.me/pixel_team_of_Arabic",
    accentColor: "#94A3B8",
  },
  {
    name: "الفيزياء",
    teacher: "مايا البكور",
    telegramUrl: "https://t.me/Pixel_Physics",
    accentColor: "#00AAEE",
  },
  {
    name: "الكيمياء",
    teacher: "إياس قدوري",
    telegramUrl: "https://t.me/pixel_Chemistry",
    accentColor: "#06B6D4",
  },
  {
    name: "اللغة الفرنسية",
    teacher: "رامي حبيب",
    telegramUrl: "https://t.me/Pixel_French",
    accentColor: "#EC4899",
  },
  {
    name: "العلوم",
    teacher: "أمير الحسين",
    telegramUrl: "https://t.me/science_team_2024",
    accentColor: "#2E8B57",
  },
  {
    name: "التربية الدينية",
    teacher: "طارق صواب",
    telegramUrl: "https://t.me/Pixel_ISLamia",
    accentColor: "#9F4B50",
  },
];

export const LANDING_INITIATIVES: LandingInitiative[] = [
  {
    title: "مبادرة إصلاح",
    description:
      "قناة مختصة بالنصائح التوعوية والاجتماعية بعيداً عن الدراسة والمحتوى العلمي",
    telegramUrl: "https://t.me/Pixel_Team_SAB",
  },
  {
    title: "نفحات قرآنية",
    description: "مجموعة مخصصة للختمات القرآنية الجماعية بين جميع الأعضاء",
    telegramUrl: "https://t.me/cYfdbFEoGrQ4YzMy",
  },
];

export const LANDING_STORY = {
  paragraphs: [
    "لم نبدأ كمؤسسة تعليمية تقليدية، بل كفكرة شبابية طموحة ولدت في عام 2021 من رحم المعاناة التي يعيشها الطالب السوري. لاحظنا التحديات المادية وصعوبة الوصول إلى مصادر تعليمية موثوقة، فقررنا أن نكون التغيير الذي نود رؤيته.",
    "اليوم، يفتخر فريق بكسل بضمه أكثر من 35 متطوعاً ومتطوعة من خيرة الشباب الجامعي المبدع من مختلف المحافظات السورية. نحن نعمل كجهة داعمة ومساندة للجهود التعليمية الرسمية، لتقديم شروحات علمية شاملة ومجانية (أو شبه مجانية) لمنهاج الشهادة الثانوية (البكالوريا) عبر منصات التواصل الاجتماعي، لنكون الرفيق الأكاديمي والنفسي للطالب حتى باب الامتحان.",
  ],
  vision: [
    "نطمح لأن نكون أكبر مبادرة شبابية سورية رائدة في تقديم الخدمات التعليمية والتوعوية.",
    "نسعى لتشمل خدماتنا كافة المحافظات السورية من أقصاها إلى أقصاها، والمساهمة الفعالة في بناء جيل متفوق علمياً، واثق بنفسه، وقادر على بناء مستقبله ومستقبل وطنه.",
  ],
  achievements: [
    "تقديم الفائدة لأكثر من 30 ألف طالب ومتابع على مختلف المنصات، والعدد بازدياد.",
    "تأسيس وإدارة أكبر مجموعة تفاعلية لطلاب البكالوريا على مستوى سوريا عبر التلغرام.",
    'الريادة في تكريس ونجاح نموذج "الفرق التعليمية التطوعية" كبديل حقيقي للمعاهد المكلفة.',
  ],
} as const;

export const LANDING_VALUES: LandingValue[] = [
  {
    title: "التفرد",
    description:
      "نسعى دائماً لتقديم المعلومة والشروحات بأساليب مبتكرة وغير تقليدية تكسر ملل الدراسة.",
    icon: Sparkles,
    accentBorderClass: "border-r-amber-400",
  },
  {
    title: "التعاون",
    description:
      "نؤمن بأن قوة الفريق تكمن في تكاتف أعضائه، والعمل بروح العائلة الواحدة لخدمة الطلاب.",
    icon: Handshake,
    accentBorderClass: "border-r-sky-500",
  },
  {
    title: "الثقة",
    description:
      "نبني جسوراً من الثقة مع طلابنا من خلال المصداقية العالية في كل معلومة وملف نقدمه.",
    icon: ShieldCheck,
    accentBorderClass: "border-r-emerald-500",
  },
  {
    title: "التجدد",
    description:
      "نواكب أحدث طرق التعليم، ونقوم بتحديث نوطاتنا وأساليبنا باستمرار لتلائم احتياجات الدفعات الجديدة.",
    icon: RefreshCw,
    accentBorderClass: "border-r-pink-500",
  },
  {
    title: "الأخلاق",
    description:
      "نلتزم بأعلى المعايير الأخلاقية والمهنية، ونحرص على غرس القيم النبيلة والاحترام المتبادل في مجتمعنا.",
    icon: Scale,
    accentBorderClass: "border-r-rose-700",
  },
  {
    title: "التفاؤل",
    description:
      "نزرع الأمل والإيجابية في قلوب طلابنا، لنساعدهم على تخطي ضغوط الامتحانات بروح معنوية عالية.",
    icon: Sun,
    accentBorderClass: "border-r-orange-500",
  },
  {
    title: "الإيمان بالشباب",
    description:
      "نثق ثقة عميقة بطاقات الشباب السوري وقدرته على تجاوز الصعاب، وصناعة التغيير، وبناء مستقبل مشرق.",
    icon: Sprout,
    accentBorderClass: "border-r-teal-500",
  },
];

export const LANDING_STRATEGIC_GOALS: string[] = [
  "مساعدة طلاب الشهادة الثانوية على اجتياز هذه المرحلة وتوفير مصادر دراسية مجانية بأعلى معايير الجودة.",
  "تقديم بدائل تعليمية موثوقة للطلاب الذين تحول ظروفهم المادية دون الالتحاق بالمعاهد والدورات الخاصة.",
  "تخفيف الأعباء المادية عن كاهل الأسر السورية ومحاربة ظاهرة الاستغلال المادي في قطاع التعليم.",
  "ترسيخ ثقافة العمل التطوعي وتنمية حس المسؤولية المجتمعية لدى فئة الشباب السوري الجامعي.",
  "دعم قطاع التعليم وسد العجز الناتج عن تضرر البنى التحتية، إيماناً منا بأهمية استمرار المسيرة التعليمية وبناء الأجيال رغم التحديات.",
  "تقديم الدعم النفسي والإرشاد الأكاديمي المستمر للطلاب لمساعدتهم على تجاوز رهبة الامتحانات وتنظيم وقتهم بفعالية.",
  "توظيف التكنولوجيا الحديثة ومنصات التواصل الاجتماعي لخلق بيئة تعليمية تفاعلية تكسر حواجز المكان والزمان.",
  "ضمان تكافؤ الفرص التعليمية من خلال إيصال المحتوى العلمي المتميز لكافة الطلاب، حتى في المحافظات والمناطق النائية.",
  "التطوير المستمر لأساليب الشرح والمحتوى العلمي لتواكب أحدث التغييرات والتحديثات في النظام التعليمي السوري.",
];

export const LANDING_MANAGEMENT: LandingManagementMember[] = [
  {
    name: "بدر الدين زعتور",
    role: "مؤسس الفريق",
    icon: Crown,
  },
  {
    name: "محمد اياس قدوري",
    role: "مدير الفريق",
    icon: Target,
  },
  {
    name: "محمد ضياء قره بللي",
    role: "مسؤول الاعلانات والتعاونات",
    icon: Megaphone,
  },
  {
    name: "أمير الحسين",
    role: "عضو إدارة",
    icon: UserCheck,
  },
  {
    name: "هدى الرحمن عوض",
    role: "عضو إدارة",
    icon: UserCheck,
  },
  {
    name: "مايا البكور",
    role: "عضو إدارة",
    icon: UserCheck,
  },
];

export const LANDING_ENGINEERS: LandingEngineer[] = [
  { name: "مروان نويلاتي", githubUrl: "https://github.com/MarwanNuwelati" },
  { name: "محمد كشول مللي", githubUrl: "https://github.com/MohamadMilly" },
];
