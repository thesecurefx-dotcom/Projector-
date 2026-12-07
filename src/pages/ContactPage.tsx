import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, BUSINESS_CONTACT } from '../data/contactInfo';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order & Shipping Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 8) {
      setError('Please complete your name, a valid email, and a short message.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              24/7 Support &amp; Location
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
              Contact{' '}
              <span className="font-serif italic gold-text-gradient">ADM Communication</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C4B89E] max-w-2xl">
              Visit our Port Harcourt showroom, call our direct lines, or start an instant WhatsApp chat for phone pricing, accessories, and order support.
            </p>
          </div>

          <a
            href={buildWhatsAppUrl('Hello ADM Communication, I would like to chat with support.')}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-[#051B0E] transition-colors shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp Chat · {BUSINESS_CONTACT.whatsappDisplay}</span>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="gold-card-frame rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-[#FAF7F0]">WhatsApp Direct Chat</h2>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 tabular-nums block"
                  >
                    {BUSINESS_CONTACT.whatsappDisplay} (Chat Now →)
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-[#FAF7F0]">Direct Call Lines</h2>
                  <div className="flex flex-col gap-1 text-sm text-[#C4B89E] tabular-nums">
                    {BUSINESS_CONTACT.callNumbers.map((num) => (
                      <a
                        key={num.display}
                        href={`tel:${num.tel}`}
                        className="hover:text-[#FFE078] transition-colors"
                      >
                        {num.display}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#FAF7F0]">Store Address</h2>
                  <p className="text-sm text-[#C4B89E] leading-relaxed">
                    {BUSINESS_CONTACT.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#FAF7F0]">Email Desk</h2>
                  <p className="text-sm text-[#C4B89E]">{BUSINESS_CONTACT.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#FAF7F0]">Support Hours</h2>
                  <p className="text-sm text-[#C4B89E]">{BUSINESS_CONTACT.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 gold-card-frame rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2
                  className="w-10 h-10 text-emerald-400 mx-auto"
                  aria-hidden="true"
                />
                <h2 className="text-2xl font-bold text-[#FAF7F0]">Message Received</h2>
                <p className="text-sm text-[#C4B89E] max-w-md mx-auto">
                  Thanks, {name}. Our specialist team will reply to {email} regarding “{topic}” shortly, or you can jump straight to WhatsApp on {BUSINESS_CONTACT.whatsappDisplay}.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ADM Communication, I am ${name} (${topic}): ${message}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-2.5 rounded-full text-sm font-bold bg-emerald-500 text-[#051B0E]"
                  >
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="px-6 py-2.5 rounded-full text-sm font-bold gold-gradient-btn"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="text-xl font-bold text-[#FAF7F0]">Send Us a Message</h2>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs text-[#C4B89E] mb-1">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Lee"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs text-[#C4B89E] mb-1">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs text-[#C4B89E] mb-1">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                  >
                    <option value="Order & Shipping Inquiry">Order &amp; Shipping Inquiry</option>
                    <option value="Phone Compatibility & Specs">
                      Phone Compatibility &amp; Specs
                    </option>
                    <option value="Accessory & Bulk Pricing">Accessory &amp; Bulk Pricing</option>
                    <option value="Warranty Support">Warranty Support</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs text-[#C4B89E] mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you today?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-7 py-3 rounded-full text-sm font-bold uppercase gold-gradient-btn"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
