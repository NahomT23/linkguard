import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LinkGuard",
    short_name: "LinkGuard",
    description: "Paste a link you’re not sure about and see where it really goes.",
    id: "/",
    start_url: "/",
    display: "standalone",
    background_color: "#06383d",
    theme_color: "#ffd21f",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Handled on the device by public/sw.js, so the shared link isn't sent to us.
    share_target: {
      action: "/share",
      method: "POST",
      enctype: "multipart/form-data",
      params: { title: "title", text: "text", url: "url" },
    },
  };
}
