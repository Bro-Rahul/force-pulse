import logoImage from "@/public/images/force-pulse-logo.png"
import heroSportsImage from "@/public/images/hero-sports-arena.jpg"
import auctionBigScreenImage from "@/public/images/auction-big-screen.jpg"
import googleLogoImage from "@/public/images/google-logo.svg"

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
  },
  /** Google "G" mark for the sign-in button. Brand colours live in the SVG file. */
  googleLogoImage: {
    image: googleLogoImage,
    alt: "Google Login Image"
  }
} as const;
