import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/landing/Hero';
import TrustBar from '@/components/landing/TrustBar';
import Problem from '@/components/landing/Problem';
import Features from '@/components/landing/Features';
import HowItWorks from '@/components/landing/HowItWorks';
import Privacy from '@/components/landing/Privacy';
import CTA from '@/components/landing/CTA';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <Problem />
        <Features />
        <Privacy />
        <HowItWorks />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
