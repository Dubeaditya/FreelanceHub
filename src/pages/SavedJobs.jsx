import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness, BookmarkCheck, Trash2, Search,
  ArrowUpRight, MapPin, CalendarDays, Clock,
  Code, Palette, PenTool, Smartphone, Megaphone,
  Video, CheckCircle2
} from 'lucide-react'
import ApplyModal from '../components/ApplyModal'

const demoJobs = [
  {
    id: 101,
    title: 'Frontend Developer Needed',
    category: 'Web Development',
    client: 'Tech Solutions',
    budget: 15000,
    description: 'Build a modern responsive website using React, JavaScript and Tailwind CSS.',
    skills: ['React', 'JavaScript', 'Tailwind CSS'],
    duration: '1-2 Months',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  },
  {
    id: 102,
    title: 'UI/UX Designer for Mobile App',
    category: 'UI/UX Design',
    client: 'Creative Studio',
    budget: 12000,
    description: 'Design clean and user-friendly mobile app screens and prototypes.',
    skills: ['Figma', 'UI Design', 'UX Research'],
    duration: '2-3 Weeks',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  },
  {
    id: 103,
    title: 'Backend API Developer',
    category: 'Web Development',
    client: 'Digital Works',
    budget: 20000,
    description: 'Develop REST APIs and database integrations for a web application.',
    skills: ['Node.js', 'Express.js', 'MongoDB'],
    duration: '1 Month',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  },
  {
    id: 104,
    title: 'Social Media Graphics Designer',
    category: 'Graphic Design',
    client: 'Brand Makers',
    budget: 8000,
    description: 'Create attractive social media posts, banners and promotional graphics.',
    skills: ['Photoshop', 'Canva', 'Illustrator'],
    duration: '2 Weeks',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  },
  {
    id: 105,
    title: 'Content Writer for Technology Blog',
    category: 'Content Writing',
    client: 'Media House',
    budget: 6000,
    description: 'Write engaging and SEO-friendly articles about technology.',
    skills: ['Content Writing', 'SEO', 'Research'],
    duration: '1 Month',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  },
  {
    id: 106,
    title: 'Video Editor for YouTube',
    category: 'Video Editing',
    client: 'Creator Hub',
    budget: 10000,
    description: 'Edit engaging YouTube videos with transitions and professional effects.',
    skills: ['Premiere Pro', 'After Effects'],
    duration: 'Ongoing',
    location: 'Remote',
    date: new Date().toISOString(),
    status: 'Open'
  }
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

function readStorage(key, fallback) {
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

export default function SavedJobs() {
  const [savedIds, setSavedIds] = useState(() =>
    readStorage('freelancehub_saved_jobs', [])
  )
  const [clientProjects, setClientProjects] = useState(() =>
    readStorage('freelancehub_projects', [])
  )
  const [applications, setApplications] = useState(() =>
    readStorage('freelancehub_applications', [])
  )
  const [currentUser] = useState(() =>
    readStorage('freelancehub_current_user', null)
  )
  const [search, setSearch] = useState('')
  const [selectedJob, setSelectedJob] = useState(null)

  useEffect(() => {
    const refresh = () => {
      setSavedIds(readStorage('freelancehub_saved_jobs', []))
      setClientProjects(readStorage('freelancehub_projects', []))
      setApplications(readStorage('freelancehub_applications', []))
    }

    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)

    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  const allJobs = [
    ...demoJobs,
    ...(Array.isArray(clientProjects) ? clientProjects : [])
  ]

  const savedJobs = savedIds
    .map(id => allJobs.find(job => String(job.id) === String(id)))
    .filter(job => job && job.status !== 'Closed')
    .filter((job, index, array) =>
      array.findIndex(item => String(item.id) === String(job.id)) === index
    )
    .filter(job => {
      const term = search.toLowerCase().trim()

      if (!term) return true

      return [
        job.title,
        job.category,
        job.client,
        job.clientName,
        job.description,
        ...(job.skills || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)
    })

  const removeSavedJob = (jobId) => {
    const updated = savedIds.filter(
      id => String(id) !== String(jobId)
    )

    setSavedIds(updated)
    localStorage.setItem(
      'freelancehub_saved_jobs',
      JSON.stringify(updated)
    )
  }

  const hasApplied = (jobId) => {
    return applications.some(application =>
      String(application.jobId) === String(jobId) &&
      application.freelancerEmail?.toLowerCase() ===
        currentUser?.email?.toLowerCase()
    )
  }

  const applicationSuccess = () => {
    setApplications(readStorage('freelancehub_applications', []))
    setSelectedJob(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>
            <span className="text-xl font-extrabold text-slate-900">
              Freelance<span className="text-emerald-600">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/jobs"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Find Projects
            </Link>
            <Link
              to="/dashboard"
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        <div className="rounded-3xl bg-[#071b2e] p-7 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-2 text-sm font-medium text-emerald-300">
                <BookmarkCheck size={16} />
                Your personal collection
              </span>
              <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
                Saved Projects
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Keep track of interesting opportunities and apply whenever
                you are ready.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/10">
              <span className="text-3xl font-extrabold text-emerald-400">
                {savedJobs.length}
              </span>
              <span className="text-xs text-slate-300">Saved</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search your saved projects..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <Link
            to="/jobs"
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Explore Projects <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Your Bookmarks
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {savedJobs.length} available saved projects
            </p>
          </div>

          {savedJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <BookmarkCheck size={30} />
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                No saved projects yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Browse available projects and click the bookmark icon to
                save opportunities you like.
              </p>
              <Link
                to="/jobs"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Browse Projects <ArrowUpRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {savedJobs.map(job => {
                const Icon = categoryIcons[job.category] || BriefcaseBusiness
                const applied = hasApplied(job.id)

                return (
                  <article
                    key={job.id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Icon size={23} />
                      </div>

                      <button
                        onClick={() => removeSavedJob(job.id)}
                        title="Remove saved project"
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <span className="mt-4 text-xs font-bold uppercase tracking-wide text-emerald-600">
                      {job.category || 'General'}
                    </span>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {job.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {job.clientName || job.client || 'Client'}
                    </p>

                    <p className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
                      {job.description || 'No description provided.'}
                    </p>

                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">Project Budget</p>
                      <p className="mt-1 text-xl font-extrabold text-slate-900">
                        {money(job.budget)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(job.skills || []).slice(0, 3).map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {job.duration || 'Flexible'}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {job.location || 'Remote'}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-5">
                      {applied ? (
                        <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                          <CheckCircle2 size={17} /> Applied
                        </span>
                      ) : (
                        <button
                          onClick={() => setSelectedJob(job)}
                          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                        >
                          Apply Now <ArrowUpRight size={16} />
                        </button>
                      )}

                      <button
                        onClick={() => removeSavedJob(job.id)}
                        className="text-xs font-semibold text-slate-400 hover:text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="mt-16 bg-[#061525] px-4 py-8 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} FreelanceHub. All rights reserved.
      </footer>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSuccess={applicationSuccess}
        />
      )}
    </div>
  )
}
