import { AboutUs } from "@/components/AboutUs";
import { BrandScenes } from "@/components/BrandScenes";
import { Footer } from "@/components/Footer";
import { News } from "@/components/News";
import { Opening } from "@/components/Opening";
import { OurPromise } from "@/components/OurPromise";

export default function Home() {
  return (
    <>
      <main>
        <Opening />
        <AboutUs />
        <BrandScenes />
        <OurPromise />
        <News />
      </main>
      <Footer />
    </>
  );
}
