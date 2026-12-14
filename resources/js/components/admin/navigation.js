import { HeartPulse, History, Images, GalleryHorizontal, LayoutDashboard, MapPin, MessageSquareQuote, Palette, PanelTop, Search, Stethoscope } from "lucide-react";

export const dashboardLink = { id: "dashboard", label: "Dashboard", href: "/admin", Icon: LayoutDashboard };

export const websiteLinks = [
  { id: "hero", label: "Hero Slides", href: "/admin/hero", Icon: PanelTop },
  { id: "about", label: "About & Dentist Profile", href: "/admin/about", Icon: Stethoscope },
  { id: "services", label: "Services", href: "/admin/services", Icon: HeartPulse },
  { id: "gallery", label: "Gallery", href: "/admin/gallery", Icon: GalleryHorizontal },
  { id: "google-reviews", label: "Google Reviews", href: "/admin/google-reviews", Icon: MessageSquareQuote },
  { id: "contact", label: "Contact & Map", href: "/admin/contact", Icon: MapPin },
  { id: "branding", label: "Branding & Footer", href: "/admin/branding", Icon: Palette },
  { id: "seo", label: "SEO & Social Sharing", href: "/admin/seo", Icon: Search },
  { id: "media", label: "Media Library", href: "/admin/media", Icon: Images },
  { id: "history", label: "Publication History", href: "/admin/history", Icon: History },
];
