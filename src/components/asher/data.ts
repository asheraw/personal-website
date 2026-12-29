/* ============================================================
   Shared data source for Asher Aw site.
   Both Story mode and Play mode import from here so content
   stays in sync automatically.
   ============================================================ */

export type Role = {
  role: string;
  years: string;
  note: string;
  ongoing?: boolean;
  link?: string;
  linkLabel?: string;
};

export const ROLES: Role[] = [
  {
    role: "Jesus Christ",
    years: "Ongoing since 2015",
    note: "I've played Jesus for live Easter audiences over many years.",
    ongoing: true,
    link: "https://www.youtube.com/watch?v=9JMw49sn2qg",
    linkLabel: "Watch my first performance as Jesus on YouTube",
  },
  {
    role: "Lead Roles",
    years: "Since 2005",
    note: "Drama roles in front of live audiences.",
  },
  {
    role: "Director",
    years: "Ongoing since 2014",
    note: "I direct and help out with church drama productions.",
    ongoing: true,
  },
];

export type StagePhoto = { src: string; alt: string; role: string; production: string; href?: string };

// Jesus first (ongoing role), then newest first. href: a blog post when there is one, otherwise the recording.
export const STAGE_PHOTOS: StagePhoto[] = [
  { src: "/asher/role-jesus.jpg", alt: "Asher Aw as Jesus in a white hooded robe with gold trim, looking up", role: "Jesus", production: "Easter, 2015 to today", href: "#jesus" },
  { src: "/asher/role-chancellor.jpg", alt: "Asher Aw as Right Chancellor Huo Zheng, arm raised, in a green silk robe", role: "Huo Zheng", production: "The Light of the Star, Christmas 2026", href: "https://www.youtube.com/watch?v=rUPF9YqYFz4" },
  { src: "/asher/role-joseph.jpg", alt: "Asher Aw as Joseph in a blue striped robe", role: "Joseph", production: "The Boy Who Cried Wolf, Christmas 2024", href: "/blog/christmas-2024-the-boy-who-cried-wolf" },
  { src: "/asher/role-dylan.jpg", alt: "Asher Aw as Dylan Cheng in knight's armour", role: "Dylan Cheng", production: "The Quest, Christmas 2015", href: "/blog/christmas-2015-the-quest-a-christmas-adventure" },
  { src: "/asher/role-watchmaker.jpg", alt: "Asher Aw as the Watchmaker, with grey hair and round glasses, pointing up beside an alarm clock", role: "The Watchmaker", production: "Christmas 2014", href: "/blog/christmas-2014-12-lines-of-the-watchmaker" },
  { src: "/asher/role-detective-lee.jpg", alt: "Asher Aw as Detective Lee in a scene from a murder mystery", role: "Detective Lee", production: "Drama Fest 2014" },
  { src: "/asher/role-huat-ge.jpg", alt: "Asher Aw as Huat Ge, laughing, with a scar on his cheek and a goatee", role: "Huat Ge", production: "Father's Day 2014", href: "https://www.youtube.com/watch?v=TmyZERpRtiU&t=700s" },
  { src: "/asher/role-judas.jpg", alt: "Asher Aw as Judas, clutching a bag of money", role: "Judas", production: "The Third Day, Easter 2014", href: "/blog/my-confession-5-minutes-as-judas" },
  { src: "/asher/role-max.jpg", alt: "Asher Aw as Max, shouting, in a green jacket with buckles", role: "Max", production: "Christmas at Pooperwick, Christmas 2013", href: "https://www.youtube.com/watch?v=KMJQcxeocIQ&t=420s" },
  { src: "/asher/role-sme-man.jpg", alt: "Asher Aw as SME Man in a silver coat and tie", role: "SME Man", production: "Mother's Day 2013", href: "https://www.youtube.com/watch?v=WMO9S2RDdOs&t=314s" },
  { src: "/asher/role-possessed-man.jpg", alt: "Asher Aw as the demon-possessed man, screaming as demons grab him", role: "Demon-Possessed Man", production: "Crossroads, Easter 2013", href: "https://www.youtube.com/watch?v=xJziwF6kOh8&t=420s" },
  { src: "/asher/role-manager.jpg", alt: "Asher Aw as the hotel Manager in a black suit and gold tie", role: "The Manager", production: "Because It's Christmas, Christmas 2012", href: "https://www.youtube.com/watch?v=MznoBm6cblE&t=165s" },
];

// Easter recordings of Asher as Jesus, newest first. No 2020 recording.
export const JESUS_RECORDINGS: { year: number; videoId: string }[] = [
  { year: 2026, videoId: "GXstOvFpk8s" },
  { year: 2025, videoId: "qxci0-YwPDU" },
  { year: 2024, videoId: "t78AxS1xXA8" },
  { year: 2023, videoId: "Aa8L7ykV4bk" },
  { year: 2022, videoId: "YJreZtkVp9c" },
  { year: 2021, videoId: "Lo4nLEbunSc" },
  { year: 2019, videoId: "wIwM5cj2_MQ" },
  { year: 2018, videoId: "-7kMFceUKyo" },
  { year: 2017, videoId: "z9QrsP1pErk" },
  { year: 2016, videoId: "5XRsknD089U" },
  { year: 2015, videoId: "9JMw49sn2qg" },
];

export type Stat = { value: string; label: string; detail?: string };

export const STAGE_STATS: Stat[] = [
  { value: "20+", label: "Years on Stage" },
  { value: "10+", label: "Years as Jesus (Easter)" },
  { value: "50+", label: "Live Performances" },
  { value: "Multiple", label: "Productions Directed" },
];

export const GLANCE_STATS: Stat[] = [
  { value: "20+", label: "Years on Stage" },
  { value: "50+", label: "Live Performances" },
  { value: "15+", label: "Years in Marketing" },
  { value: "100+", label: "Workshops Run" },
];

export const BRANDS = ["Lexus", "OCBC", "Bayer", "Nas Academy", "*SCAPE Singapore", "Singapore Police Force", "Singapore Heart Foundation"];

export type Topic = { title: string; body: string };

export const COACHING_TOPICS: Topic[] = [
  { title: "Personal Branding", body: "A brand voice that feels like you — not a louder version of someone else." },
  { title: "Storytelling", body: "Structuring ideas as stories. Finding the hook, the turn, the line that lands." },
  { title: "Content Creation", body: "From idea to published. Practical systems for creators who want to ship consistently." },
  { title: "Social Media Strategy", body: "Choosing platforms and formats that fit your voice — and ignoring the rest without guilt." },
  { title: "Confidence on Camera", body: "On-camera presence for introverts. Calm, grounded, and quietly magnetic." },
  { title: "Presentation Skills", body: "From boardroom to keynote. Owning the room without performing for it." },
  { title: "Authentic Communication", body: "Communicating in a way that feels natural, instead of imitating louder personalities." },
  { title: "AI-Assisted Content", body: "Using generative AI as a thinking partner — prompting, editing, scaling your voice." },
];

export type Credential = { label: string; value: string };

export const COACHING_CREDENTIALS: Credential[] = [
  { label: "Current Trainer", value: "Nas Academy" },
  { label: "Multiple Winner", value: "Trainer of the Month" },
  { label: "Corporate Trainer", value: "Workshops & Facilitation" },
  { label: "1:1 Coach", value: "Founders & Creators" },
];

export const FAITH_VALUES = ["Integrity", "Humility", "Service", "Compassion", "Excellence"];

export const PRINCIPLES = [
  "Stories bring people closer than facts alone.",
  "Anyone can learn to communicate well.",
  "Being real has a longer effect than putting on a show.",
  "You probably have experience you've forgotten about. It could help someone else.",
  "Confidence comes from doing it again and again.",
  "To grow, you learn, unlearn and learn again, especially in hard times.",
];

export const PERSONALITY = [
  "Curious", "Analytical", "Creative", "Approachable", "Encouraging", "Observant",
];

export const COACHING_PHILOSOPHY_QUOTE =
  "Communicate in a way that feels natural. Don't try to imitate louder personalities — find the version of you that the room actually wants to hear.";

// Shared between Philosophy.tsx (Story mode) and PlaySections.tsx (Play
// mode) -- previously each hardcoded its own near-identical copy, which is
// exactly how the "Not rules. Not a manifesto." wording drifted into only
// one of the two. One string now, imported by both.
export const PHILOSOPHY_CLOSING_NOTE =
  "I like finding out why people think the way they do, and making complicated ideas simple. These beliefs guide the projects I choose, how I run my workshops, and how I answer the question every coach gets asked: “What should I say?”";

// Shared between CoachingSection.tsx and PlaySections.tsx for the same
// reason -- one line instead of two copies that can quietly say different
// things.
export const COACHING_INTRO =
  "You don't need to copy louder people. Learn to say what you mean, clearly, in your own way. You'll practise a lot, because confidence comes from doing it, not from hearing about it.";

export const CONTACT_INFO = {
  email: "hello@asheraw.com",
  whatsapp: "+65 9188 1944",
  whatsappUrl: "https://wa.me/6591881944",
};

export const SOCIALS = [
  { label: "YouTube", href: "https://www.youtube.com/@itsAsherAw" },
  { label: "Instagram", href: "https://www.instagram.com/itsAsherAw" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/itsAsherAw" },
  { label: "TikTok", href: "https://www.tiktok.com/@itsAsherAw" },
  { label: "X", href: "https://x.com/AsherAw" },
];

export const STAGE_PILLARS = [
  { title: "Performance", body: "Stage roles combining emotional depth, storytelling, and meaningful themes for live audiences." },
  { title: "Portrayal", body: "Portraying Jesus Christ in Easter productions across multiple years — currently ongoing." },
  { title: "Direction", body: "Directing and contributing to church drama productions, leading ensembles from rehearsal to stage." },
];
