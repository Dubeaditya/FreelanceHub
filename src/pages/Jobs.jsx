
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, SlidersHorizontal, BriefcaseBusiness, MapPin,
  Clock, CalendarDays, ArrowUpDown, Bookmark, BookmarkCheck,
  ArrowUpRight, Code, Palette, PenTool, Smartphone,
  Megaphone, Video, X, CheckCircle2, Plus, Filter
} from 'lucide-react'
import { getAllProjects } from '../services/projectService'
import { getMyApplications } from '../services/applicationService'
import ApplyModal from '../components/ApplyModal'

const categories = [
  'All Categories',
  'Web Development',
  'UI/UX Design',
  'Graphic Design',
  'Content Writing',
  'Video Editing',
  'Digital Marketing',
  'Mobile App Development'
]

const categoryIcons = {
  'Web Development': Code,
  'UI/UX Design': Palette,
  'Graphic Design': PenTool,
  'Mobile App Development': Smartphone,
  'Digital Marketing': Megaphone,
  'Video Editing': Video,
  'Content Writing': PenTool
}

function readStorage(key, fallback = []) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function money(value) {
  return `₹${(Number(value) || 0).toLocaleString('en-IN')}`
}

function formatDate(value) {
  if (!value) return 'Recently posted'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Recently posted'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function UsersIcon() {
  return (
    <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border border-emerald-400 text-[10px] font-bold text-emerald-400">
      +
    </span>
  )
}

export default function Jobs() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentUser] = useState(() =>
    readStorage('freelancehub_current_user', null)
  )

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [experience, setExperience] = useState('All Levels')
  const [sortBy, setSortBy] = useState('latest')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)

  const [savedJobs, setSavedJobs] = useState(() =>
    readStorage('freelancehub_saved_jobs', [])
  )

  // Applications fetched from MongoDB
  const [applications, setApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(false)

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAllProjects()

      const formattedProjects = data.map(project => ({
        ...project,
        id: project._id,
        clientName: project.client?.name || 'FreelanceHub Client',
        clientEmail: project.client?.email || '',
        date: project.createdAt,
        duration: 'Not specified',
        location: 'Remote',
        proposals: 0,
        skills: Array.isArray(project.skills) ? project.skills : []
      }))

      setProjects(formattedProjects)
    } catch (err) {
      console.error('Projects fetch error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load projects. Please check your backend server.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Fetch applications submitted by the logged-in freelancer
  const fetchMyApplications = async () => {
    if (!currentUser?.email || currentUser.role !== 'freelancer') {
      setApplications([])
      return
    }

    try {
      setApplicationsLoading(true)

      const data = await getMyApplications()
      setApplications(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Applications fetch error:', err)
    } finally {
      setApplicationsLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
    fetchMyApplications()
  }, [])

  const filteredJobs = useMemo(() => {
    let result = [...projects]

    if (search.trim()) {
      const term = search.toLowerCase().trim()

      result = result.filter(job => {
        const searchableText = [
          job.title,
          job.description,
          job.category,
          job.clientName,
          ...(job.skills || [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return searchableText.includes(term)
      })
    }

    if (category !== 'All Categories') {
      result = result.filter(job => job.category === category)
    }

    if (experience !== 'All Levels') {
      result = result.filter(
        job => (job.experience || 'Beginner') === experience
      )
    }

    if (sortBy === 'budget-high') {
      result.sort((a, b) => Number(b.budget || 0) - Number(a.budget || 0))
    } else if (sortBy === 'budget-low') {
      result.sort((a, b) => Number(a.budget || 0) - Number(b.budget || 0))
    } else if (sortBy === 'oldest') {
      result.sort(
        (a, b) => new Date(a.date || 0) - new Date(b.date || 0)
      )
    } else {
      result.sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
      )
    }

    return result
  }, [projects, search, category, experience, sortBy])

  const toggleSaveJob = (jobId) => {
    const updated = savedJobs.includes(jobId)
      ? savedJobs.filter(id => id !== jobId)
      : [...savedJobs, jobId]

    setSavedJobs(updated)
    localStorage.setItem(
      'freelancehub_saved_jobs',
      JSON.stringify(updated)
    )
  }

  // Check application using MongoDB application records
  const hasApplied = (jobId) => {
    if (!currentUser?.email) return false

    return applications.some(application => {
      const projectId =
        typeof application.project === 'object'
          ? application.project?._id
          : application.project

      const appliedProjectId =
        projectId || application.projectId || application.jobId

      return String(appliedProjectId) === String(jobId)
    })
  }

  const handleApplicationSuccess = async () => {
    setSelectedJob(null)
    await fetchMyApplications()
  }

  const clearFilters = () => {
    setSearch('')
    setCategory('All Categories')
    setExperience('All Levels')
    setSortBy('latest')
  }

  const activeFilters =
    category !== 'All Categories' ||
    experience !== 'All Levels' ||
    search.trim() !== ''

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Freelance<span className="text-emerald-600">Hub</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link to="/" className="font-medium text-slate-600 hover:text-emerald-600">
              Home
            </Link>
            <Link to="/jobs" className="font-semibold text-emerald-600">
              Find Projects
            </Link>
            <Link to="/dashboard" className="font-medium text-slate-600 hover:text-emerald-600">
              Dashboard
            </Link>
            <Link to="/profile" className="font-medium text-slate-600 hover:text-emerald-600">
              My Profile
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <Link
                to={currentUser.role === 'client' ? '/client-dashboard' : '/dashboard'}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Dashboard <ArrowUpRight size={16} />
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Login / Signup
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#071b2e]">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
              <CheckCircle2 size={15} />
              Opportunities for every skill
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Find projects.
              <br />
              <span className="text-emerald-400">Build your future.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover exciting freelance opportunities, connect with clients
              and turn your skills into meaningful work.
            </p>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness size={18} className="text-emerald-400" />
                {projects.length} Projects
              </div>
              <div className="flex items-center gap-2">
                <UsersIcon />
                Multiple Clients
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" />
                Remote Opportunities
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Search and sorting */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search projects, skills or clients..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 md:hidden"
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>

            <div className="relative min-w-52">
              <ArrowUpDown
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 font-medium outline-none focus:border-emerald-500"
              >
                <option value="latest">Latest Projects</option>
                <option value="oldest">Oldest Projects</option>
                <option value="budget-high">Budget: High to Low</option>
                <option value="budget-low">Budget: Low to High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-4">

          {/* Filters */}
          <aside className={`${showFilters ? 'block' : 'hidden'} h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:block`}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Filter size={19} />
                Filters
              </h2>
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Clear all
              </button>
            </div>

            <div className="mt-6">
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Project Category
              </label>
              <div className="space-y-2">
                {categories.map(item => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      category === item
                        ? 'bg-emerald-50 font-semibold text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item}
                    {category === item && <CheckCircle2 size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-6 border-t border-slate-100" />

            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Experience Level
              </label>
              <select
                value={experience}
                onChange={e => setExperience(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
              >
                <option>All Levels</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Expert</option>
              </select>
            </div>

            <div className="my-6 border-t border-slate-100" />

            <div className="rounded-xl bg-emerald-50 p-4">
              <h3 className="font-bold text-emerald-900">Are you a client?</h3>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                Post your project and connect with talented freelancers.
              </p>
              <Link
                to="/client-dashboard"
                className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus size={17} /> Post a Project
              </Link>
            </div>
          </aside>

          {/* Project listings */}
          <section className="min-w-0 lg:col-span-3">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Available Projects
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Showing {filteredJobs.length} of {projects.length} projects
                </p>
              </div>

              {activeFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  <X size={16} /> Clear filters
                </button>
              )}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
                <p className="mt-4 font-semibold text-slate-600">
                  Loading projects from FreelanceHub...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-white px-6 py-16 text-center">
                <h3 className="text-xl font-bold text-red-600">
                  Unable to load projects
                </h3>
                <p className="mt-3 text-sm text-slate-500">{error}</p>
                <button
                  onClick={fetchProjects}
                  className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
                >
                  Try Again
                </button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search size={28} />
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  No projects found
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  No projects are currently available. Try changing your filters
                  or check again after a client posts a project.
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filteredJobs.map(job => {
                  const Icon = categoryIcons[job.category] || BriefcaseBusiness
                  const saved = savedJobs.includes(job.id)
                  const applied = hasApplied(job.id)

                  return (
                    <article
                      key={job.id}
                      className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <Icon size={23} />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                              {job.category || 'General'}
                            </span>
                            <p className="mt-1 truncate text-sm font-medium text-slate-500">
                              {job.clientName}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => toggleSaveJob(job.id)}
                          title={saved ? 'Remove saved project' : 'Save project'}
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                            saved
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-50 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          {saved
                            ? <BookmarkCheck size={20} />
                            : <Bookmark size={20} />}
                        </button>
                      </div>

                      <h3 className="mt-5 text-xl font-bold leading-snug text-slate-900 transition group-hover:text-emerald-700">
                        {job.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-slate-500">
                        {job.description || 'No description provided.'}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {(job.skills || []).slice(0, 4).map((skill, index) => (
                          <span
                            key={`${skill}-${index}`}
                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                        {(job.skills || []).length > 4 && (
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500">
                            +{job.skills.length - 4} more
                          </span>
                        )}
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
                        <div>
                          <p className="text-xs text-slate-500">Project Budget</p>
                          <p className="mt-1 text-lg font-extrabold text-slate-900">
                            {money(job.budget)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Experience</p>
                          <p className="mt-1 text-sm font-bold text-slate-800">
                            {job.experience || 'Not specified'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {job.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(job.date)}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-xs font-medium text-slate-500">
                          {job.proposals} proposals
                        </span>

                        {applied ? (
                          <span className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700">
                            <CheckCircle2 size={17} />
                            Applied
                          </span>
                        ) : (
                          <button
                            onClick={() => setSelectedJob(job)}
                            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                          >
                            Apply Now
                            <ArrowUpRight size={17} />
                          </button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-[#061525] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-xl font-extrabold">
              Freelance<span className="text-emerald-400">Hub</span>
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Connecting talent with opportunity.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-5 text-sm text-slate-400">
            <Link to="/" className="hover:text-emerald-400">Home</Link>
            <Link to="/jobs" className="hover:text-emerald-400">Projects</Link>
            <Link to="/profile" className="hover:text-emerald-400">Profile</Link>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} FreelanceHub. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Apply Modal */}
      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  )
}
