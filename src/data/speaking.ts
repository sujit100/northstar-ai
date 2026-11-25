export interface SpeakingItem {
  kind: 'video' | 'panel';
  label: string; // small line above the title, e.g. "Conference talk"
  host: string; // who ran it
  date: string;
  title: string;
  summary: string;
  url: string;
  cta: string;
  // Optional photo in /public (e.g. '/speaking/ccw-las-vegas.jpg'). Without one,
  // the card shows a designed tile instead.
  image?: string;
  imageAlt?: string;
  duration?: string;
  thumbLine: string; // short line shown on the designed tile
  thumbPlace?: string;
}

// Newest first.
export const speaking: SpeakingItem[] = [
  {
    kind: 'video',
    label: 'Conference talk',
    host: 'CX Network',
    date: 'July 2026',
    title: 'How AI is changing customer experience in the contact center',
    summary:
      'A 31-minute session for All Access: Future Contact Centers, on giving support agents full context for every request and building the knowledge base behind it.',
    url: 'https://www.cxnetwork.com/plus/video/contact-centers-how-to-use-ai-to-cut-ticket-resolution-times-by-150',
    cta: 'Watch the session',
    duration: '31:29',
    image: '/speaking/cx-network-session.jpg',
    imageAlt: 'Sujit Mohanty speaking with host Chloe Chappell in a CX Network All Access session',
    thumbLine: 'How CX is evolving with AI',
    thumbPlace: 'CX Network',
  },
  {
    kind: 'panel',
    label: 'Panel speaker',
    host: 'Customer Contact Week',
    date: 'Las Vegas',
    title: 'On stage at CCW Las Vegas',
    summary:
      "Panel discussions at the world's largest customer contact event, on changing customer expectations and when to use AI agents versus a person.",
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7478531978766688256/',
    cta: 'See the post on LinkedIn',
    image: '/speaking/ccw-las-vegas-panel.jpg',
    imageAlt: 'Sujit Mohanty speaking into a microphone on a five-person panel at Customer Contact Week',
    thumbLine: 'On stage at CCW',
    thumbPlace: 'Las Vegas',
  },
];
