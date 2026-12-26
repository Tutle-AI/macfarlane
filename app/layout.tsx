import "@fontsource-variable/dm-sans";
import "@fontsource-variable/source-serif-4";
import "./style.css";
export const metadata = {
  title: "Seth MacFarlane Unlimited",
  description:
    "An independent fan site for Seth MacFarlane. News, stories, shows and music since 2005.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
