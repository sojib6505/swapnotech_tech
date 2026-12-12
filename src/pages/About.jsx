import AboutSection from "../components/about/AboutSection";
import BeliefsSection from "../components/about/BeliefsSection";
import ServicesSection from "../components/about/ServicesSection";
import ClientLogos from "../components/ui/ClientLogos";
import Team from "../components/ui/Team";

export default function About() {
  return (
    <main className="bg-white text-[#18181B]">
      <AboutSection />
      {/* <Team /> */}
      <BeliefsSection />
      <ServicesSection />
      <ClientLogos/>
    </main>
  );
}