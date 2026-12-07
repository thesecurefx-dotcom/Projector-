import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Headphones, MapPin, MessageCircle, Phone, Send, X } from 'lucide-react';
import { buildWhatsAppUrl, BUSINESS_CONTACT } from '../data/contactInfo';

export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState(
    'Hello ADM Communication, I need help with a phone or accessory order.'
  );

  const whatsappHref = buildWhatsAppUrl(draftMessage);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label="ADM Communication Customer Support and WhatsApp Chat"
          className="w-[330px] sm:w-[360px] rounded-2xl gold-card-frame bg-[#0D0A06]/98 shadow-2xl overflow-hidden backdrop-blur-md"
        >
          <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#141008]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-400">
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#FAF7F0]">ADM Direct Support</h2>
                <p className="text-[11px] text-[#C4B89E]">WhatsApp &amp; Phone Desk</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support panel"
              className="p-1.5 rounded-full text-[#9E937C] hover:text-[#FAF7F0] hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <label htmlFor="support-whatsapp-msg" className="block text-xs font-semibold text-[#C4B89E]">
                Message us directly on WhatsApp ({BUSINESS_CONTACT.whatsappDisplay})
              </label>
              <textarea
                id="support-whatsapp-msg"
                rows={2}
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#070605] border border-white/15 text-xs text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
              />
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#051B0E] transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chat on WhatsApp · {BUSINESS_CONTACT.whatsappDisplay}</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <p className="text-xs font-semibold text-[#C4B89E]">Call Showroom Lines</p>
              <div className="grid grid-cols-2 gap-2">
                {BUSINESS_CONTACT.callNumbers.map((num) => (
                  <a
                    key={num.display}
                    href={`tel:${num.tel}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#15110A] border border-[#F5C542]/30 text-xs font-semibold text-[#FAF7F0] hover:border-[#F5C542] tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#F5C542]" aria-hidden="true" />
                    <span>{num.display}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-start gap-2 text-xs text-[#AFA590]">
              <MapPin className="w-4 h-4 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BUSINESS_CONTACT.address}</span>
            </div>

            <div className="pt-1 flex justify-end">
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-[#F5C542] hover:text-[#FFE078]"
              >
                Full Contact &amp; Inquiry Form →
              </Link>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open customer support and WhatsApp direct chat"
        data-testid="floating-support-button"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold gold-gradient-btn shadow-[0_8px_28px_rgba(0,0,0,0.65)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <Headphones className="w-4 h-4" aria-hidden="true" />
        <span>Support</span>
      </button>
    </div>
  );
}
