import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import Pipeline from "@/components/Pipeline";
import Skills from "@/components/Skills";
import ScrollTunnel from "@/components/three/ScrollTunnel";
import Projects from "@/components/Projects";
import Assistant from "@/components/Assistant";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import CursorTrail from "@/components/CursorTrail";
import WarpJump from "@/components/WarpJump";

export default function Home() {
  return (
    <main className="relative">
      <Intro />
      <Navbar />
      <Hero />
      <About />
      <Services />
      <Pipeline />
      <Skills />
      <ScrollTunnel />
      <Projects />
      <Assistant />
      <Contact />
      <Footer />
      <ChatWidget />
      <CursorTrail />
      <WarpJump />
    </main>
  );
}
