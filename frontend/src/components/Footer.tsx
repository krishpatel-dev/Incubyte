import { Headset, TicketCheck, Mail, Tent, Share2, Globe, Youtube, Instagram, Linkedin } from 'lucide-react';
import { AvenueLogo } from './AvenueLogo';

const directorySections = [
  {
    title: 'TRENDING LIVE EVENTS 2026',
    items: [
      'Diljit Dosanjh: AURA India Tour',
      'Lollapalooza India 2026',
      'Mere Krishn: The Musical',
      'Samay Raina: Unfiltered Live',
      'ICC T20 World Cup: India vs Australia',
      'IPL 2026: MI vs RCB',
      'Bengaluru Tech Summit 2026',
      'KubeCon India 2026',
    ],
  },
  {
    title: 'EVENTS BY CATEGORY',
    items: ['Concerts & Music Festivals', 'Stand-Up Comedy', 'Theatre & Musicals', 'Cricket & Stadium Sports', 'Tech & AI Conferences'],
  },
  {
    title: 'EVENTS IN TOP CITIES',
    items: [
      'Events in Mumbai',
      'Events in Ahmedabad',
      'Events in Bengaluru',
      'Events in Delhi-NCR',
      'Events in Hyderabad',
      'Events in Pune',
      'Events in Chennai',
      'Events in Kolkata',
      'Events in Goa',
    ],
  },
  {
    title: 'HELP & SUPPORT',
    items: ['About Avenue', 'Contact Us', 'FAQs', 'Booking Cancellation Policy', 'Terms and Conditions', 'Privacy Policy'],
  },
];

/** BookMyShow-inspired multi-tier footer for Avenue. */
export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="mt-16 text-zinc-400">
      {/* Tier 1: Partner / List Your Show Strip */}
      <div className="bg-[#313035] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-sm text-white">
            <Tent className="h-7 w-7 shrink-0 text-zinc-300" />
            <div>
              <span className="font-bold">List your Show</span>
              <span className="ml-2 text-zinc-300">
                Got a show, event, activity or a great experience? Partner with us &amp; get listed on Avenue.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="shrink-0 rounded-md bg-[#F84464] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e13454]"
          >
            Contact today!
          </button>
        </div>
      </div>

      {/* Tier 2: 3-Column Trust & Support Bar */}
      <div className="bg-[#404043] px-4 py-5 sm:px-6">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 text-center sm:grid-cols-3">
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex flex-col items-center gap-2 text-[11px] font-medium tracking-wider text-zinc-300 transition hover:text-white"
          >
            <Headset className="h-8 w-8 text-zinc-400 transition group-hover:text-white" />
            24/7 CUSTOMER CARE
          </button>
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex flex-col items-center gap-2 text-[11px] font-medium tracking-wider text-zinc-300 transition hover:text-white"
          >
            <TicketCheck className="h-8 w-8 text-zinc-400 transition group-hover:text-white" />
            INSTANT BOOKING CONFIRMATION
          </button>
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex flex-col items-center gap-2 text-[11px] font-medium tracking-wider text-zinc-300 transition hover:text-white"
          >
            <Mail className="h-8 w-8 text-zinc-400 transition group-hover:text-white" />
            SUBSCRIBE TO THE NEWSLETTER
          </button>
        </div>
      </div>

      {/* Tier 3: Directory Links & Brand Signature */}
      <div className="bg-[#333338] px-4 pt-8 pb-10 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {directorySections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-300">
                {section.title}
              </h3>
              <p className="flex flex-wrap items-center gap-y-1 text-[11px] leading-relaxed text-zinc-400">
                {section.items.map((item, idx) => (
                  <span key={item} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={scrollToTop}
                      className="transition hover:text-white"
                    >
                      {item}
                    </button>
                    {idx < section.items.length - 1 && (
                      <span className="mx-2 text-zinc-600">|</span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          ))}

          {/* Centered Logo Divider */}
          <div className="flex items-center gap-4 pt-6">
            <div className="h-px flex-1 bg-zinc-600/60" />
            <AvenueLogo variant="light" />
            <div className="h-px flex-1 bg-zinc-600/60" />
          </div>

          {/* Social Circles */}
          <div className="flex items-center justify-center gap-3 pt-2">
            {[
              { Icon: Instagram, label: 'Instagram' },
              { Icon: Youtube, label: 'YouTube' },
              { Icon: Linkedin, label: 'LinkedIn' },
              { Icon: Share2, label: 'Share' },
              { Icon: Globe, label: 'Website' },
            ].map(({ Icon, label }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={scrollToTop}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-600/60 text-zinc-300 transition hover:bg-white hover:text-zinc-900"
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Copyright */}
          <div className="space-y-1 pt-2 text-center text-[11px] text-zinc-400">
            <p>Copyright 2026 © Avenue Entertainment Pvt. Ltd. All Rights Reserved.</p>
            <p className="text-zinc-500">
              Life happens out there. Book concerts, theatre, sports, and conferences seamlessly on Avenue.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
