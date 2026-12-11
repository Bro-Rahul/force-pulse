import logoImage from "@/public/images/force-pulse-logo.png"
import heroSportsImage from "@/public/images/hero-sports-arena.jpg"
import auctionBigScreenImage from "@/public/images/auction-big-screen.jpg"

export const IMAGES = {
  logoImage: {
    image: logoImage,
    alt: "Force Pulse Logo Image"
  },
  heroSportsImage: {
    image: heroSportsImage,
    alt: "Hero Image Banner"
  },
  auctionBigScreenImage: {
    image: auctionBigScreenImage,
    alt: "Force Pulse Aution Image"
  }
} as const;
