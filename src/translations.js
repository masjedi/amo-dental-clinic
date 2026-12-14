import { containedServiceImage } from "./servicePresentation";
import {
  HeartPulse,
  ShieldPlus,
  Smile,
  Wrench,
  Stethoscope,
  Baby,
  Wand2,
  Droplets,
  ScanLine,
  Gem,
  Palette,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";

import chairImage from "./assets/images/optimized/chair.webp";
import childrenDentistryImage from "./assets/images/optimized/children-dentistry.webp";
import ceramicAestheticImage from "./assets/images/optimized/alignment-care.webp";
import deepCleaningImage from "./assets/images/optimized/deep-cleaning.webp";
import differentTeethImage from "./assets/images/optimized/different-teeth.webp";
import endpointPrecisionImage from "./assets/images/optimized/endpoint-precession.webp";
import grindersImage from "./assets/images/optimized/grinders.webp";
import labImage from "./assets/images/Lab.avif";
import alignmentCareImage from "./assets/images/optimized/alignment-care.webp";
import conservativeVeneerImage from "./assets/images/optimized/conservitive-veneer.webp";
import orthodancyImage from "./assets/images/optimized/orthodancy.webp";
import smileDetailingImage from "./assets/images/optimized/smile-detailing.webp";
import upperJawImage from "./assets/images/optimized/deep-cleaning.webp";

export const translations = {
  en: {
    meta: {
      code: "en",
      dir: "ltr",
      label: "English",
      shortLabel: "EN",
    },

    navLinks: [
      { name: "Home", href: "#home" },
      { name: "Services", href: "#services" },
      { name: "About", href: "#about" },
      { name: "Contact", href: "#contact" },
    ],

    reviews: {
      nav: "Reviews",
      badge: "GOOGLE REVIEWS",
      title: "What our patients say",
      description: "A selection of patient reviews from Google.",
      anonymous: "Anonymous",
      ratingOnly: "Rating without a written review",
      more: "Read more",
      less: "Show less",
      load: "Show more reviews",
      loading: "Loading reviews…",
      error: "Could not load more reviews. Please try again.",
      read: "Read all reviews on Google",
      write: "Write a Google review",
    },

    ui: {
      skip: "Skip to content",
      call: "Call",
      request: "Request a visit",
      book: "Request this treatment",
      hours: "Opening hours",
      closed: "Closed",
      directions: "Get directions",
      close: "Close",
      showAll: "View all treatments",
      showLess: "Show fewer treatments",
      consult: "General consultation",
      service: "Treatment",
      date: "Preferred date (optional)",
      time: "Preferred time (Kabul)",
      any: "Any available time",
      continue: "Continue to WhatsApp",
      intent: "Hello, I’d like to request an appointment.",
      note: "Review the message in WhatsApp and send it to the clinic. Your appointment is booked only after the clinic confirms.",
      privacy: "The link shares your selection with WhatsApp. Leave medical details out of your message. You can also call the clinic.",
      invalid: "Choose a future time during opening hours.",
      faq: "Before your visit",
      questions: "Common questions",
      faqItems: [
        ["How do I request an appointment?", "Call the clinic or choose a treatment and send a request through WhatsApp. Wait for the clinic to confirm a time before you travel."],
        ["What if I don’t know which treatment I need?", "Choose a general consultation. You can discuss your needs with the dentist at your visit."],
        ["How can I check fees and payment options?", "Contact the clinic before your visit to ask about consultation fees, treatment estimates and accepted payment methods."],
      ],
      view: "View details",
      gallery: "View photos",
      slide: "Photo",
      welcome: "Visiting for the first time? Ask the clinic what to bring when you confirm your appointment.",
      noServices: "Contact the clinic for information about current treatments.",
      whatsappUs: "WhatsApp Us",
      toggleTheme: "Toggle theme",
      toggleMenu: "Toggle menu",
      previousSlide: "Previous slide",
      nextSlide: "Next slide",
      pauseSlides: "Pause slideshow",
      playSlides: "Play slideshow",
      bookConsultation: "Request a visit",
      exploreServices: "Explore Services",
      featuredCare: "Our approach",
      dentalExperience: "Care for the whole family",
      approachSummary: "We explain your options and help you choose the care that fits your needs.",
      dentalExperienceText:
        "From a child’s first visit to restoring a smile, our team helps you understand your options before treatment.",
      navigation: "Navigation",
      contact: "Contact",
      contactDeveloper: "Contact Developer",
      backToTop: "Back to top",
      locationMap: "Location Map",
      mapNote: "",
      allRightsReserved: "All rights reserved.",
      language: "Language",
      clinicAddress: "Clinic Address",
      phone: "Phone",
      email: "Email",
      whatsapp: "WhatsApp",
      leadDentist: "Lead Dentist",
      specialization: "Specialization",
      professionalMembership: "Professional Membership",
      experience: "Experience",
    },

    logo: {
      title: "Sharifi",
      subtitle: "Dental Clinic",
    },

    slides: [
      {
        image: labImage,
        title: "Professional dental care with comfort and precision",
        subtitle:
          "Sharifi Dental Clinic in Kunduz provides modern restorative, cosmetic, and family dental treatments in a clean and welcoming environment.",
      },
      {
        image: chairImage,
        title: "Modern smile care for children and adults",
        subtitle:
          "Led by Dr. Mohammadullah Sharifi, the clinic focuses on trusted treatment, aesthetic results, and patient-friendly care.",
      },
      {
        image: upperJawImage,
        title: "From oral treatment to advanced cosmetic dentistry",
        subtitle:
          "Quality materials, advanced techniques, and dedicated care for healthy, confident smiles in Kunduz, Afghanistan.",
      },
    ],

    services: [
      {
        title: "Treatment of oral cavity and gum diseases",
        icon: HeartPulse,
        eyebrow: "Periodontal care",
        summary:
          "Structured diagnosis and gum-focused treatment designed to reduce discomfort, control infection, and support long-term oral stability.",
        highlights: [
          "Gum health assessment",
          "Inflammation control",
          "Preventive follow-up",
        ],
        image: chairImage,
      },
      {
        title: "Dental fillings with advanced world-class materials",
        icon: ShieldPlus,
        eyebrow: "Restorative fillings",
        summary:
          "Tooth-colored restorations are planned to preserve structure, seal decay, and restore a natural look with durable modern materials.",
        highlights: [
          "Minimally invasive prep",
          "Shade-matched finish",
          "Durable bonding",
        ],
        image: labImage,
      },
      {
        title: "Fixed and removable dentures",
        icon: Smile,
        eyebrow: "Smile restoration",
        summary:
          "Comfortable fixed and removable denture solutions help restore bite balance, facial support, and day-to-day confidence.",
        highlights: [
          "Bite re-establishment",
          "Custom fit planning",
          "Natural smile profile",
        ],
        image: alignmentCareImage,
      },
      {
        title: "Tooth extractions, including impacted wisdom teeth",
        icon: Wrench,
        eyebrow: "Oral surgery",
        summary:
          "Careful extraction protocols focus on safety, comfort, and clean healing for routine teeth and more complex wisdom tooth cases.",
        highlights: [
          "Careful case review",
          "Comfort-first procedure",
          "Healing guidance",
        ],
        image: upperJawImage,
      },
      {
        title: "Root canal treatment (RCT)",
        icon: Stethoscope,
        eyebrow: "Endodontic precision",
        summary:
          "Root canal therapy is delivered with precision to relieve pain, remove infection, and preserve the natural tooth whenever possible.",
        highlights: [
          "Pain relief planning",
          "Infection management",
          "Tooth preservation",
        ],
        image: endpointPrecisionImage,
      },
      {
        title: "Pediatric dentistry",
        icon: Baby,
        eyebrow: "Children's dentistry",
        summary:
          "Gentle, reassuring dental care for children with an emphasis on comfort, early prevention, and healthy habits from the start.",
        highlights: [
          "Friendly chairside care",
          "Early prevention",
          "Parent guidance",
        ],
        image: childrenDentistryImage,
      },
      {
        title: "Teeth whitening with bleaching method",
        icon: Wand2,
        eyebrow: "Smile brightening",
        summary:
          "Professional bleaching treatments are tailored to brighten smiles more evenly while keeping the process controlled and patient-aware.",
        highlights: [
          "Tone improvement",
          "Controlled sessions",
          "Smile enhancement",
        ],
        image: differentTeethImage,
      },
      {
        title: "Ultrasonic scaling and dental cleaning",
        icon: Droplets,
        eyebrow: "Deep cleaning",
        summary:
          "Ultrasonic scaling and cleaning remove buildup efficiently, refresh the smile, and support stronger gum and overall oral health.",
        highlights: ["Tartar removal", "Surface polishing", "Fresh oral feel"],
        image: deepCleaningImage,
      },
      {
        title: "Orthodontics for misaligned teeth",
        icon: ScanLine,
        eyebrow: "Alignment care",
        summary:
          "Orthodontic planning helps improve tooth position, bite harmony, and smile symmetry with a structured treatment pathway.",
        highlights: [
          "Bite evaluation",
          "Alignment strategy",
          "Progress monitoring",
        ],
        image: orthodancyImage,
      },
      {
        title: "Tooth gems for smile enhancement",
        icon: Gem,
        eyebrow: "Smile detailing",
        summary:
          "For patients seeking a cosmetic accent, tooth gem placement adds a subtle decorative touch with a clean and polished finish.",
        highlights: [
          "Cosmetic accenting",
          "Clean application",
          "Refined finish",
        ],
        image: smileDetailingImage,
      },
      {
        title: "Ceramic veneers",
        icon: Palette,
        eyebrow: "Ceramic aesthetics",
        summary:
          "Ceramic veneers are shaped to refine color, proportion, and front-smile harmony with a premium, polished appearance.",
        highlights: [
          "High-end finish",
          "Smile proportioning",
          "Aesthetic refinement",
        ],
        image: ceramicAestheticImage,
        imageClassName: containedServiceImage,
      },
      {
        title: "Composite veneers",
        icon: BadgeCheck,
        eyebrow: "Conservative veneers",
        summary:
          "Composite veneers provide a versatile aesthetic option for reshaping and refreshing the smile with a more conservative approach.",
        highlights: [
          "Conservative reshaping",
          "Immediate enhancement",
          "Natural texture",
        ],
        image: conservativeVeneerImage,
      },
      {
        title: "Covers and crowns",
        icon: ShieldCheck,
        eyebrow: "Crowns and covers",
        summary:
          "Protective crowns and covers restore strength, improve appearance, and help compromised teeth function with confidence again.",
        highlights: [
          "Strength restoration",
          "Protective coverage",
          "Long-term support",
        ],
        image: grindersImage,
      },
    ],

    stats: [
      { value: "{count}", label: "Treatments" },
      { value: "Kunduz", label: "Sherkat Street" },
      { value: "All ages", label: "Family dentistry" },
    ],

    cardInfo: {
      clinicName: "Sharifi Dental Clinic",
      doctorName: "Dr. Mohammadullah Sharifi",
      doctorAltName: "Sharifi Aqtash",
      whatsapp: "+93 744547411",
      phone2: "+93 730627740",
      email: "mohammadullahsharifi68@gmail.com",
      location:
        "Sherkat Street, above Eadi Zada Pharmacy, opposite the Five Star Hotel",
      mapLabel: "Kunduz, Afghanistan",
      education: "MD in Stomatology",
      educationSource: "Kunduz University graduate",
      specialization:
        "Treatment of oral diseases, dental care, and oral & maxillofacial surgery",
      membership: "Member of the Afghanistan Stomatology Association",
      experience:
        "Professional background includes service at the National Curative and Specialized Stomatology Hospital in Kabul.",
    },

    sections: {
      heroBadge: "Kunduz, Afghanistan",

      aboutBadge: "About Sharifi",
      aboutTitle: "Meet your dentist",
      aboutDescription:
        "Sharifi Dental Clinic in Kunduz is led by Dr. Mohammadullah Sharifi and focuses on quality dental treatment, patient comfort, and dependable care using modern techniques.",
      leadDentistText:
        "Dedicated to helping patients improve oral health, restore smile aesthetics, and receive dependable dental solutions in a calm, welcoming setting.",

      servicesBadge: "Services",
      servicesTitle: "Find a treatment",
      servicesDescription:
        "Choose a treatment to see what it involves and request an appointment.",
      activeServiceCardText:
        "Unsure which treatment you need? Start with a consultation.",

      contactBadge: "Contact",
      contactTitle: "Visit the clinic",
      contactDescription:
        "Call or message us on WhatsApp to arrange a visit or ask about a treatment.",

      footerText:
        "Dental care for children and adults in Kunduz, led by Dr. Mohammadullah Sharifi.",
    },
  },

  fa: {
    meta: {
      code: "fa",
      dir: "rtl",
      label: "دری",
      shortLabel: "دری",
    },

    navLinks: [
      { name: "صفحه اصلی", href: "#home" },
      { name: "خدمات", href: "#services" },
      { name: "درباره ما", href: "#about" },
      { name: "تماس", href: "#contact" },
    ],

    reviews: {
      nav: "نظرات",
      badge: "نظرات گوگل",
      title: "مریضان ما چه می‌گویند؟",
      description: "گزیده‌ای از نظرات مریضان در گوگل.",
      anonymous: "ناشناس",
      ratingOnly: "امتیاز بدون نظر کتبی",
      more: "ادامه مطلب",
      less: "نمایش کمتر",
      load: "نمایش نظرات بیشتر",
      loading: "در حال بارگذاری نظرات…",
      error: "نظرات بیشتر بارگذاری نشد. لطفاً دوباره کوشش کنید.",
      read: "همه نظرات را در گوگل بخوانید",
      write: "در گوگل نظر بدهید",
    },

    ui: {
      skip: "رفتن به محتوای اصلی",
      call: "تماس",
      request: "درخواست نوبت",
      book: "درخواست نوبت برای این خدمت",
      hours: "ساعات کاری",
      closed: "تعطیل",
      directions: "مسیریابی",
      close: "بستن",
      showAll: "نمایش تمام خدمات",
      showLess: "نمایش کمتر",
      consult: "مشاوره عمومی",
      service: "خدمت",
      date: "تاریخ دلخواه (اختیاری)",
      time: "ساعت دلخواه به وقت کابل",
      any: "هر وقت خالی",
      continue: "ادامه در واتساپ",
      intent: "سلام، می‌خواهم برای مراجعه به کلینیک نوبت بگیرم.",
      note: "پیام را در واتساپ بررسی کنید و به کلینیک بفرستید. نوبت شما پس از تأیید کلینیک قطعی می‌شود.",
      privacy: "با باز کردن لینک، انتخاب شما با واتساپ شریک می‌شود. جزئیات صحی را در پیام ننویسید. می‌توانید به کلینیک زنگ بزنید.",
      invalid: "لطفاً زمانی در آینده و در ساعات کاری انتخاب کنید.",
      faq: "پیش از مراجعه",
      questions: "پرسش‌های متداول",
      faqItems: [
        ["چگونه نوبت بگیرم؟", "تماس بگیرید یا خدمت مورد نظر را انتخاب کرده و درخواست خود را در واتساپ بفرستید. پیش از مراجعه منتظر تأیید کلینیک باشید."],
        ["اگر ندانم به کدام تداوی نیاز دارم چه کنم؟", "مشاوره عمومی را انتخاب کنید. هنگام مراجعه می‌توانید با داکتر مشوره کنید."],
        ["چگونه از هزینه و روش پرداخت آگاه شوم؟", "پیش از مراجعه برای معلومات دربارهٔ هزینهٔ معاینه، هزینهٔ تخمینی تداوی و روش‌های پرداخت با کلینیک تماس بگیرید."],
      ],
      view: "مشاهده جزئیات",
      gallery: "دیدن عکس‌ها",
      slide: "عکس",
      welcome: "اگر برای اولین بار مراجعه می‌کنید، هنگام تأیید نوبت از کلینیک بپرسید چه چیزهایی همراه بیاورید.",
      noServices: "برای معلومات درباره تداوی‌های موجود، با کلینیک تماس بگیرید.",
      whatsappUs: "واتساپ ما",
      toggleTheme: "تغییر حالت روشن و تیره",
      toggleMenu: "باز و بسته کردن منو",
      previousSlide: "سلاید قبلی",
      nextSlide: "سلاید بعدی",
      pauseSlides: "توقف نمایش خودکار تصاویر",
      playSlides: "شروع نمایش خودکار تصاویر",
      bookConsultation: "درخواست نوبت",
      exploreServices: "مشاهده خدمات",
      featuredCare: "شیوهٔ کار ما",
      dentalExperience: "مراقبت از دندان‌های تمام اعضای خانواده",
      approachSummary: "گزینه‌های تداوی را توضیح می‌دهیم تا با آگاهی انتخاب کنید.",
      dentalExperienceText:
        "از نخستین معاینهٔ کودک تا ترمیم دندان، پیش از تداوی گزینه‌های موجود را با شما در میان می‌گذاریم.",
      navigation: "منو",
      contact: "تماس",
      contactDeveloper: "با طراح این ویبسایت به تماس شوید",
      backToTop: "بازگشت به بالای صفحه",
      locationMap: "نقشه موقعیت",
      mapNote: "",
      allRightsReserved: "تمام حقوق محفوظ است.",
      language: "زبان",
      clinicAddress: "آدرس کلینیک",
      phone: "شماره تماس",
      email: "ایمیل",
      whatsapp: "واتساپ",
      leadDentist: "داکتر مسئول",
      specialization: "تخصص",
      professionalMembership: "عضویت حرفه‌ای",
      experience: "تجربه",
    },

    logo: {
      title: "شریفی",
      subtitle: "کلینیک دندان",
    },

    slides: [
      {
        image: labImage,
        title: "مراقبت حرفه‌ای دندان با راحتی و دقت",
        subtitle:
          "کلینیک دندان شریفي در کندز خدمات مدرن ترمیم، زیبایی و خانوادگی تداوي دندان را در محیط پاک و مسلکي ارائه میکند.",
      },
      {
        image: chairImage,
        title: "مراقبت مدرن از لبخند برای اطفال و بزرگسالان",
        subtitle:
          "تحت نظر داکتر محمدالله شریفی، کلینیک بر درمان قابل اعتماد، نتایج زیبایی و مراقبت دوستانه برای مریض تمرکز دارد.",
      },
      {
        image: upperJawImage,
        title: "از تداوی دهان تا تداوي دندان و زیبايي پیشرفته",
        subtitle:
          "مواد باکیفیت، روشهای پیشرفته و مراقبت متعهدانه برای لبخندهای سالم و بااعتمادبه‌ نفس در کندز، افغانستان.",
      },
    ],

    services: [
      {
        title: "تداوی امراض جوف دهن و لثه",
        icon: HeartPulse,
        eyebrow: "مراقبت لثه",
        summary:
          "تشخیص منظم و تداوي متمرکز بر لثه برای کاهش ناراحتی، کنترل عفونت و حمایت از ثبات درازمدت سلامت دهان.",
        highlights: ["ارزیابی سلامت لثه", "کنترل التهاب", "پیگیری پیشگیرانه"],
        image: chairImage,
      },
      {
        title: "پر کردن دندان با مواد پیشرفته و معیاری",
        icon: ShieldPlus,
        eyebrow: "ترمیم دندان",
        summary:
          "ترمیم‌های همرنگ دندان برای حفظ ساختار، دور کردن پوسیدگی و بازگرداندن ظاهر طبیعی با مواد مدرن و بادوام انجام می‌شود.",
        highlights: [
          "آماده‌سازی محافظه‌کارانه",
          "رنگ هماهنگ",
          "چسبندگی بادوام",
        ],
        image: labImage,
      },
      {
        title: "دندان مصنوعی ثابت و متحرک",
        icon: Smile,
        eyebrow: "بازسازی لبخند",
        summary:
          "راهکارهای راحت دندان مصنوعی ثابت و متحرک به بازگرداندن تعادل بایت، حمایت از فرم صورت و اعتمادبه‌نفس روزانه کمک می‌کند.",
        highlights: ["بازسازی بایت", "طراحی متناسب", "نمای طبیعی لبخند"],
        image: alignmentCareImage,
      },
      {
        title: "کشیدن دندان، شامل دندان عقل نهفته",
        icon: Wrench,
        eyebrow: "جراحی دهان",
        summary:
          "پروتکل‌های دقیق کشیدن دندان با تمرکز بر مصونیت، راحتی و ترمیم پاک برای موارد عادی و پیچیده انجام می‌شود.",
        highlights: ["بررسی دقیق کیس", "راحتی مریض", "راهنمایی بعد از درمان"],
        image: upperJawImage,
      },
      {
        title: "تداوی ریشه دندان (RCT)",
        icon: Stethoscope,
        eyebrow: "دقت اندودانتیک",
        summary:
          "تداوی ریشه با دقت انجام می‌شود تا درد کاهش یابد، عفونت برطرف شود و در صورت امکان دندان طبیعی حفظ گردد.",
        highlights: ["برنامه کاهش درد", "مدیریت عفونت", "حفظ دندان"],
        image: endpointPrecisionImage,
      },
      {
        title: "تداوي دندان اطفال",
        icon: Baby,
        eyebrow: "تداوي دندان اطفال",
        summary:
          "مراقبت آرام و اطمینان‌ بخش برای اطفال با تأکید بر راحتی، پیشگیری زودهنگام و ایجاد عادت‌ های سالم از ابتدا.",
        highlights: ["مراقبت دوستانه", "پیشگیری زودرس", "راهنمایی والدین"],
        image: childrenDentistryImage,
      },
      {
        title: "سفید کردن دندان با روش بلیچینگ",
        icon: Wand2,
        eyebrow: "روشن‌سازی لبخند",
        summary:
          "درمان‌های حرفه‌ای بلیچینگ برای روشنتر شدن یکنواخت لبخند، با روند کنترول‌ شده و مناسب برای مریض انجام می‌شود.",
        highlights: ["بهبود رنگ", "جلسات کنترل‌ شده", "زیبایی لبخند"],
        image: differentTeethImage,
      },
      {
        title: "جرم‌گیری و پاک‌ کاری دندان با اولتراسونیک",
        icon: Droplets,
        eyebrow: "پاک‌ کاری عمیق",
        summary:
          "جرم‌گیری و پاک‌ کاری با اولتراسونیک تجمعات را مؤثرانه برطرف می‌کند، لبخند را تازه میسازد و سلامت لثه را تقویت میکند.",
        highlights: ["حذف جرم", "صیقل سطح", "احساس تازگی"],
        image: deepCleaningImage,
      },
      {
        title: "ارتودنسی برای دندان‌های نامنظم",
        icon: ScanLine,
        eyebrow: "اصلاح نظم دندان",
        summary:
          "برنامه‌ریزی ارتودنسی به بهبود موقعیت دندان، هماهنگی بایت و تقارن لبخند با مسیر درمانی منظم کمک می‌کند.",
        highlights: ["ارزیابی بایت", "استراتژی تنظیم", "پیگیری پیشرفت"],
        image: orthodancyImage,
      },
      {
        title: "نگین دندان برای زیبایی لبخند",
        icon: Gem,
        eyebrow: "جزئیات لبخند",
        summary:
          "برای بیمارانی که به دنبال جزئیات زیبایی هستند، نگین دندان جلوه‌ای ظریف و آراسته به لبخند می‌بخشد.",
        highlights: ["زیبایی ظریف", "کارگذاری پاک", "پرداخت نهایی شیک"],
        image: smileDetailingImage,
      },
      {
        title: "ونیر سرامیکی",
        icon: Palette,
        eyebrow: "زیبایی سرامیکی",
        summary:
          "ونیرهای سرامیکی برای بهبود رنگ، تناسب و هماهنگی لبخند جلویی با نمایی لوکس طراحی می‌شوند.",
        highlights: ["نمای باکیفیت", "تناسب لبخند", "اصلاح زیبایی"],
        image: ceramicAestheticImage,
        imageClassName: containedServiceImage,
      },
      {
        title: "ونیر کامپوزیتی",
        icon: BadgeCheck,
        eyebrow: "ونیر محافظه‌ کارانه",
        summary:
          "ونیر کامپوزیتی یک راهکار زیبایی انعطاف‌پذیر برای فرم‌دهی و تازه‌ سازی لبخند با رویکرد محافظه‌کارانه‌ تر است.",
        highlights: ["فرم‌دهی محافظه‌کارانه", "بهبود فوری", "بافت طبیعی"],
        image: conservativeVeneerImage,
      },
      {
        title: "کراؤن و کاور دندان",
        icon: ShieldCheck,
        eyebrow: "کراؤن و کاور",
        summary:
          "کراؤنها و کاورها استحکام را برمیگردانند، ظاهر را بهتر میسازند و به دندان های آسیب‌ دیده کمک میکنند دوباره با اطمینان عمل کنند.",
        highlights: ["بازگرداندن استحکام", "پوشش محافظ", "حمایت درازمدت"],
        image: grindersImage,
      },
    ],

    stats: [
      { value: "{count}", label: "خدمت" },
      { value: "کندز", label: "سرک شرکت" },
      { value: "تمام سنین", label: "دندان‌پزشکی خانواده" },
    ],

    cardInfo: {
      clinicName: "کلینیک دندان شریفی",
      doctorName: "داکتر محمدالله شریفی ",
      doctorAltName: "شریفی ",
      whatsapp: "0744547411",
      phone2: "0730627740",
      email: "mohammadullahsharifi68@gmail.com",
      location: "سرک شرکت، مقابل هوتل پنج ستاره، بالای دواخانهٔ عیدی‌زاده",
      mapLabel: "کندز، افغانستان",
      education: "دکتر طب ستوماتولوژی",
      educationSource:
        "فارغ پوهنتون کندز، کار کرده شده در شفاخانه دولتي میوند کابل",
      specialization: "تداوی امراض دهن، مراقبت دندان و جراحی دهان و فک و صورت",
      membership: "عضو انجمن ستوماتولوژی افغانستان",
      experience:
        "سابقه کاری شامل خدمت در شفاخانه ملی معالجوی و تخصصی ستوماتولوژی کابل می‌ باشد.",
    },

    sections: {
      heroBadge: "کندز، افغانستان",

      aboutBadge: "درباره شریفی",
      aboutTitle: "با داکتر خود آشنا شوید",
      aboutDescription:
        "کلینیک دندان شریفی در کندز زیر نظر داکتر محمدالله شریفی فعالیت می‌کند. هدف ما تداوی باکیفیت در محیطی پاک و آرام است.",
      leadDentistText:
        "متعهد به کمک به مریضان برای بهبود سلامت دهان و دندان، بازگرداندن زیبایی لبخند و دریافت راهکارهای قابل اعتماد تداوي دندان در محیطی آرام و خوشایند.",

      servicesBadge: "خدمات",
      servicesTitle: "خدمات دندان‌پزشکی",
      servicesDescription:
        "برای آشنایی با هر خدمت و درخواست نوبت، آن را انتخاب کنید.",
      activeServiceCardText:
        "نمی‌دانید به کدام تداوی نیاز دارید؟ با مشاوره شروع کنید.",

      contactBadge: "تماس",
      contactTitle: "مراجعه به کلینیک",
      contactDescription:
        "برای گرفتن نوبت یا پرسش دربارهٔ تداوی، تماس بگیرید یا در واتساپ پیام بفرستید.",

      footerText:
        "خدمات دندان‌پزشکی برای کودکان و بزرگسالان در کندز، زیر نظر داکتر محمدالله شریفی.",
    },
  },

  ps: {
    meta: {
      code: "ps",
      dir: "rtl",
      label: "پښتو",
      shortLabel: "پښتو",
    },

    navLinks: [
      { name: "کور پاڼه", href: "#home" },
      { name: "خدمتونه", href: "#services" },
      { name: "زموږ په اړه", href: "#about" },
      { name: "اړیکه", href: "#contact" },
    ],

    reviews: {
      nav: "نظرونه",
      badge: "د ګوګل نظرونه",
      title: "زموږ ناروغان څه وایي؟",
      description: "په ګوګل کې زموږ د ناروغانو غوره شوي نظرونه.",
      anonymous: "بې نومه",
      ratingOnly: "له لیکلي نظر پرته نمرې",
      more: "نور ولولئ",
      less: "لږ وښایئ",
      load: "نور نظرونه وښایئ",
      loading: "نظرونه راوړل کېږي…",
      error: "نور نظرونه ترلاسه نه شول. مهرباني وکړئ بیا هڅه وکړئ.",
      read: "ټول نظرونه په ګوګل کې ولولئ",
      write: "په ګوګل کې خپل نظر ولیکئ",
    },

    ui: {
      skip: "اصلي منځپانګې ته لاړ شئ",
      call: "زنګ",
      request: "وخت وغواړئ",
      book: "د دې خدمت لپاره وخت وغواړئ",
      hours: "کاري ساعتونه",
      closed: "تړلی",
      directions: "لار ومومئ",
      close: "تړل",
      showAll: "ټول خدمتونه وګورئ",
      showLess: "لږ وښایئ",
      consult: "عمومي مشوره",
      service: "خدمت",
      date: "د خوښې نېټه (اختیاري)",
      time: "د خوښې وخت د کابل په وخت",
      any: "هر خالي وخت",
      continue: "په واټساپ کې دوام ورکړئ",
      intent: "سلام، غواړم کلینیک ته د راتګ لپاره وخت واخلم.",
      note: "پیغام په واټساپ کې وګورئ او کلینیک ته یې واستوئ. وخت مو د کلینیک له تایید وروسته ټاکل کېږي.",
      privacy: "د لینک په پرانیستلو سره ستاسو ټاکنه له واټساپ سره شریکېږي. روغتیايي معلومات په پیغام کې مه لیکئ. کلینیک ته زنګ هم وهلی شئ.",
      invalid: "په کاري ساعتونو کې راتلونکی وخت وټاکئ.",
      faq: "له راتګ مخکې",
      questions: "عامې پوښتنې",
      faqItems: [
        ["څنګه وخت واخلم؟", "کلینیک ته زنګ ووهئ یا خدمت وټاکئ او په واټساپ کې غوښتنه واستوئ. له راتګ مخکې د کلینیک تایید ته انتظار وکړئ."],
        ["که نه پوهېږم کومې درملنې ته اړتیا لرم، څه وکړم؟", "عمومي مشوره وټاکئ. د لیدنې پر مهال له ډاکټر سره خبرې کولی شئ."],
        ["د لګښت او پیسو ورکولو په اړه څنګه معلومات ترلاسه کړم؟", "له راتګ مخکې د معاینې د فیس، د درملنې د اټکلي لګښت او د پیسو ورکولو د لارو په اړه له کلینیک سره اړیکه ونیسئ."],
      ],
      view: "نور معلومات",
      gallery: "انځورونه وګورئ",
      slide: "انځور",
      welcome: "که لومړی ځل راځئ، د وخت د تایید پر مهال له کلینیک څخه وپوښتئ چې څه له ځان سره راوړئ.",
      noServices: "د شته درملنو په اړه د معلوماتو لپاره له کلینیک سره اړیکه ونیسئ.",
      whatsappUs: "په واټساپ اړیکه",
      toggleTheme: "د رڼا او تیاره حالت بدلول",
      toggleMenu: "مینو پرانیستل او تړل",
      previousSlide: "مخکینی سلایډ",
      nextSlide: "راتلونکی سلایډ",
      pauseSlides: "د انځورونو اتومات ښودل ودروئ",
      playSlides: "د انځورونو اتومات ښودل پیل کړئ",
      bookConsultation: "وخت وغواړئ",
      exploreServices: "خدمتونه وګورئ",
      featuredCare: "زموږ تګلاره",
      dentalExperience: "د ټولې کورنۍ د غاښونو پاملرنه",
      approachSummary: "د درملنې لارې درته تشریح کوو، څو په ډاډ سره غوره لاره وټاکئ.",
      dentalExperienceText:
        "د ماشوم له لومړۍ معاینې تر د غاښونو ترمیم پورې، له درملنې مخکې د شته لارو په اړه درسره خبرې کوو.",
      navigation: "لارښوونه",
      contact: "اړیکه",
      contactDeveloper: "له جوړوونکي سره اړیکه",
      backToTop: "د پاڼې سر ته ستنېدل",
      locationMap: "د کلینیک نقشه",
      mapNote: "",
      allRightsReserved: "ټول حقونه خوندي دي.",
      language: "ژبه",
      clinicAddress: "د کلینیک پته",
      phone: "تلیفون",
      email: "برېښنالیک",
      whatsapp: "واټساپ",
      leadDentist: "مسؤول د غاښونو ډاکټر",
      specialization: "تخصص",
      professionalMembership: "مسلکي غړیتوب",
      experience: "تجربه",
    },

    logo: {
      title: "شريفي",
      subtitle: "د غاښونو کلینیک",
    },

    slides: [
      {
        image: labImage,
        title: "د ارامۍ او دقت سره مسلکي د غاښونو پاملرنه",
        subtitle:
          "د کندز د شريفي د غاښونو کلینیک په پاک او هوسا چاپېریال کې عصري ترمیمي، ښکلايي او کورنۍ د غاښونو خدمات وړاندې کوي.",
      },
      {
        image: chairImage,
        title: "د ماشومانو او لویانو لپاره د موسکا عصري پاملرنه",
        subtitle:
          "د ډاکټر محمدالله شریفي تر مشرۍ لاندې، د شريفي کلینیک پر باوري درملنې، ښکلايي پایلو او د ناروغ په ښي پاملرنې تمرکز کوي.",
      },
      {
        image: upperJawImage,
        title: "د خولې له درملنې تر پرمختللې د غاښونو ښکلايي درملنې پورې",
        subtitle:
          "کیفیت لرونکي مواد، پرمختللې طریقې او ژمنه لرونکې پاملرنه په کندز، افغانستان کې د سالمې او باوري موسکا لپاره.",
      },
    ],

    services: [
      {
        title: "د خولې د جوف او لثې د ناروغیو درملنه",
        icon: HeartPulse,
        eyebrow: "د لثې پاملرنه",
        summary:
          "منظم تشخیص او د لثې پر بنسټ درملنه چې د ناراحتۍ کمولو، د عفونت کنټرول او د خولې د اوږدمهال ثبات لپاره طرحه شوې ده.",
        highlights: ["د لثې ارزونه", "د التهاب کنټرول", "وقایوي تعقیب"],
        image: chairImage,
      },
      {
        title: "د پرمختللو معیاري موادو په وسیله د غاښونو ډکول",
        icon: ShieldPlus,
        eyebrow: "ترمیمي ډکول",
        summary:
          "د غاښ په رنګ ترمیمونه د جوړښت د ساتلو، د خرابۍ د بندولو او د طبیعي بڼې د بېرته راګرځولو لپاره ترسره کېږي.",
        highlights: ["کم مداخله", "له رنګ سره برابر", "دوامدار نښلون"],
        image: labImage,
      },
      {
        title: "ثابت او متحرک مصنوعي غاښونه",
        icon: Smile,
        eyebrow: "د موسکا بیا رغونه",
        summary:
          "هوسا ثابت او متحرک مصنوعي غاښونه د چیچلو تعادل، د مخ ملاتړ او ورځني باور په بیا رغونه کې مرسته کوي.",
        highlights: ["د چیچلو بیا تنظیم", "شخصي فټ", "طبیعي موسکا"],
        image: alignmentCareImage,
      },
      {
        title: "د غاښ ایستل، د عقل بند غاښونو په شمول",
        icon: Wrench,
        eyebrow: "د خولې جراحي",
        summary:
          "د غاښ ایستلو دقیق اصول پر خوندیتوب، آرامۍ او پاکې رغېدنې تمرکز لري، که عادي غاښ وي او که پېچلی د عقل غاښ.",
        highlights: [
          "د قضیې دقیقه ارزونه",
          "د آرامۍ لومړیتوب",
          "د رغېدو لارښوونه",
        ],
        image: upperJawImage,
      },
      {
        title: "د غاښ ریښې درملنه (RCT)",
        icon: Stethoscope,
        eyebrow: "د ریښې دقیق درملنه",
        summary:
          "د ریښې درملنه په دقت سره ترسره کېږي څو درد کم کړي، عفونت له منځه یوسي او د امکان تر حده طبیعي غاښ وساتي.",
        highlights: ["د درد کمول", "د عفونت اداره", "د غاښ ساتنه"],
        image: endpointPrecisionImage,
      },
      {
        title: "د ماشومانو د غاښونو درملنه",
        icon: Baby,
        eyebrow: "د ماشومانو غاښونه",
        summary:
          "د ماشومانو لپاره نرمه او ډاډ بخښونکې پاملرنه چې پر آرامۍ، ژر وقایې او سالمو عادتونو تمرکز لري.",
        highlights: ["دوستانه پاملرنه", "وختي وقایه", "د والدینو لارښوونه"],
        image: childrenDentistryImage,
      },
      {
        title: "د بلیچینګ په وسیله د غاښونو سپینول",
        icon: Wand2,
        eyebrow: "د موسکا روښانتیا",
        summary:
          "مسلکي بلیچینګ درملنې داسې تنظیمېږي چې موسکا په متوازن ډول روښانه کړي او بهیر کنټرول شوی وساتي.",
        highlights: ["د رنګ ښه کېدل", "کنټرول شوې ناستې", "د موسکا ښه والی"],
        image: differentTeethImage,
      },
      {
        title: "د الټراسونیک په وسیله جرم لیرې کول او پاکول",
        icon: Droplets,
        eyebrow: "ژوره پاکونه",
        summary:
          "الټراسونیک جرم لیرې کول او پاکول زېرمې په مؤثر ډول لرې کوي، موسکا تازه کوي او د لثې او خولې روغتیا پیاوړې کوي.",
        highlights: ["د جرم لرې کول", "سطحي پالش", "تازه احساس"],
        image: deepCleaningImage,
      },
      {
        title: "د کږو غاښونو لپاره ارتودنسي",
        icon: ScanLine,
        eyebrow: "د غاښونو تنظیم",
        summary:
          "د ارتودنسي پلان جوړونه د غاښونو موقعیت، د چیچلو همغږي او د موسکا توازن ښه کوي.",
        highlights: ["د چیچلو ارزونه", "د تنظیم تګلاره", "د پرمختګ څارنه"],
        image: orthodancyImage,
      },
      {
        title: "د موسکا د ښکلا لپاره د غاښ نگین",
        icon: Gem,
        eyebrow: "د موسکا ښکلا",
        summary:
          "د هغو ناروغانو لپاره چې ښکلايي ټچ غواړي، د غاښ نگین یو نرم او ښکلی ظاهري بدلون رامنځته کوي.",
        highlights: ["ښکلايي ټچ", "پاک تطبیق", "ښکلی پای"],
        image: smileDetailingImage,
      },
      {
        title: "سرامیک وینیر",
        icon: Palette,
        eyebrow: "سرامیک ښکلا",
        summary:
          "سرامیک وینیر د رنګ، تناسب او د مخکینۍ موسکا د همغږۍ د ښه کولو لپاره په لوړه کچه طرحه کېږي.",
        highlights: ["لوړه پایله", "د موسکا تناسب", "ښکلايي اصلاح"],
        image: ceramicAestheticImage,
        imageClassName: containedServiceImage,
      },
      {
        title: "کامپوزیټ وینیر",
        icon: BadgeCheck,
        eyebrow: "محافظه کار وینیر",
        summary:
          "کامپوزیټ وینیر د موسکا د بڼې او تازګۍ لپاره یو انعطاف منونکی ښکلايي انتخاب دی.",
        highlights: ["محافظه کاره بڼه", "فوري ښه والی", "طبیعي جوړښت"],
        image: conservativeVeneerImage,
      },
      {
        title: "کراؤن او کاور",
        icon: ShieldCheck,
        eyebrow: "کراؤن او کاور",
        summary:
          "کراؤنونه او کاورونه ځواک بېرته راولي، بڼه ښه کوي او زیانمنو غاښونو ته د باور وړ فعالیت ورکوي.",
        highlights: ["د ځواک بیا رغونه", "ساتندوی پوښ", "اوږدمهاله ملاتړ"],
        image: grindersImage,
      },
    ],

    stats: [
      { value: "{count}", label: "خدمتونه" },
      { value: "کندز", label: "د شرکت سړک" },
      { value: "ټول عمرونه", label: "د کورنۍ د غاښونو ساتنه" },
    ],

    cardInfo: {
      clinicName: "د شريفي د غاښونو کلینیک",
      doctorName: "ډاکټر محمدالله شریفي",
      doctorAltName: "شریفي آقتاش",
      whatsapp: "0744547411",
      phone2: "0730627740",
      email: "mohammadullahsharifi68@gmail.com",
      location: "د شرکت سړک، د ۵ ستوري هوټل مقابل، د عیدي زاده درملتون پورته",
      mapLabel: "کندز، افغانستان",
      education: "د ستوماتولوژۍ ډاکټر",
      educationSource: "د کندز پوهنتون فارغ",
      specialization:
        "د خولې ناروغیو درملنه، د غاښونو پاملرنه، او د خولې، ژامې او مخ جراحي",
      membership: "د افغانستان د ستوماتولوژۍ ټولنې غړی",
      experience:
        "مسلکي مخینه پکې د کابل په ملي معالجوي او تخصصي ستوماتولوژۍ روغتون کې خدمت هم شامل دی.",
    },

    sections: {
      heroBadge: "کندز، افغانستان",

      aboutBadge: "د کلینیک په اړه",
      aboutTitle: "له خپل ډاکټر سره وپېژنئ",
      aboutDescription:
        "په کندز کې د ډاکټر محمدالله شریفي تر مشرۍ لاندې د ماشومانو او لویانو د غاښونو پاملرنه.",
      leadDentistText:
        "ژمن دی چې له ناروغانو سره د خولې روغتیا په ښه کولو، د موسکا ښکلا بېرته راګرځولو او باوري حللارو په برابرولو کې مرسته وکړي.",

      servicesBadge: "خدمتونه",
      servicesTitle: "د غاښونو درملنه",
      servicesDescription:
        "د نورو معلوماتو او وخت اخیستلو لپاره یو خدمت وټاکئ.",
      activeServiceCardText:
        "نه پوهېږئ کومې درملنې ته اړتیا لرئ؟ په مشوره پیل وکړئ.",

      contactBadge: "اړیکه",
      contactTitle: "کلینیک ته راشئ",
      contactDescription:
        "د وخت اخیستلو یا د درملنې په اړه د پوښتنو لپاره زنګ ووهئ یا په واټساپ کې پیغام راولېږئ.",

      footerText:
        "په کندز کې د ډاکټر محمدالله شریفي تر مشرۍ لاندې د ماشومانو او لویانو د غاښونو پاملرنه.",
    },
  },
};
