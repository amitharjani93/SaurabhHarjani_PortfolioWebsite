/** ⚖️ General information for review by the advocate before publication. */
export interface FaqItem {
  question: string;
  answer: string[];
  areas: string[];
}

export const faqs: FaqItem[] = [
  {
    question: 'What happens during an initial consultation?',
    answer: [
      'The discussion starts with what happened, the decision you face and any relevant dates. It may identify options immediately or show that a document or public record needs to be checked first.',
    ],
    areas: ['general'],
  },
  {
    question: 'What should I prepare before getting in touch?',
    answer: [
      'Make a short timeline and note what you want to resolve. Keep relevant deeds, agreements, notices, receipts and correspondence to hand. A brief, non-confidential summary is enough for the first inquiry.',
      'Do not rely on the form for an urgent hearing or filing deadline. Sending an inquiry does not stop time running.',
    ],
    areas: ['general'],
  },
  {
    question: 'Does submitting an inquiry create an advocate-client relationship?',
    answer: [
      'No. An inquiry alone does not mean that Saurabh has agreed to advise or represent you. Confirm acceptance and the scope of any engagement separately before relying on anyone to act on your behalf.',
    ],
    areas: ['general'],
  },
  {
    question: 'How are consultation arrangements confirmed?',
    answer: [
      'Consultations are by appointment. A preferred time on the form is a request, not a booking. Confirm the date, format and any applicable fee separately.',
    ],
    areas: ['general'],
  },
  {
    question: 'Should I send documents with my inquiry?',
    answer: ['Please wait until you know which documents are needed and how to share them. Do not include confidential information, identity numbers or copies of deeds in the initial message.'],
    areas: ['general'],
  },
  {
    question: 'Is there a charge for the first consultation?',
    answer: ['The scope of a discussion and a detailed document review can differ. Ask about the fee and what it covers before confirming an appointment.'],
    areas: ['general'],
  },
  {
    question: 'What if I am unsure which practice area applies?',
    answer: ['Choose “Another matter / not sure” on the form. Describe the decision you need to make rather than trying to identify the legal category.'],
    areas: ['general'],
  },
  {
    question: 'Is a registered sale deed enough to establish clear title?',
    answer: ['Registration records a transaction. It does not by itself establish that the seller held the entire interest transferred or that no other claim exists. Earlier deeds, inheritance records and outstanding mortgages may affect what the buyer acquires.'],
    areas: ['property-title-search'],
  },
  {
    question: 'Does mutation establish ownership?',
    answer: ['Mutation updates revenue or municipal records, often for tax purposes. An entry in a person’s name does not by itself confer title. The basis for the entry, such as a deed or inheritance, needs separate examination.'],
    areas: ['property-title-search'],
  },
  {
    question: 'What is the difference between a title search and property due diligence?',
    answer: ['A title search traces ownership and checks for competing rights. Due diligence may also cover land use, permissions, building plans and the terms of the proposed transaction. A buyer may need both even if the ownership history is clear.'],
    areas: ['property-title-search'],
  },
  {
    question: 'Is a 30-year title search always required?',
    answer: ['No single period applies to every property. The starting point depends on the nature of the property, its ownership history, available documents and applicable legal requirements. A lender may have separate requirements for its own review.'],
    areas: ['property-title-search'],
  },
  {
    question: 'Can an encumbrance search reveal every claim?',
    answer: ['No. A search is limited by the records, identifiers and dates covered. An unregistered interest, an undisclosed claim or a record indexed under a different property description may not appear in the result.'],
    areas: ['property-title-search'],
  },
  {
    question: 'Which documents are relevant for inherited property?',
    answer: ['The earlier owner’s title documents, death certificate, will if any, succession records and any partition or release deeds are useful starting points. The documents needed depend on how the property passed and the law that applies.'],
    areas: ['property-title-search'],
  },
  {
    question: 'What does a title search report tell a buyer?',
    answer: ['The report identifies the interest the seller appears to hold, the supporting records and any gaps or risks. It may call for a lender’s release, a missing deed or further verification before payment. It is not a guarantee of clear title.'],
    areas: ['property-title-search'],
  },
  {
    question: 'What should I look for before paying an advance?',
    answer: ['Check what the advance secures, whether it is refundable, which records the seller must supply and what happens if a title issue or delay prevents completion. The answer depends on the proposed terms.'],
    areas: ['real-estate-property'],
  },
  {
    question: 'Which records matter if the builder has delayed possession?',
    answer: ['The allotment letter, agreement, promised possession date, payment receipts and correspondence about extensions help establish the timeline. Any notices or revised offers may affect the options available.'],
    areas: ['real-estate-property'],
  },
  {
    question: 'What should be checked when buying a builder floor?',
    answer: ['Compare the floor and area offered with the approved plan and the owner’s arrangement with the builder. Check the share in the land, access, parking and rights over common areas or the terrace.'],
    areas: ['real-estate-property'],
  },
  {
    question: 'Why check the authority of a company signatory?',
    answer: ['A company acts through individuals. Their authority may cover only certain documents, amounts or steps. The proposed transaction should be compared with the relevant resolution or delegation.'],
    areas: ['corporate-commercial-advisory'],
  },
  {
    question: 'What belongs in a corporate due diligence file for a property purchase?',
    answer: ['Start with the proposed agreement, ownership documents, company particulars, relevant resolutions and details of any lender or third-party approvals. The list depends on the parties and the structure of the transaction.'],
    areas: ['corporate-commercial-advisory'],
  },
  {
    question: 'Does a trade mark search guarantee registration?',
    answer: ['No. A search can identify earlier marks, but the Registry may raise other objections and third parties may oppose the application. Some earlier use may not appear on the register.'],
    areas: ['intellectual-property-trademarks'],
  },
  {
    question: 'What does a trade mark examination report mean?',
    answer: ['It sets out objections to an application. The report, application details, date of receipt and any cited marks help identify the issues and the time available to respond.'],
    areas: ['intellectual-property-trademarks'],
  },
  {
    question: 'Someone is using a similar mark. What records are relevant?',
    answer: ['Keep dated examples of both marks as used, such as invoices, packaging, catalogues and screenshots. The goods or services, registration details and dates of use help distinguish a possible infringement claim from a registration issue.'],
    areas: ['intellectual-property-trademarks'],
  },
  {
    question: 'How long does trade mark registration take?',
    answer: ['Timing varies with examination, objections and any opposition. The application status and latest Registry communication are more useful than a general estimate.'],
    areas: ['intellectual-property-trademarks'],
  },
  {
    question: 'How does corporate insolvency resolution differ from liquidation?',
    answer: ['Resolution considers proposals for dealing with the company’s financial distress. Liquidation involves dealing with its assets and distributing proceeds under the applicable law. The latest order helps identify which stage applies.'],
    areas: ['insolvency-restructuring'],
  },
  {
    question: 'Which records help identify a secured asset?',
    answer: ['The financing and security documents, registration records, asset schedule and ownership papers can be compared. A mismatch in the property description or asset number may require further checks.'],
    areas: ['insolvency-restructuring'],
  },
  {
    question: 'What records help support a consumer complaint?',
    answer: ['Keep the invoice, warranty, product or service description, complaint numbers and replies. Dates of repairs, replacement requests and refund offers help show how the supplier responded.'],
    areas: ['civil-matters'],
  },
  {
    question: 'Is an invoice enough to recover an unpaid amount?',
    answer: ['An invoice records a demand for payment. Orders, delivery acknowledgements, bank entries and correspondence may also be needed to establish performance and the balance due.'],
    areas: ['civil-matters'],
  },
  {
    question: 'Is a legal notice always necessary before filing a case?',
    answer: ['No. The applicable law, contract, parties and remedy determine whether notice or another preliminary step is required. A notice does not necessarily extend the time available to file.'],
    areas: ['civil-matters'],
  },
  {
    question: 'Can a dispute be settled without going to court?',
    answer: ['Negotiation or mediation may help if the parties can agree on a remedy. A settlement should identify the obligations, dates for performance and consequences if the terms are not met.'],
    areas: ['civil-matters'],
  },
];

export function faqsFor(area: string): FaqItem[] {
  return faqs.filter((f) => f.areas.includes(area));
}
