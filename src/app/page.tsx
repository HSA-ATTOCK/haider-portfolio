import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Film from "@/components/film/Film";
import HangingPass from "@/components/pass/HangingPass";
import About from "@/components/About";
import Services from "@/components/Services";
import Pipeline from "@/components/Pipeline";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Assistant from "@/components/Assistant";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import LiquidPointer from "@/components/pointer/LiquidPointer";
import LiquidJump from "@/components/LiquidJump";

export default function Home() {
  return (
    <main className="relative">
      <Intro />
      <Navbar />
      <Film />
      <HangingPass />
      <About />
      <Services />
      <Pipeline />
      <Skills />
      <Projects />
      <Assistant />
      <Contact />
      <Footer />
      <ChatWidget />
      <LiquidPointer />
      <LiquidJump />
    </main>
  );
}
