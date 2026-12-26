export default {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    return Object.entries({
      bio: "biography",
      shows: "shows",
      media: "media",
      affiliates: "affiliates",
      Audio: "audio",
      index: "",
    }).map(([file, path]) => ({
      source: "/" + file + ".html",
      destination: "/" + path,
      permanent: true,
    }));
  },
};
