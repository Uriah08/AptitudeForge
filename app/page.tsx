import Navbar from '@/components/sections/Navbar'
import HeroSection from '@/components/sections/HeroSection'
import StatsRow from '@/components/sections/StatsRow'
import TopicGrid from '@/components/sections/TopicGrid'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f9f9fb] dark:bg-[#0e0e11] transition-colors duration-300">
      <Navbar />

      <div className="max-w-2xl mx-auto px-6 pt-12 pb-24">
        <HeroSection />
        <StatsRow />

        <div className="my-12 border-t border-gray-100 dark:border-white/10" />

        <TopicGrid />

        <p className="text-xs text-gray-400 dark:text-gray-600 mt-14 font-light">
          Progress is saved locally in your browser.
        </p>
      </div>
    </main>
  )
}