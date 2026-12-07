import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Code,
  Palette,
  Smartphone,
  PenTool,
  Globe,
  ShieldCheck,
  Zap,
  Users,
  Briefcase,
  Menu,
  X,
  CheckCircle
} from 'lucide-react'
import { Link } from 'react-router-dom'

const categories = [
  { name: 'Web Development', jobs: '120+ Projects', icon: Code },
  { name: 'UI/UX Design', jobs: '85+ Projects', icon: Palette },
  { name: 'Mobile Development', jobs: '65+ Projects', icon: Smartphone },
  { name: 'Content Writing', jobs: '90+ Projects', icon: PenTool },
  { name: 'Digital Marketing', jobs: '75+ Projects', icon: Globe },
  { name: 'Other Services', jobs: '50+ Projects', icon: Briefcase },
]

const projects = [
  { title: 'Modern Business Website', company: 'TechNova Solutions', budget: '$300 - $500', category: 'Web Development', skills: 'HTML, CSS, JavaScript', level: 'Intermediate' },
  { title: 'Mobile App UI Design', company: 'Creative Studio', budget: '$200 - $400', category: 'UI/UX Design', skills: 'Figma, UI Design', level: 'Beginner' },
  { title: 'Node.js Backend API', company: 'CloudWorks', budget: '$400 - $700', category: 'Web Development', skills: 'Node.js, MongoDB', level: 'Advanced' },
]

function App() {
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const filteredProjects = projects.filter((project) =>
    `${project.title} ${project.category} ${project.skills} ${project.company}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-white text-slate-800">

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link to="/" className="text-2xl font-extrabold tracking-tight text-slate-950">
            Freelance<span className="text-emerald-500">Hub.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#home" className="transition hover:text-emerald-600">Home</a>
            <a href="#categories" className="transition hover:text-emerald-600">Categories</a>
            <a href="#projects" className="transition hover:text-emerald-600">Projects</a>
            <a href="#about" className="transition hover:text-emerald-600">About Us</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link to="/auth" className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100">
              Login
            </Link>
            <Link to="/auth" className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600">
              Get Started <ArrowRight className="ml-1 inline" size={16} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg bg-slate-100 p-2 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-5 md:hidden">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
            <a href="#projects" onClick={() => setMenuOpen(false)}>Projects</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
            <Link to="/auth" onClick={() => setMenuOpen(false)} className="font-bold text-emerald-600">Login / Signup</Link>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section id="home" className="relative overflow-hidden bg-slate-950">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 md:grid-cols-2 md:py-32">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-400">
              <Zap size={15} />
              YOUR CAREER, YOUR RULES
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Freelance Jobs & Hire Skilled Freelancers.
              <span className="block text-emerald-400">Build Your Future with FreelanceHub.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 md:text-lg">
              Discover freelance projects in web development, UI/UX design, content
              writing, and digital marketing. Connect with clients, showcase your skills,
              hire talented professionals, and grow your career with FreelanceHub.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link to="/jobs" className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 py-4 font-bold text-white shadow-xl shadow-emerald-500/20 transition hover:-translate-y-1 hover:bg-emerald-600">
                Explore Projects <ArrowRight size={19} />
              </Link>
              <Link to="/auth" className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-7 py-4 font-bold text-white transition hover:border-emerald-500 hover:bg-slate-900">
                Join FreelanceHub
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-slate-800 pt-8">
              <div>
                <h3 className="text-3xl font-extrabold text-white">500+</h3>
                <p className="mt-1 text-sm text-slate-400">Active Projects</p>
              </div>
              <div>
                <h3 className="text-3xl font-extrabold text-white">1.2K+</h3>
                <p className="mt-1 text-sm text-slate-400">Freelancers</p>
              </div>
              <div>
                <h3 className="text-3xl font-extrabold text-white">300+</h3>
                <p className="mt-1 text-sm text-slate-400">Companies</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:p-8">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Featured Opportunity</p>
                  <h2 className="mt-1 text-xl font-bold text-white">Find your next project</h2>
                </div>
                <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
                  <Briefcase size={25} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-700 bg-slate-800 p-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">Remote</span>
                    <span className="text-sm font-bold text-emerald-400">$500 - $900</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">Full Stack Developer</h3>
                  <p className="mt-2 text-sm text-slate-400">Build modern web applications using React and Node.js.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs text-slate-300">React</span>
                    <span className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs text-slate-300">Node.js</span>
                    <span className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs text-slate-300">MongoDB</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl bg-emerald-500 p-5 text-white">
                  <div className="rounded-xl bg-white/20 p-3">
                    <CheckCircle size={25} />
                  </div>
                  <div>
                    <h3 className="font-bold">Your next opportunity awaits</h3>
                    <p className="mt-1 text-sm text-emerald-50">Start building your future today.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 -z-0 h-24 w-24 rounded-3xl bg-emerald-500/30 blur-xl" />
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="relative z-10 mx-auto -mt-8 max-w-5xl px-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:flex-row">
          <div className="flex flex-1 items-center gap-3 px-4">
            <Search className="text-emerald-500" size={22} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, skills or categories..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>
          <a href="#projects" className="rounded-xl bg-emerald-500 px-8 py-4 text-center text-sm font-bold text-white transition hover:bg-emerald-600">
            Search Projects
          </a>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-12 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">Explore opportunities</p>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-950 md:text-4xl">
            Explore Freelance Jobs by Category
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Explore freelance opportunities in web development, UI/UX design,
            mobile app development, content writing and digital marketing.
            Find projects that match your skills and interests.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <Link
                key={category.name}
                to="/jobs"
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
                  <Icon size={26} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{category.name}</h3>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-sm text-slate-500">{category.jobs}</p>
                  <ArrowUpRight className="text-slate-400 transition group-hover:text-emerald-600" size={19} />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">Latest opportunities</p>
              <h2 className="mt-3 text-3xl font-extrabold text-slate-950 md:text-4xl">
                Latest Freelance Projects
              </h2>
              <p className="mt-3 text-slate-500">
                Discover freelance projects posted by clients and find opportunities
                to showcase your skills, collaborate and grow professionally.
              </p>
            </div>
            <Link to="/jobs" className="inline-flex items-center gap-2 font-bold text-emerald-600 hover:text-emerald-700">
              View All Projects <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.length > 0 ? filteredProjects.map((project) => (
              <div key={project.title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">{project.category}</span>
                  <span className="text-xs font-medium text-slate-400">{project.level}</span>
                </div>
                <h3 className="mt-6 text-xl font-extrabold text-slate-900">{project.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{project.company}</p>
                <p className="mt-5 text-sm text-slate-500">{project.skills}</p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                  <div>
                    <p className="text-xs text-slate-400">Project Budget</p>
                    <p className="mt-1 font-extrabold text-emerald-600">{project.budget}</p>
                  </div>
                  <Link to="/jobs" className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600">
                    Apply Now
                  </Link>
                </div>
              </div>
            )) : (
              <p className="col-span-full rounded-2xl bg-white p-8 text-center text-slate-500">
                No matching projects found. Try another search.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Why FreelanceHub */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-14 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">Why choose us</p>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-950 md:text-4xl">Built for better opportunities</h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Discover Freelance Opportunities',
              desc: 'Explore freelance jobs and connect with clients looking for skilled professionals.'
            },
            {
              icon: Zap,
              title: 'Simple Freelance Experience',
              desc: 'Search projects, submit applications and manage your freelance work in one place.'
            },
            {
              icon: Users,
              title: 'Connect with Freelancers and Clients',
              desc: 'Build professional connections, collaborate on projects and grow your career.'
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="rounded-2xl border border-slate-200 p-8 text-center transition hover:border-emerald-300 hover:shadow-lg">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <Icon size={29} />
                </div>
                <h3 className="mt-6 text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-3 leading-7 text-slate-500">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-7 py-16 text-center md:px-16">
          <h2 className="text-3xl font-extrabold text-white md:text-5xl">Ready to grow your career?</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-400">
            Join FreelanceHub and discover opportunities to turn your skills into meaningful work.
          </p>
          <Link to="/auth" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-8 py-4 font-bold text-white transition hover:bg-emerald-600">
            Get Started Today <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-5 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">
          <div>
            <Link to="/" className="text-2xl font-extrabold">
              Freelance<span className="text-emerald-400">Hub.</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
              Connecting talent with opportunities. Build your career on your terms.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-slate-400">
            <Link to="/jobs" className="hover:text-emerald-400">Find Projects</Link>
            <Link to="/auth" className="hover:text-emerald-400">Join Us</Link>
            <Link to="/dashboard" className="hover:text-emerald-400">Dashboard</Link>
            <a href="#about" className="hover:text-emerald-400">About</a>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © 2026 FreelanceHub. All rights reserved.
        </div>
      </footer>

    </div>
  )
}

export default App
