/**
 * The engagement sequence shown on the home page and the profile page.
 * Wording is deliberately free of outcome promises.
 */

export interface ProcessStep {
  numeral: string;
  title: string;
  body: string;
}

export const processSteps: ProcessStep[] = [
  {
    numeral: '01',
    title: 'Understand',
    body: 'Identify what happened, what you want to resolve and any dates that affect your options.',
  },
  {
    numeral: '02',
    title: 'Assess',
    body: 'Compare the agreements, notices and correspondence. Identify gaps in the record and any further checks needed.',
  },
  {
    numeral: '03',
    title: 'Advise',
    body: 'Consider the available options, the likely costs and timing, and the risks of acting or waiting.',
  },
  {
    numeral: '04',
    title: 'Act',
    body: 'Depending on the instructions agreed, the next step may be a report, a revised agreement, a reply or representation in proceedings.',
  },
];
