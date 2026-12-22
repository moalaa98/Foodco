import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"] });
const body = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Foodco | The good taste of life",
  description:
    "Foodco National Foodstuff brings rice, oils and pantry favorites to homes across the UAE and the region, with brands including Shehrazade, Virginia, Mubarak and Al Safwa.",
};

export const viewport: Viewport = { themeColor: "#fef7e2" };

// Decides before first paint whether the intro plays. Add ?intro to the URL to replay it.
const introGate = `(function(){var d=document.documentElement,s="play";try{
if(matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash)s="done";
else if(!/[?&]intro\\b/.test(location.search)&&sessionStorage.getItem("foodco-intro-seen"))s="done";
}catch(e){}d.dataset.intro=s})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
