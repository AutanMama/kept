/**
 * Job sites Kept knows. `url` is the page where the site asks for your CV.
 * `confirmed` = we've seen that page ourselves. For the rest, Kept starts at the
 * site's main page and learns the real upload page the first time the user puts
 * their CV in there.
 */
export type KnownSite = { name: string; host: string; url: string; confirmed: boolean; note?: string };

export const catalog: KnownSite[] = [
  { name: "Wellfound", host: "wellfound.com", url: "https://wellfound.com/profile/edit/resume", confirmed: true },
  {
    name: "Mercor",
    host: "work.mercor.com",
    url: "https://work.mercor.com/profile?tab=resume",
    confirmed: true,
    note: "PDF up to 3 MB",
  },
  {
    name: "LinkedIn",
    host: "linkedin.com",
    url: "https://www.linkedin.com/jobs/application-settings/",
    confirmed: false,
  },
  { name: "Indeed", host: "indeed.com", url: "https://profile.indeed.com/", confirmed: false },
  { name: "micro1", host: "micro1.ai", url: "https://www.micro1.ai/", confirmed: false },
  { name: "Turing", host: "turing.com", url: "https://developers.turing.com/", confirmed: false },
];
