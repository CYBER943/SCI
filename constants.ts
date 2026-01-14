import { CaseStaticInfo, JudgmentOption } from './types';

export const CASE_LIST: CaseStaticInfo[] = [
  { id: 1, title: "Digital Surveillance Ordinance", shortDesc: "Government power vs. Individual Privacy in the digital age." },
  { id: 2, title: "Media Sting Scandal", shortDesc: "Entrapment journalism ethics vs. Public right to know." },
  { id: 3, title: "Pension Rights Case", shortDesc: "State economic burden vs. Senior citizen welfare." },
  { id: 4, title: "River Pollution Dispute", shortDesc: "Industrial development vs. Environmental protection of sacred rivers." },
  { id: 5, title: "Hijab vs School Uniform", shortDesc: "Religious expression vs. Institutional discipline in education." },
  { id: 6, title: "Mayor’s Emergency Powers", shortDesc: "Local governance autonomy vs. Central oversight." },
  { id: 7, title: "Electoral Bonds Transparency", shortDesc: "Anonymous political funding vs. Voter's right to information." },
  { id: 8, title: "AI Facial Recognition Abuse", shortDesc: "Policing efficiency vs. Mass surveillance risks." },
  { id: 9, title: "Farmers’ Protest Crackdown", shortDesc: "Right to protest vs. Public order and economic disruption." },
  { id: 10, title: "Social Media Regulation Act", shortDesc: "Combating misinformation vs. Free speech censorship." },
  { id: 11, title: "Crypto Ban Challenge", shortDesc: "Economic sovereignty vs. Financial innovation freedom." },
  { id: 12, title: "Bollywood Censorship Dispute", shortDesc: "Artistic freedom vs. Cultural/Religious sentiments." },
  { id: 13, title: "Reservation in Private Jobs", shortDesc: "Affirmative action vs. Free market meritocracy." },
  { id: 14, title: "Drone Policing Privacy Case", shortDesc: "Aerial surveillance vs. Residential privacy rights." },
  { id: 15, title: "Interstate River Interlinking Case", shortDesc: "Federal water sharing vs. Ecological impact." },
  { id: 16, title: "Women’s Unpaid Labour Rights", shortDesc: "Recognition of domestic work in GDP vs. Traditional family structure." },
  { id: 17, title: "Religious Noise Pollution Case", shortDesc: "Freedom of religion vs. Public nuisance laws." },
  { id: 18, title: "Fake News Defamation Case", shortDesc: "Platform liability vs. Safe harbor provisions." },
  { id: 19, title: "NRI Voting Rights Case", shortDesc: "Diaspora inclusion vs. Residency requirements." },
  { id: 20, title: "Street Vendors Eviction Case", shortDesc: "Urban planning aesthetics vs. Livelihood of the poor." }
];

export const JUDGMENT_OPTIONS: JudgmentOption[] = [
  { label: "Uphold for Petitioner (Pro-Citizen)", philosophy: 'PRO_CITIZEN', reasoning: "The rights of the individual must supersede the convenience of the state." },
  { label: "Uphold for Respondent (Pro-State)", philosophy: 'PRO_STATE', reasoning: "National interest and stability require these measures." },
  { label: "Balanced Judgment", philosophy: 'BALANCED', reasoning: "Allow with strict guidelines and oversight committees." },
  { label: "Dismiss on Technicality", philosophy: 'CONSERVATIVE', reasoning: "This is a matter for Parliament, not the Judiciary." }
];

export const INITIAL_STATS = {
  publicOpinion: 50,
  democracyIndex: 60,
  statePressure: 40,
  mediaNarrative: 50
};