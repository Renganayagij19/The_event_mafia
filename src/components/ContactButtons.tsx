import { Phone, Mail, Instagram, MessageCircle } from "lucide-react";
import { SITE, links } from "@/lib/site";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border px-5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors";

export function ContactButtons({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:flex sm:flex-wrap", className)}>
      <a href={links.call} className={cn(base, "border-gold/40 text-foreground hover:bg-gold hover:text-primary-foreground")}>
        <Phone className="size-4" /> Call Us
      </a>
      <a href={links.whatsapp()} target="_blank" rel="noopener noreferrer" className={cn(base, "border-whatsapp/50 text-foreground hover:bg-whatsapp hover:text-primary-foreground")}>
        <MessageCircle className="size-4" /> WhatsApp Us
      </a>
      <a href={links.email} className={cn(base, "border-gold/40 text-foreground hover:bg-gold hover:text-primary-foreground")}>
        <Mail className="size-4" /> Email Us
      </a>
      <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={cn(base, "border-gold/40 text-foreground hover:bg-gold hover:text-primary-foreground")}>
        <Instagram className="size-4" /> Instagram
      </a>
    </div>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href={links.whatsapp()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
