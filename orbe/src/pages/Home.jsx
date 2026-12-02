import { useEffect, useState } from 'react';
import Header, { SECTIONS } from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import Intro from '../components/Intro.jsx';
import Trades from '../components/Trades.jsx';
import Portfolio from '../components/Portfolio.jsx';
import Services from '../components/Services.jsx';
import CutCalculator from '../components/CutCalculator.jsx';
import Differentiators from '../components/Differentiators.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';
import { ScrollTrigger, scrollToTarget } from '../lib/motion.js';

export default function Home({ onLogin, onRegister }) {
  const [active, setActive] = useState(null);
  const onSection = (id) => scrollToTarget(id);

  // Highlight the current section in the navigation.
  useEffect(() => {
    const triggers = SECTIONS.map((s) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => self.isActive && setActive(s.id),
        onLeaveBack: () => s.id === SECTIONS[0].id && setActive(null),
      })
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <>
      <Header onSection={onSection} onLogin={onLogin} active={active} />
      <main id="conteudo">
        <Hero onSection={onSection} onLogin={() => onRegister(false)} />
        <Intro />
        <Trades />
        <Portfolio />
        <Services />
        <CutCalculator />
        <Differentiators />
        <Contact onLogin={onLogin} onRegister={onRegister} />
      </main>
      <Footer onSection={onSection} />
    </>
  );
}
