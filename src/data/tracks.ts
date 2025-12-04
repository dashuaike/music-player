export interface Track {
  id: number;
  title: string;
  artist: string;
  src: string;
  cover: string;
}

export const tracks: Track[] = [
  {
    id: 1,
    title: "Midnight City",
    artist: "M83 (Cover)",
    src: "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3",
    cover: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=600&h=600",
  },
  {
    id: 2,
    title: "Summer Vibe",
    artist: "Neon Beach",
    src: "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Chad_Crouch/Arps/Chad_Crouch_-_Shipping_Lanes.mp3",
    cover: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?auto=format&fit=crop&q=80&w=600&h=600",
  },
  {
    id: 3,
    title: "Cyber Punk",
    artist: "Synth Wave",
    src: "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/WFMU/Broke_For_Free/Directionless_EP/Broke_For_Free_-_01_-_Night_Owl.mp3",
    cover: "https://images.unsplash.com/photo-1535478044878-3ed83d5456ef?auto=format&fit=crop&q=80&w=600&h=600",
  },
];
