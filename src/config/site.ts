/**
 * ============================================================================
 *  SITE CONFIGURATION — EDIT THIS FILE FIRST
 * ============================================================================
 *
 *  Every piece of information about the practice lives here. Nothing in this
 *  file is duplicated anywhere else in the codebase, so changing a value here
 *  updates it everywhere: header, footer, contact page, structured data,
 *  metadata and the consultation flow.
 *
 *  Fields marked `null` or containing the text `[TO BE PROVIDED]` are
 *  DELIBERATE PLACEHOLDERS. No credential, qualification, enrolment number,
 *  membership or statistic has been invented. Every page is designed to look
 *  complete whether or not these values are filled in — unfilled optional
 *  fields are simply omitted from the rendered site rather than showing gaps.
 *
 *  ⚖️  All professional, legal and compliance wording in this file should be
 *      reviewed and approved by the advocate before the site is published.
 * ============================================================================
 */

/** A value that has not been supplied yet. Renders as nothing on the site. */
export type Pending = null;

export interface Credential {
  label: string;
  detail: string;
  /** Optional secondary line, e.g. year or institution. */
  meta?: string;
}

export const site = {
  // --------------------------------------------------------------------------
  // 1. IDENTITY
  // --------------------------------------------------------------------------
  /** Full name as it should appear across the site. */
  name: 'Saurabh Harjani',
  /** Short name used in tight spaces (mobile header, breadcrumbs). */
  shortName: 'S. Harjani',
  /** Practice name, taken from the logo lockup. */
  practiceName: 'Saurabh Harjani — Legal & Business Advisory',
  /** The descriptor beneath the wordmark. Keep this short. */
  tagline: 'Legal & Business Advisory',
  /**
   * Professional title. In India, "Advocate" is the correct designation for
   * a practitioner enrolled with a State Bar Council. Confirm before publishing.
   */
  title: 'Advocate',
  /** One-line positioning statement. Used in the hero and metadata. */
  positioning: 'Property title examination, real estate transactions and dispute resolution.',

  // --------------------------------------------------------------------------
  // 2. CONTACT
  //    Leave a field as `null` and it will be hidden everywhere automatically.
  // --------------------------------------------------------------------------
  contact: {
    /** e.g. 'contact@saurabhharjani.com' */
    email: 'saurabhharjani1996@gmail.com' as string | null,
    /** Display form, e.g. '+91 98XXX XXXXX' */
    phone: '+91 75037 82318' as string | null,
    /** Digits only with country code, e.g. '9198XXXXXXXX'. Used for wa.me links. */
    whatsapp: '917503782318' as string | null,
    /** Set to false if the advocate prefers not to advertise a WhatsApp channel. */
    whatsappEnabled: false,
    address: {
      line1: null as string | null,
      line2: null as string | null,
      city: null as string | null,
      state: null as string | null,
      postalCode: null as string | null,
      country: 'India',
      /** Google Maps URL for the chambers. */
      mapUrl: null as string | null,
    },
    /** Free-text note shown near the contact details, e.g. consulting hours. */
    availabilityNote: 'Consultations are arranged by appointment.',
  },

  // --------------------------------------------------------------------------
  // 3. BAR ENROLMENT & PROFESSIONAL STANDING
  //    Do not fill these in with approximations. Use the exact record.
  // --------------------------------------------------------------------------
  bar: {
    /** e.g. 'Bar Council of Maharashtra & Goa' */
    council: null as string | null,
    /** e.g. 'MAH/XXXX/20XX' */
    enrolmentNumber: null as string | null,
    /** e.g. '2015' */
    enrolmentYear: null as string | null,
  },

  // --------------------------------------------------------------------------
  // 4. ASSETS
  // --------------------------------------------------------------------------
  assets: {
    /**
     * The supplied logo artwork, kept in /public/brand/.
     * The header and footer render a live typographic version of this lockup
     * (see src/components/Logo.astro) so the mark stays crisp at every size and
     * adapts to light and dark surfaces. Replace the file below with an SVG
     * export when one is available and update `logoImageIsVector`.
     */
    logo: '/brand/logo-saurabh-harjani.jpeg',
    logoImageIsVector: false,
    /**
     * Professional portrait. Drop a file at public/profile/portrait.jpg and set
     * this to '/profile/portrait.jpg'. While null, the profile page renders an
     * intentional typographic panel instead — no placeholder person, no
     * AI-generated likeness.
     */
    portrait: null as string | null,
    portraitAlt: 'Portrait of Saurabh Harjani, Advocate.',
    /** Social sharing image. Replace with a 1200×630 export when available. */
    ogImage: '/brand/og-image.jpg',
  },

  // --------------------------------------------------------------------------
  // 5. SOCIAL / PROFESSIONAL LINKS
  //    Any entry left null is omitted from the footer.
  // --------------------------------------------------------------------------
  social: {
    linkedin: null as string | null,
    x: null as string | null,
    instagram: null as string | null,
  },

  // --------------------------------------------------------------------------
  // 6. PROFILE CONTENT
  // --------------------------------------------------------------------------
  profile: {
    /** Two or three sentences. Appears on the home page profile section. */
    summary:
      'Saurabh Harjani is an advocate whose work focuses on property title searches and real estate due diligence. His experience also includes trade mark proceedings, consumer complaints, commercial recovery suits and corporate insolvency.',

    /**
     * The longer biography for the Profile page. Written as paragraphs.
     * ⚖️ Confirm the scope of work and particulars before publication.
     */
    biography: [
      'When a property changes hands, a buyer needs to know how the seller acquired it and what rights the seller can transfer. Saurabh examines the documents behind each transfer, checks for gaps in ownership and identifies questions that still need an answer before the parties sign.',
      'His real estate work includes preparing corporate due diligence reports and drafting and reviewing transaction documents. For a company acquiring land, for example, a review may need to address both the title to the land and the authority of the person signing on the company’s behalf.',
      'Saurabh’s intellectual property work covers trade mark applications and infringement proceedings. His litigation experience also includes consumer complaints and suits to recover money owed under commercial arrangements.',
      'In corporate insolvency resolution and liquidation proceedings, he has worked on records of company assets and reports for the proceedings. This work has involved financial institutions and other stakeholders.',
    ],

    /** Practice philosophy — shown on the Profile page. */
    philosophy: [
      {
        heading: 'Start with the decision',
        body: 'A buyer deciding whether to pay an advance needs different information from an owner responding to a competing claim. The decision and any deadline guide the review.',
      },
      {
        heading: 'Read the documents together',
        body: 'A deed, a payment receipt and a letter may describe the same transaction differently. Comparing them in date order can reveal where the accounts diverge.',
      },
      {
        heading: 'Explain what remains uncertain',
        body: 'A missing record is different from evidence of a defect. The assessment distinguishes what the documents establish from what still needs verification.',
      },
      {
        heading: 'Compare the options',
        body: 'A correction, a negotiated settlement and court proceedings have different costs and consequences. The choice depends on the remedy sought and the time available.',
      },
    ],

    /**
     * EXPERIENCE — each entry is optional and the section hides when empty.
     * ⚖️ Add real roles only. Do not approximate dates.
     */
    experience: [
      { meta: 'Property', label: 'Title examination', detail: 'Verification of ownership and review of title documents for real estate transactions.' },
      { meta: 'Transactions', label: 'Real estate due diligence', detail: 'Corporate due diligence reports for real estate clients and drafting and vetting of property documents.' },
      { meta: 'Trade marks', label: 'Prosecution and infringement', detail: 'Work on trade mark applications before the Registry and representation in infringement proceedings.' },
      { meta: 'Disputes', label: 'Consumer and commercial litigation', detail: 'Consumer complaints, suits for recovery of dues and infringement proceedings.' },
      { meta: 'Insolvency', label: 'Corporate insolvency resolution and liquidation', detail: 'Preparation of asset memorandums, preliminary reports and liquidation reports.' },
    ] as Credential[],

    /** EDUCATION — e.g. { label: 'LL.B.', detail: '[University]', meta: '[Year]' } */
    education: [] as Credential[],

    /** QUALIFICATIONS & CERTIFICATIONS — e.g. Trade Marks Agent registration. */
    qualifications: [
      { meta: 'Degree', label: 'BBA-LLB (IPR Honours)', detail: 'Honours in Intellectual Property Rights' },
    ] as Credential[],

    /** PROFESSIONAL MEMBERSHIPS — bar associations, IP associations, etc. */
    memberships: [] as Credential[],

    /** COURTS & FORUMS OF PRACTICE — e.g. 'Bombay High Court'. */
    jurisdictions: [] as string[],

    /** Languages the practice can work in. */
    languages: [] as string[],
  },

  // --------------------------------------------------------------------------
  // 7. CONSULTATION HANDLING
  //    See src/services/consultation.ts for how these are used.
  // --------------------------------------------------------------------------
  consultation: {
    /**
     * Optional POST endpoint for inquiries (Formspree, a Cloudflare Worker, an
     * API route on a future server, etc). Set PUBLIC_CONSULTATION_ENDPOINT in
     * the environment to enable real submission. While it is empty the form
     * falls back to composing a pre-filled email — and it never claims that a
     * message was sent when it was not.
     */
    endpoint: import.meta.env.PUBLIC_CONSULTATION_ENDPOINT ?? '',
    /** Response expectation. Keep this conservative and truthful. */
    responseNote: 'An inquiry does not confirm an appointment or extend a deadline. For urgent matters, seek timely advice directly.',
    /** Options offered in the "preferred consultation time" field. */
    preferredTimes: ['Morning (10:00–13:00)', 'Afternoon (14:00–17:00)', 'Evening (17:00–19:00)', 'No preference'],
    /** Enables the attachment field. Off by default — static hosting cannot receive files. */
    attachmentsEnabled: false,
  },

  // --------------------------------------------------------------------------
  // 8. ANALYTICS
  //    Nothing is loaded unless a provider is configured here. No cookie banner
  //    is shown because no cookies are set by default.
  // --------------------------------------------------------------------------
  analytics: {
    /** 'none' | 'plausible' | 'umami' */
    provider: 'none' as 'none' | 'plausible' | 'umami',
    /** Domain registered with the analytics provider. */
    domain: null as string | null,
    /** Self-hosted script URL, if applicable. */
    scriptUrl: null as string | null,
    /** Website ID, for providers that require one (Umami). */
    websiteId: null as string | null,
  },

  // --------------------------------------------------------------------------
  // 9. COMPLIANCE
  //    Bar Council of India rules restrict advocate advertising and
  //    solicitation. This site carries no testimonials, rankings, client names,
  //    success rates, fee offers or comparative claims by design.
  // --------------------------------------------------------------------------
  compliance: {
    /**
     * Set to true to require visitors to acknowledge a disclaimer before
     * entering the site. Off by default; enable only if advised to do so.
     * ⚖️ The advocate should decide this, not the developer.
     */
    entryDisclaimerEnabled: false,
    entryDisclaimer: {
      heading: 'Before you continue',
      body: [
        'The Bar Council of India does not permit advocates to solicit work or advertise. By continuing, you confirm that you are seeking information about Saurabh Harjani of your own accord and that there has been no advertisement, personal communication, solicitation, invitation or inducement of any kind.',
        'The information on this website is provided for general understanding only. It is not legal advice, and reading it does not create an advocate-client relationship.',
      ],
      acceptLabel: 'I agree and wish to continue',
      declineLabel: 'Leave this site',
    },
    /** Short disclaimer shown at the foot of substantive pages. */
    pageDisclaimer:
      'The material on this page is general information about areas of practice. It is not legal advice and should not be relied upon in place of advice on your own facts.',
    /** Shown on and around the consultation form. Wording is deliberately plain. */
    formNotice:
      'Please do not send confidential or time-sensitive information through this form. Submitting an inquiry does not by itself create an advocate-client relationship, and it does not mean the matter has been accepted.',
    /** Footer line. */
    footerDisclaimer:
      'This website is intended to provide information only. It is not an advertisement or solicitation of work.',
  },

  // --------------------------------------------------------------------------
  // 10. PUBLICATION STATE
  // --------------------------------------------------------------------------
  /**
   * Whether search engines may index the site.
   *
   * Keep this FALSE while the site is a review copy. GitHub Pages URLs are
   * public whether or not they are advertised, and the legal disclaimer,
   * privacy policy and practice-area copy are drafts until the advocate has
   * approved them — draft legal text sitting in Google's index is difficult to
   * undo, and the sample articles would be indexed alongside it.
   *
   * ⚖️  Set to true only once the pre-launch checklist in the README is
   *     complete and the advocate has signed off the wording.
   */
  indexable: false,

  // --------------------------------------------------------------------------
  // 11. METADATA DEFAULTS
  // --------------------------------------------------------------------------
  meta: {
    defaultTitle: 'Saurabh Harjani — Advocate | Property Title & Real Estate',
    titleTemplate: '%s — Saurabh Harjani',
    defaultDescription:
      'Saurabh Harjani, Advocate. Property title searches, real estate and corporate due diligence, trade marks, insolvency, consumer and commercial disputes.',
    locale: 'en_IN',
    /** Handle without the @, or null. */
    twitterHandle: null as string | null,
  },

  /** Year the practice site went live — used for the copyright line. */
  foundingYear: 2026,
} as const;

export type Site = typeof site;

/** True when at least one contact channel has been configured. */
export const hasContactDetails =
  Boolean(site.contact.email) || Boolean(site.contact.phone) || Boolean(site.contact.address.line1);

/** Address formatted for display, skipping any missing parts. */
export function formattedAddress(): string[] {
  const a = site.contact.address;
  const cityLine = [a.city, a.state, a.postalCode].filter(Boolean).join(', ');

  // A country on its own is not an address. Without a street or a locality
  // there is nothing worth printing under a "Chambers" heading.
  if (!a.line1 && !a.line2 && !cityLine) return [];

  return [a.line1, a.line2, cityLine || null, a.country].filter((v): v is string => Boolean(v));
}
