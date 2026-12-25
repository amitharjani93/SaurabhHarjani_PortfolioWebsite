export const personal = 'Personal consumer';
export const enterprise = 'Enterprise';

// The affected interest determines the persona. Size describes an example, not eligibility.
export const jobs = [
  { audience: personal, job: 'Check a flat before paying a deposit', actor: 'Home buyer', area: 0,
    cues: [/purchase|buyer/i, /sale deed|deposit/i], shortcut: /title|buy/i,
    records: [/sale deed/i, /mortgage/i], decision: /before payment|before paying|before a purchase/i },
  { audience: personal, job: 'Sell an inherited share', actor: 'Helping a parent', area: 0,
    cues: [/inherited|inheritance/i, /co-owner|undivided share/i], shortcut: /inheri|co-own/i,
    records: [/\bwill\b/i, /release deed/i], decision: /whose share|who.*needs to join/i },
  { audience: personal, job: 'Respond to delayed possession', actor: 'Household awaiting a home', area: 1,
    cues: [/builder/i, /possession date/i], shortcut: /builder|possession|delay/i,
    records: [/allotment letter/i, /payment receipts/i], decision: /provisions that address delay|revised possession date/i },
  { audience: personal, job: 'Complain about a faulty product', actor: 'Helping a friend', area: 5,
    cues: [/consumer complaint/i, /defective|faulty/i], shortcut: /consumer|faulty/i,
    records: [/warranty/i, /service requests|complaint numbers/i], decision: /remedy sought|refund offers/i },
  { audience: enterprise, job: 'Respond to a trade mark objection', actor: 'Small business owner', area: 3,
    cues: [/objection/i, /examination report/i], shortcut: /trade mark/i, business: /product name|business/i,
    records: [/examination report/i, /application number|application details|application or registration number/i],
    output: /prepare a response|prepare the filing/i, profile: /trade mark applications/i },
  { audience: enterprise, job: 'Recover an unpaid invoice', actor: 'Self-employed supplier', area: 5,
    cues: [/invoice/i, /recovery suits/i], shortcut: /recover|invoice/i, business: /customer|supplier/i,
    records: [/invoice/i, /delivery record/i], output: /prepare a notice|prepare.*suit/i, profile: /recovery suits|suits for recovery/i },
  { audience: enterprise, job: 'Review a commercial lease', actor: 'Small shop owner', area: 1,
    cues: [/lease/i, /deposit/i], shortcut: /lease|rent/i, business: /commercial lease|business premises|shop|office premises/i,
    records: [/\bleases?\b/i, /draft agreement/i], output: /reflect agreed changes|revised agreement/i, profile: /\b(?:leases?|tenancy)\b/i },
  { audience: enterprise, job: 'Check authority to sign a property deal', actor: 'Mid-sized company director', area: 2,
    cues: [/signatory/i, /resolution/i], shortcut: /corporate|signatory|company/i, business: /company/i,
    records: [/resolution/i, /agreement/i], output: /due diligence reports/i, profile: /corporate due diligence/i },
  { audience: enterprise, job: 'Assess property offered as security', actor: 'Lender’s credit team', area: 0,
    cues: [/lender/i, /security/i], shortcut: /title|security/i, business: /lender/i,
    records: [/mortgage/i, /title documents|sale deed/i], output: /title search report/i, profile: /title examination/i },
  { audience: enterprise, job: 'Review liquidation reporting', actor: 'Large company finance team', area: 4,
    cues: [/asset memorandums/i, /liquidation reports/i], shortcut: /insolvency|liquidation/i, business: /financial institution/i,
    records: [/asset schedules/i, /financing documents/i], output: /liquidation reports/i, profile: /liquidation reports/i },
  { audience: enterprise, job: 'Assess trade mark infringement', actor: 'Mid-sized brand owner', area: 3,
    cues: [/infringement/i, /claim or defence/i], shortcut: /trade mark/i, business: /competitor/i,
    records: [/packaging/i, /invoices/i], output: /papers for proceedings/i, profile: /infringement proceedings/i },
];

export function evaluatePersonas(journeys, signals) {
  const assessments = jobs.map(task => {
    const pair = journeys.filter(j => j.job === task.job && j.audience === task.audience);
    const phone = pair.find(j => j.device === 'Phone');
    const desktop = pair.find(j => j.device === 'Desktop');
    if (!phone || !desktop || pair.length !== 2 || phone.path !== desktop.path) {
      throw new Error(`Missing or inconsistent evidence for ${task.job}`);
    }
    const { text, label, menu } = signals.areas.get(phone.path);
    const isPersonal = task.audience === personal;
    const limit = isPersonal ? 60 : 90;
    const checks = {
      'Relevant cues on both screens': pair.every(j => j.supported),
      'Direct contact on both screens': pair.every(j => j.reached),
      'Recognisable home shortcut': task.shortcut.test(label),
      [`Estimated fit within ${limit}s`]: pair.every(j => j.supported && j.fit <= limit),
      'Two supporting records': task.records.every(pattern => pattern.test(text)),
      ...(isPersonal ? {
        'Decision or remedy explained': task.decision.test(text),
        'Initial privacy guidance': signals.privacy,
        'Direct phone menu shortcut': menu,
        'Copy contact details on phone': signals.phoneCopy,
        'Direct contact on first phone screen': phone.contact.emailTop < phone.contact.height &&
          phone.contact.phoneTop < phone.contact.height,
      } : {
        'Explicit business context': task.business.test(text),
        'Possible work product named': task.output.test(text),
        'Relevant experience on Profile': task.profile.test(signals.profile),
        'Copy contacts for internal handoff': signals.desktopCopy,
        'Draft keeps fields and does not retain stale details': signals.draft,
      }),
    };
    if (Object.keys(checks).length !== 10 || Object.values(checks).some(v => typeof v !== 'boolean')) {
      throw new Error(`Incomplete persona checks for ${task.job}`);
    }
    return { audience: task.audience, actor: task.actor, job: task.job, label,
      score: Object.values(checks).filter(Boolean).length, checks };
  });
  return [personal, enterprise].map(audience => {
    const tasks = assessments.filter(t => t.audience === audience);
    const mean = tasks.reduce((sum,t) => sum + t.score, 0) / tasks.length;
    return { audience, score: Number(mean.toFixed(1)), tasks };
  });
}
