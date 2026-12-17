import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RentHub — Equipment Rental Platform",
    short_name: "RentHub",
    description:
      "Rent construction, photography, agriculture, vehicle, event and electronic equipment from verified local owners.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf7",
    theme_color: "#e8a33d",
    categories: ["business", "shopping", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  }
}
