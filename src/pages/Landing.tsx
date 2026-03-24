import { ToastProvider } from '../components/ui/Toast'
import LandingNav from '../components/landing/LandingNav'
import Hero from '../components/landing/Hero'
import Features from '../components/landing/Features'
import HowItWorks from '../components/landing/HowItWorks'
import Stats from '../components/landing/Stats'
import Footer from '../components/landing/Footer'

export default function Landing() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface-bg dark:bg-dark-bg">
        <LandingNav />
        <Hero />
        <Features />
        <HowItWorks />
        <Stats />
        <Footer />
      </div>
    </ToastProvider>
  )
}
