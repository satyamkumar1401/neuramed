import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  HeartHandshake,
  LayoutDashboard,
  Moon,
  Pill,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Button, Card, NeuramedLogo, Badge } from '../components/ui/Primitives';
import { useNeuramed } from '../context/NeuramedContext';

export default function LandingPage() {
  const { darkMode, toggleDarkMode, impactStats, currentUser } = useNeuramed();

  const steps = [
    { num: '01', title: 'Add your medicines', desc: 'Log dosage, quantity, and expiry dates in seconds.' },
    { num: '02', title: 'Set your medication schedule', desc: 'Choose daily, weekly, or custom reminder times.' },
    { num: '03', title: 'Receive timely reminders', desc: 'Get in-app and browser push notifications.' },
    { num: '04', title: 'Get medicine expiry alerts', desc: 'Automatic 30, 15, and 7-day expiry monitoring.' },
    { num: '05', title: 'Donate eligible unused medicines', desc: 'Connect with verified NGOs for safe redistribution.' },
  ];

  const features = [
    {
      icon: <Pill className="h-6 w-6 text-teal-600" />,
      title: 'Smart Medicine Tracker',
      desc: 'Track active prescriptions, stock levels, and doctor instructions in one unified inventory.',
    },
    {
      icon: <Bell className="h-6 w-6 text-teal-600" />,
      title: 'Medication Reminder',
      desc: 'Automated schedule reminders with one-tap Taken or Skipped logging and adherence insights.',
    },
    {
      icon: <CalendarClock className="h-6 w-6 text-teal-600" />,
      title: 'Expiry Date Monitoring',
      desc: 'Color-coded expiry alerts (30d, 15d, 7d, Expired) with an interactive expiry calendar.',
    },
    {
      icon: <HeartHandshake className="h-6 w-6 text-teal-600" />,
      title: 'Medicine Donation',
      desc: 'Submit sealed, non-expired unused medicines through a pharmacist-verified workflow.',
    },
    {
      icon: <Building2 className="h-6 w-6 text-teal-600" />,
      title: 'Verified NGO Network',
      desc: 'Only admin-verified NGOs with licensed pharmacists can inspect and collect donations.',
    },
    {
      icon: <LayoutDashboard className="h-6 w-6 text-teal-600" />,
      title: 'Personal Health Dashboard',
      desc: 'Monitor daily doses, adherence score, low-stock warnings, and donation impact.',
    },
  ];

  const testimonials = [
    {
      name: 'Riya Kulkarni',
      role: 'Caregiver, Pune (Demo Testimonial)',
      quote:
        'Managing my parents’ daily medications used to rely on sticky notes. Neuramed’s reminders and expiry alerts keep everything organized.',
    },
    {
      name: 'Dr. Arvind Menon',
      role: 'Medical Director, Partner Clinic (Demo Testimonial)',
      quote:
        'Having an audit-ready verification pipeline ensures only sealed, valid medicines reach our charitable dispensary.',
    },
    {
      name: 'Kabir Malhotra',
      role: 'Regular Donor, Bengaluru (Demo Testimonial)',
      quote:
        'When a treatment plan changed, I donated unopened strips to a verified local NGO instead of letting them expire in a drawer.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07131f] text-[#102A43] dark:text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-[#07131f]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/">
            <NeuramedLogo showTagline />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#how-it-works" className="hover:text-teal-600 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-teal-600 transition-colors">
              Features
            </a>
            <a href="#impact" className="hover:text-teal-600 transition-colors">
              Social Impact
            </a>
            <Link to="/ngos" className="hover:text-teal-600 transition-colors">
              NGO Network
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {currentUser ? (
              <Link
                to={
                  currentUser.role === 'admin'
                    ? '/admin'
                    : currentUser.role === 'ngo'
                    ? '/ngo'
                    : '/dashboard'
                }
              >
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth?mode=signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-100/70 via-transparent to-transparent dark:from-teal-950/30" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <Badge variant="info" className="mb-4 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Take Medicines on Time. Save Medicines from Waste. Save Lives.
            </Badge>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#102A43] dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Your Medicines. Your Health.{' '}
              <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
                Our Responsibility.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Neuramed helps you manage daily prescriptions, receive smart medication reminders,
              track approaching expiry dates, and safely donate eligible unused medicines to
              admin-verified NGOs.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/auth?mode=signup">
                <Button size="lg" className="gap-2">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/ngos">
                <Button variant="outline" size="lg">
                  Explore Donation Network
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-600" />
                No peer-to-peer medicine transfer
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Pharmacist &amp; NGO verification required
              </span>
            </div>
          </motion.div>

          {/* Modern Healthcare Illustration Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <Card className="overflow-hidden border-teal-200/60 dark:border-teal-900/50 bg-gradient-to-br from-white via-teal-50/30 to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/30 p-6 sm:p-8 shadow-xl">
              <svg
                viewBox="0 0 460 320"
                className="w-full h-auto"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="20" y="24" width="420" height="272" rx="22" className="fill-white dark:fill-slate-800" stroke="#0D9488" strokeOpacity="0.2" strokeWidth="2" />
                <rect x="44" y="48" width="170" height="22" rx="8" fill="#0D9488" fillOpacity="0.12" />
                <circle cx="58" cy="59" r="5" fill="#0D9488" />
                <rect x="72" y="55" width="120" height="8" rx="4" fill="#0D9488" />

                {/* Dose Card 1 */}
                <rect x="44" y="88" width="230" height="62" rx="14" className="fill-slate-50 dark:fill-slate-900" stroke="#E2E8F0" strokeOpacity="0.6" />
                <circle cx="72" cy="119" r="14" fill="#0D9488" fillOpacity="0.15" />
                <path d="M67 119l3.5 3.5L78 115" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="96" y="106" width="110" height="10" rx="5" fill="#102A43" className="dark:fill-slate-200" />
                <rect x="96" y="124" width="75" height="7" rx="3.5" fill="#64748B" fillOpacity="0.6" />
                <rect x="218" y="109" width="44" height="20" rx="10" fill="#10B981" fillOpacity="0.15" />

                {/* Dose Card 2 */}
                <rect x="44" y="164" width="230" height="62" rx="14" className="fill-slate-50 dark:fill-slate-900" stroke="#E2E8F0" strokeOpacity="0.6" />
                <circle cx="72" cy="195" r="14" fill="#3B82F6" fillOpacity="0.15" />
                <circle cx="72" cy="195" r="5" fill="#3B82F6" />
                <rect x="96" y="182" width="125" height="10" rx="5" fill="#102A43" className="dark:fill-slate-200" />
                <rect x="96" y="200" width="90" height="7" rx="3.5" fill="#64748B" fillOpacity="0.6" />

                {/* NGO Verification Badge Panel */}
                <rect x="292" y="88" width="126" height="180" rx="16" fill="#0D9488" fillOpacity="0.08" stroke="#0D9488" strokeOpacity="0.25" />
                <circle cx="355" cy="134" r="24" fill="#0D9488" />
                <path d="M355 123v22M344 134h22" stroke="white" strokeWidth="3" strokeLinecap="round" />
                <rect x="316" y="172" width="78" height="9" rx="4.5" fill="#102A43" className="dark:fill-white" />
                <rect x="322" y="190" width="66" height="7" rx="3.5" fill="#0D9488" />
                <rect x="312" y="216" width="86" height="28" rx="10" fill="#0D9488" />
                <rect x="330" y="227" width="50" height="6" rx="3" fill="white" />

                {/* Bottom Status Strip */}
                <rect x="44" y="242" width="230" height="26" rx="8" fill="#F97316" fillOpacity="0.12" />
                <circle cx="58" cy="255" r="4" fill="#F97316" />
                <rect x="70" y="251" width="165" height="7" rx="3.5" fill="#EA580C" fillOpacity="0.8" />
              </svg>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* A. How Neuramed Works */}
      <section id="how-it-works" className="border-y border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-bold text-[#102A43] dark:text-white">
              How Neuramed Works
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Five simple steps from adding your daily prescription to preventing medicine wastage.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s) => (
              <Card key={s.num} className="p-5 hover:shadow-md hover:border-teal-500/40 transition-all">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-xs font-bold text-white">
                  {s.num}
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-[#102A43] dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* B. Core Features */}
      <section id="features" className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-bold text-[#102A43] dark:text-white">
              Built for Adherence, Safety &amp; Social Impact
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Every module is designed around medication safety and zero-waste healthcare.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} className="p-6 hover:shadow-md transition-all">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 dark:bg-teal-950/60">
                  {f.icon}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#102A43] dark:text-white">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* C & D. Social Impact & Dynamic Statistics */}
      <section id="impact" className="bg-[#102A43] py-16 lg:py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <Badge className="bg-teal-500/20 text-teal-300 border-teal-400/30 mb-4">
                Social Impact Ecosystem
              </Badge>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                A Medicine You Don&apos;t Need Could Be Someone&apos;s Hope.
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Billions of usable tablets expire unused in household cabinets while underserved
                communities struggle for basic care. Neuramed bridges this gap safely—never allowing
                direct person-to-person handoffs, and routing every eligible donation through
                admin-verified NGOs and registered pharmacists.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/auth?mode=signup">
                  <Button>Become a Donor</Button>
                </Link>
                <Link to="/ngos">
                  <Button variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-slate-800">
                    View Verified NGOs
                  </Button>
                </Link>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between text-xs text-teal-300">
                <span>Live Platform Metrics</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5">Demo Figures (DB-Driven)</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Total Medicines Donated', value: impactStats.totalMedicinesDonated.toLocaleString() },
                  { label: 'Verified NGO Partners', value: impactStats.verifiedNgoPartners.toLocaleString() },
                  { label: 'Successful Donation Requests', value: impactStats.successfulDonationRequests.toLocaleString() },
                  { label: 'Medicines Saved from Wastage', value: impactStats.medicinesSavedFromWastage.toLocaleString() },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
                  >
                    <p className="font-display text-3xl font-bold text-teal-400">{stat.value}</p>
                    <p className="mt-1 text-xs text-slate-300">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. Testimonials */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-bold text-[#102A43] dark:text-white">
              Community Voices
            </h2>
            <p className="mt-2 text-xs uppercase tracking-wider text-slate-500">
              Sample Demo Content for Prototype Demonstration
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name} className="p-6 flex flex-col justify-between">
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <p className="font-display text-sm font-semibold text-[#102A43] dark:text-white">
                    {t.name}
                  </p>
                  <p className="text-xs text-teal-600 dark:text-teal-400">{t.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* F. Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <NeuramedLogo showTagline />
              <p className="mt-3 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Neuramed – Managing Medicines, Connecting Humanity. A personal medicine management
                and verified NGO donation ecosystem.
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Disclaimer: Neuramed is a medicine management tool, not a medical diagnosis or
                prescription platform. Always follow your doctor&apos;s or pharmacist&apos;s instructions.
              </p>
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#102A43] dark:text-white">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><a href="#how-it-works" className="hover:text-teal-600">About</a></li>
                <li><a href="#features" className="hover:text-teal-600">Features</a></li>
                <li><Link to="/ngos" className="hover:text-teal-600">NGO Partnership</Link></li>
                <li><Link to="/auth" className="hover:text-teal-600">Sign In</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#102A43] dark:text-white">
                Trust &amp; Legal
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <li><a href="#impact" className="hover:text-teal-600">Contact: care@neuramed.demo</a></li>
                <li><Link to="/auth" className="hover:text-teal-600">Privacy Policy</Link></li>
                <li><Link to="/auth" className="hover:text-teal-600">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-100 dark:border-slate-800 pt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Neuramed. All rights reserved. Built for safe medication adherence &amp; verified NGO donation.
          </div>
        </div>
      </footer>
    </div>
  );
}
