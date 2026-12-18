import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AJ AZEEM JABBAR CHICKEN MUTTON STALL",
    short_name: "AJ Azeem Jabbar",
    description:
      "Fresh chicken, traditional நாட்டுக்கோழி, wholesale poultry, and home delivery in Salamangalam, Tamil Nadu 601301.",
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#C99B55",
    icons: [
      {
        src: "/images/intro-rooster-opener.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}
