export type ReviewItem = {
  id?: number;
  name: string;
  stars: number;
  when: string;
  text: string;
  source: string;
};

export type GalleryItem = {
  id?: number;
  src: string;
  alt: string;
  caption: string;
};

export type SiteContent = {
  heroKicker: string;
  heroName: string;
  heroBio: string;
  heroPhotoSrc: string;
  heroPhotoAlt: string;
  shopName: string;
  address: string;
  phone: string;
  hours: [string, string][];
  squareUrl: string;
  stayKicker: string;
  stayHeading: string;
  stayBody: string;
  stayPerks: [string, string][];
  dropsKicker: string;
  dropsHeading: string;
  dropsBody: string;
  dropsNote: string;
  homeDropsHeading: string;
  homeDropsBody: string;
};

export type PublicSite = {
  content: SiteContent;
  reviews: ReviewItem[];
  gallery: GalleryItem[];
  galleryCustomized: boolean;
};

export const DEFAULT_SQUARE_URL =
  "https://app.squareup.com/appointments/buyer/widget/1sq24ibpdu37ev/L4JGT3JJH5YDF";

export const DEFAULT_CONTENT: SiteContent = {
  heroKicker: "Licensed Barber · 5 Years · Elyria, OH",
  heroName: "Josiah Ortiz",
  heroBio:
    "Clean cuts, sharp fades, and lineups with attention to detail on every visit. Currently cutting at Ohio Exclusive Barbershop in Elyria.",
  heroPhotoSrc: "/josiah-black-suit-studio.jpg",
  heroPhotoAlt:
    "Josiah Ortiz seated on a stool in a studio, wearing a black suit and white shirt",
  shopName: "Ohio Exclusive",
  address: "1033 E Broad St\nElyria, OH 44035",
  phone: "(440) 281-8526",
  hours: [
    ["Monday", "Closed"],
    ["Tuesday", "10:00 AM – 6:00 PM"],
    ["Wednesday", "10:00 AM – 6:00 PM"],
    ["Thursday", "10:00 AM – 6:00 PM"],
    ["Friday", "10:00 AM – 6:00 PM"],
    ["Saturday", "10:00 AM – 4:00 PM"],
    ["Sunday", "Closed"],
  ],
  squareUrl: DEFAULT_SQUARE_URL,
  stayKicker: "Stay connected",
  stayHeading: "Get updates from Josiah",
  stayBody: "Join my client list for a free beard trim on your first cut — just mention it at your appointment — plus schedule updates and early access to product drops.",
  stayPerks: [
    ["Welcome perk", "Free beard trim on your first cut when you join the list — just mention it at your appointment."],
    ["Schedule & holiday hour updates", "Changes to my hours or availability, sent straight to you."],
    ["Early access to future product drops", "Hear first when I release my own all-natural grooming products."],
  ],
  dropsKicker: "Coming later",
  dropsHeading: "Future Product Drops",
  dropsBody: "Get on the list to know when I release my own all-natural grooming products.",
  dropsNote: "Joining also adds you to my client list for a welcome perk, schedule updates, and product drops.",
  homeDropsHeading: "Future Product Drops",
  homeDropsBody: "Get on the list to know when I release my own all-natural grooming products.",
};

export const DEFAULT_REVIEWS: ReviewItem[] = [
  { name: "Logan Hansen", stars: 5, when: "August 2026", text: "Josiah is UNBELIEVABLE at what he does, I have been a customer of his since he started cutting hair and I have been nothing short of ecstatic about the product every time I visit. I have recently moved back to the east side but still travel the 50 minute drive just to come to this shop. It is difficult to find a more dedicated & attentive barber to what his customers want. Outside of his professional talent, he is overall just a great guy and friend. Everybody at this shop is welcoming, personable, and kind. Id definitely suggest to visit Ohio Exclusive in Elyria whenever you get a chance!", source: "BestProsInTown" },
  { name: "Brianna Donaldson", stars: 5, when: "August 2026", text: "Josiah always does a great job on my son! He refuses to go see anyone else other than Josiah!", source: "BestProsInTown" },
  { name: "Zack Hengartner", stars: 5, when: "August 2026", text: "Have always had great experiences especially with Josiah. Does great work and can tell he knows what he’s doing. Has good availability too.", source: "BestProsInTown" },
  { name: "Nael Odetallah", stars: 5, when: "about 1 year ago", text: "Josiah has been cutting my hair for years. He never disappoints with his attention to detail, great conversation and welcoming environment. I appreciate you!", source: "Localitybiz" },
  { name: "Donny Liggitt", stars: 5, when: "about 1 year ago", text: "Great atmosphere at this place, Josiah always cuts my hair, he takes attention to detail, cares about what he does and if you definitely want the best cut I would book with him. Top notch", source: "Localitybiz" },
  { name: "Carlos Trujillo", stars: 5, when: "almost 2 years ago", text: "Been going to Josiah for months now and let me say he is the real deal. He is very professional and is very skilled. Was nervous going to a different barber cause not many people know how to work with my hair but he did a phenomenal job from day 1. Also was nervous about someone ruining my beard, but again with Josiah’s skills he absolutely kills everything! Highly highly recommend his services, def worth the money!", source: "Localitybiz" },
  { name: "Ruben Rodriguez", stars: 5, when: "almost 2 years ago", text: "I've been going to this barber shop since it opened up. The shop itself has a beautiful clean interior. The staff are very friendly, welcoming and professional. I've seen most of their work and all the barbers do such a great job. My favorite in particular is Josiah. I always say I go in for a haircut and a therapy session because not only does he do a great job cutting my hair but he's also great to conversate with. Highly recommend anyone make an appointment and check it out!", source: "Localitybiz" },
  { name: "Chi sheffield", stars: 5, when: "almost 2 years ago", text: "Had an awesome experience at this barber! They nailed the haircut, and the vibe is super chill. The barbers know their stuff, plus the banter is on point. Definitely my go-to spot now, book Josiah for the hook up.", source: "Localitybiz" },
  { name: "Erika", stars: 5, when: "almost 2 years ago", text: "I’ve been going to Josiah since I’ve relocated back here a few months ago. The conversations are always great and he does amazing work. As long as he’s there I’m not going anywhere else! The shop is also high class and always clean. Couldn’t recommend this place enough.", source: "Localitybiz" },
  { name: "Krystol Mayer", stars: 5, when: "almost 3 years ago", text: "Josiah cuts both of my boys’ hair. He has always done a wonderful job and exudes excellent customer service. My 19yo has autism and Josiah was so patient and kind to him. We’ve seen a lot of barbers and are extremely happy to find a great shop and barber so close to home.", source: "Localitybiz" },
];

export const FEATURED_CUTS: GalleryItem[] = [
  { src: "/taper.jpg", alt: "Taper cut by Josiah Ortiz", caption: "Taper" },
  { src: "/mid-fade.jpg", alt: "Mid fade cut by Josiah Ortiz", caption: "Mid Fade" },
  { src: "/low-fade.jpg", alt: "Low fade cut by Josiah Ortiz", caption: "Low Fade" },
  { src: "/low-taper.jpg", alt: "Low taper cut by Josiah Ortiz", caption: "Low Taper" },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  ...FEATURED_CUTS,
  { src: "/josiah-1.jpg", alt: "Textured crop with a low taper cut by Josiah Ortiz", caption: "Textured crop · low taper" },
  { src: "/josiah-2.jpg", alt: "Buzz cut with a low fade cut by Josiah Ortiz", caption: "Buzz cut · low fade" },
  { src: "/josiah-3.jpg", alt: "Crop with a mid fade and beard cut by Josiah Ortiz", caption: "Crop · mid fade · beard" },
  { src: "/fade-design.jpg", alt: "Mid fade with a simple hair design cut by Josiah Ortiz", caption: "Mid Fade with Simple Design" },
  { src: "/hard-part-fade.jpg", alt: "Mid fade with a hard part cut by Josiah Ortiz", caption: "Mid Fade with Hard Part" },
  { src: "/skin-fade.jpg", alt: "Clean mid fade cut by Josiah Ortiz", caption: "Clean Mid Fade" },
  { src: "/high-fade-lineup.jpg", alt: "High fade with a lineup cut by Josiah Ortiz", caption: "High Fade" },
];

export const DEFAULT_PUBLIC_SITE: PublicSite = {
  content: DEFAULT_CONTENT,
  reviews: DEFAULT_REVIEWS,
  gallery: DEFAULT_GALLERY,
  galleryCustomized: false,
};
