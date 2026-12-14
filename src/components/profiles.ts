import { FileText } from "lucide-react";
import { GitHubLogo, LinkedInLogo, UpworkLogo } from "./logos";

export const EMAIL = "me@haidersajjad.com";

/** Haider's profiles and CV. Every link to them on the site comes from here. */
export const profiles = [
  {
    icon: LinkedInLogo,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/haidersajjadazmat/",
  },
  { icon: GitHubLogo, label: "GitHub", href: "https://github.com/HSA-ATTOCK" },
  {
    icon: UpworkLogo,
    label: "Upwork",
    href: "https://www.upwork.com/freelancers/~011382bef96a02b3f6",
  },
  {
    icon: FileText,
    label: "CV",
    href: "https://drive.google.com/file/d/1R4En0yEt5az3472uJsF63AIcoWdQKLGP/view?usp=drivesdk",
  },
];
