
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BriefcaseBusiness, Plus, Users, Clock,
  CheckCircle2, Search, Bell, Settings, LogOut, ArrowUpRight,
  X, Menu, Code, Palette, PenTool, Smartphone, CalendarDays,
  Mail, DollarSign, FileText, Eye, MapPin, ExternalLink, User,
  Pencil, Trash2, Power, Filter, ArrowUpDown, AlertTriangle,
  RefreshCw, MessageCircle
} from 'lucide-react'

import {
  getMyProjects,
  createProject,
  updateProject,
  deleteProject as removeProject
} from '../services/projectService'

import {
  getProjectApplications,
  updateApplicationStatus
} from '../services/applicationService'

import { getConversations } from '../services/messageService'

const categories = [
  'Web Development',
  'UI/UX Design',
  'Graphic Design',
  'Mobile Apps',
  'Digital Marketing',
  'Content Writing'
]

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

const dateFormat = value => {
  if (!value) return 'Recently'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Recently'
    : date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
}

const getId = item => String(item?._id || item?.id || '')

export default function ClientDashboard() {
  const navigate = useNavigate()

  const [currentUser, setCurrentUser] = useState(null)
  const [projects, setProjects] = useState([])
  const [applications, setApplications] = useState([])
  const [unreadMessages, setUnreadMessages] = useState(0)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')

  const [editingProject, setEditingProject] = useState(null)
  const [selectedProject, setSelectedProject] = useState(null)
  const [projectToDelete, setProjectToDelete] = useState(null)

  const [proposalFilter, setProposalFilter] = useState('All')
  const [proposalLoading, setProposalLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState('')

  const [form, setForm] = useState({
    title: '',
    category: 'Web Development',
    budget: '',
    description: ''
  })

  const loadProjects = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMyProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your projects. Please login again if your session expired.'
      )
    } finally {
      setLoading(false)
    }
  }

  const loadUnreadMessages = async () => {
    try {
      const conversations = await getConversations()

      const unreadCount = conversations.reduce(
        (total, conversation) =>
          total + Number(conversation.unreadCount || 0),
        0
      )

      setUnreadMessages(unreadCount)
    } catch (err) {
      console.error('Unable to load unread messages:', err)
    }
  }

  const loadApplications = async projectList => {
    try {
      setProposalLoading(true)

      const results = await Promise.all(
        projectList.map(async project => {
          try {
            const data = await getProjectApplications(getId(project))
            return Array.isArray(data) ? data : []
          } catch (err) {
            console.error(
              `Unable to load proposals for ${project.title}:`,
              err
            )
            return []
          }
        })
      )

      setApplications(results.flat())
    } finally {
      setProposalLoading(false)
    }
  }

  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('freelancehub_current_user')
      )

      setCurrentUser(user)

      if (!user) {
        navigate('/auth')
        return
      }

      if (user.role !== 'client') {
        navigate('/dashboard')
        return
      }

      loadProjects()
    } catch {
      navigate('/auth')
    }
  }, [])

  useEffect(() => {
    if (projects.length > 0) {
      loadApplications(projects)
    } else {
      setApplications([])
    }
  }, [projects])

  useEffect(() => {
    loadUnreadMessages()

    const handleFocus = () => {
      loadUnreadMessages()
    }

    window.addEventListener('focus', handleFocus)

    const interval = setInterval(loadUnreadMessages, 10000)

    return () => {
      window.removeEventListener('focus', handleFocus)
      clearInterval(interval)
    }
  }, [])

  const getProposals = projectId =>
    applications.filter(application => {
      const applicationProject =
        application.project?._id ||
        application.project?.id ||
        application.project

      return String(applicationProject) === String(projectId)
    })

  const clientProjects = projects

  const totalProposals = applications.length

  const pendingProposals = applications.filter(
    item => item.status === 'Pending'
  ).length

  const acceptedProposals = applications.filter(
    item => item.status === 'Accepted'
  ).length

  const openProjects = clientProjects.filter(
    item => (item.status || 'Open') === 'Open'
  ).length

  const closedProjects = clientProjects.filter(
    item => item.status === 'Closed'
  ).length

  const recentProposals = [...applications]
    .sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5)

  const filteredProjects = useMemo(() => {
    return clientProjects
      .filter(project => {
        const query = search.toLowerCase()

        const matchesSearch =
          project.title?.toLowerCase().includes(query) ||
          project.category?.toLowerCase().includes(query)

        const matchesStatus =
          statusFilter === 'All' ||
          (project.status || 'Open') === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) -
            new Date(b.createdAt || 0)
        }

        if (sortBy === 'title') {
          return (a.title || '').localeCompare(b.title || '')
        }

        if (sortBy === 'proposals') {
          return getProposals(getId(b)).length -
            getProposals(getId(a)).length
        }

        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      })
  }, [clientProjects, search, statusFilter, sortBy, applications])

  const resetForm = () => {
    setForm({
      title: '',
      category: 'Web Development',
      budget: '',
      description: ''
    })

    setEditingProject(null)
  }

  const editProject = project => {
    setEditingProject(project)

    setForm({
      title: project.title || '',
      category: project.category || 'Web Development',
      budget: project.budget || '',
      description: project.description || ''
    })

    setShowForm(true)
  }

  const handleProjectSubmit = async e => {
    e.preventDefault()

    if (!currentUser || currentUser.role !== 'client') {
      setError('Please login with a client account.')
      return
    }

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.budget ||
      Number(form.budget) <= 0
    ) {
      setError('Please enter valid project details.')
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      const projectData = {
        title: form.title.trim(),
        category: form.category,
        budget: Number(form.budget),
        description: form.description.trim(),
        skills: [],
        experience: 'Beginner'
      }

      if (editingProject) {
        await updateProject(getId(editingProject), projectData)
        setSuccess('Project updated successfully.')
      } else {
        await createProject(projectData)
        setSuccess('Project posted successfully.')
      }

      setShowForm(false)
      resetForm()

      await loadProjects()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save project. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteProject = async () => {
    if (!projectToDelete) return

    try {
      setActionLoading('delete')
      setError('')

      await removeProject(getId(projectToDelete))

      setProjects(prev =>
        prev.filter(project =>
          getId(project) !== getId(projectToDelete)
        )
      )

      setApplications(prev =>
        prev.filter(application => {
          const projectId =
            application.project?._id ||
            application.project?.id ||
            application.project

          return String(projectId) !== getId(projectToDelete)
        })
      )

      setProjectToDelete(null)
      setSelectedProject(null)
      setSuccess('Project deleted successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete project.'
      )
    } finally {
      setActionLoading('')
    }
  }

  const toggleProjectStatus = async project => {
    const newStatus =
      (project.status || 'Open') === 'Closed'
        ? 'Open'
        : 'Closed'

    try {
      setActionLoading(getId(project))
      setError('')

      await updateProject(getId(project), {
        status: newStatus
      })

      setProjects(prev =>
        prev.map(item =>
          getId(item) === getId(project)
            ? { ...item, status: newStatus }
            : item
        )
      )

      if (
        selectedProject &&
        getId(selectedProject) === getId(project)
      ) {
        setSelectedProject({
          ...selectedProject,
          status: newStatus
        })
      }

      setSuccess(`Project ${newStatus.toLowerCase()} successfully.`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update project status.'
      )
    } finally {
      setActionLoading('')
    }
  }

  const handleApplicationStatus = async (application, newStatus) => {
    if (application.status !== 'Pending') {
      setError('This proposal has already been reviewed.')
      return
    }

    const applicationId = getId(application)

    try {
      setActionLoading(applicationId)
      setError('')

      await updateApplicationStatus(applicationId, newStatus)

      setApplications(prev =>
        prev.map(item =>
          getId(item) === applicationId
            ? { ...item, status: newStatus }
            : item
        )
      )

      setSuccess(`Proposal ${newStatus.toLowerCase()} successfully.`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update proposal status.'
      )
    } finally {
      setActionLoading('')
    }
  }

  const openFreelancerProfile = application => {
    const freelancer = application.freelancer

    const freelancerId =
      freelancer?._id ||
      freelancer?.id ||
      application.freelancerId ||
      (typeof freelancer === 'string' ? freelancer : null)

    if (!freelancerId) {
      setError(
        'Freelancer profile ID is unavailable. Please check the application data.'
      )
      return
    }

    navigate(`/freelancer/${freelancerId}`)
  }

  const logout = () => {
    localStorage.removeItem('freelancehub_token')
    localStorage.removeItem('freelancehub_current_user')
    navigate('/auth')
  }

  const statusStyle = status => {
    if (status === 'Accepted') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'Rejected' || status === 'Closed') {
      return 'bg-red-100 text-red-700'
    }

    return 'bg-amber-100 text-amber-700'
  }

  const sidebarLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/client-dashboard' },
    { name: 'Post a Project', icon: Plus, path: 'post' },
    { name: 'Browse Projects', icon: BriefcaseBusiness, path: '/jobs' },
    { name: 'Messages', icon: MessageCircle, path: '/messages' },
    { name: 'Profile Settings', icon: Settings, path: '/profile' }
  ]

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-800">

      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col bg-slate-950 text-white transition-transform duration-300 ${
          mobileMenu ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link to="/" className="text-2xl font-extrabold">
            Freelance<span className="text-indigo-400">Hub.</span>
          </Link>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 hover:bg-white/10 md:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="shrink-0 border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-lg font-bold">
              {currentUser?.name?.charAt(0)?.toUpperCase() || 'C'}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold">
                {currentUser?.name || 'Client Account'}
              </p>
              <p className="text-xs text-slate-400">Client Account</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          {sidebarLinks.map((item, index) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                onClick={() => {
                  setMobileMenu(false)

                  if (item.path === 'post') {
                    resetForm()
                    setShowForm(true)
                  } else if (item.path !== '/client-dashboard') {
                    navigate(item.path)
                  }
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  index === 0
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={19} />

                <span className="flex-1">{item.name}</span>

                {item.name === 'Messages' && unreadMessages > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="m-4 shrink-0 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <BriefcaseBusiness size={20} />
          </div>

          <h3 className="font-semibold">Find great talent</h3>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            Post your next project and connect with skilled freelancers.
          </p>

          <button
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
            className="mt-4 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold hover:bg-indigo-500"
          >
            Post a Project
          </button>
        </div>

        <button
          onClick={logout}
          className="flex shrink-0 items-center gap-3 border-t border-white/10 px-7 py-5 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="min-h-screen min-w-0 overflow-x-hidden md:ml-72">

        {/* NAVBAR */}
        <header className="relative z-30 flex min-h-20 w-full items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold">Client Workspace</p>
              <p className="hidden text-xs text-slate-400 sm:block">
                Manage your projects and proposals
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">

            {/* MESSAGES SHORTCUT */}
            <button
              onClick={() => navigate('/messages')}
              title="Open messages"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
              <MessageCircle size={20} />

              {unreadMessages > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadMessages > 9 ? '9+' : unreadMessages}
                </span>
              )}
            </button>

            <button
              onClick={loadProjects}
              title="Refresh dashboard"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={19} />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Bell size={20} />

                {totalProposals > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {totalProposals > 9 ? '9+' : totalProposals}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-14 z-50 w-[min(90vw,24rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                  <div className="flex items-center justify-between border-b p-4">
                    <div>
                      <h3 className="font-bold">Recent Proposals</h3>
                      <p className="text-xs text-slate-400">
                        {totalProposals} proposals received
                      </p>
                    </div>

                    <button onClick={() => setShowNotifications(false)}>
                      <X size={18} />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {recentProposals.length === 0 ? (
                      <p className="p-8 text-center text-sm text-slate-500">
                        No proposals yet.
                      </p>
                    ) : (
                      recentProposals.map(item => {
                        const freelancer = item.freelancer || {}
                        const projectId =
                          item.project?._id ||
                          item.project?.id ||
                          item.project

                        return (
                          <button
                            key={getId(item)}
                            onClick={() => {
                              const project = clientProjects.find(
                                project => getId(project) === String(projectId)
                              )

                              if (project) {
                                setSelectedProject(project)
                                setProposalFilter('All')
                              }

                              setShowNotifications(false)
                            }}
                            className="flex w-full items-center gap-3 border-b p-4 text-left hover:bg-slate-50"
                          >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <FileText size={18} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">
                                {freelancer.name || 'Freelancer'}
                              </p>

                              <p className="truncate text-xs text-slate-500">
                                {item.project?.title || 'Project proposal'}
                              </p>

                              <p className="text-[11px] text-slate-400">
                                {dateFormat(item.createdAt)}
                              </p>
                            </div>

                            <span className={`rounded-full px-2 py-1 text-[10px] ${statusStyle(item.status)}`}>
                              {item.status}
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'C'}
              </div>

              <div className="max-w-32">
                <p className="truncate text-sm font-semibold">
                  {currentUser?.name || 'Client'}
                </p>
                <p className="text-xs text-slate-400">Client</p>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}
        <div className="mx-auto w-full max-w-[1600px] space-y-8 px-4 pb-10 pt-8 sm:px-8 sm:pt-10 lg:px-10">

          {error && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>
              <button onClick={() => setError('')}>
                <X size={18} />
              </button>
            </div>
          )}

          {success && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <span>{success}</span>
              <button onClick={() => setSuccess('')}>
                <X size={18} />
              </button>
            </div>
          )}

          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-medium text-indigo-600">
                Welcome back!
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Client Dashboard
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your projects, review proposals and find talent.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm()
                setShowForm(true)
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700"
            >
              <Plus size={19} /> Post New Project
            </button>
          </section>

          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Projects',
                value: clientProjects.length,
                icon: BriefcaseBusiness,
                color: 'bg-indigo-50 text-indigo-600'
              },
              {
                label: 'Open Projects',
                value: openProjects,
                icon: Clock,
                color: 'bg-amber-50 text-amber-600'
              },
              {
                label: 'Closed Projects',
                value: closedProjects,
                icon: CheckCircle2,
                color: 'bg-blue-50 text-blue-600'
              },
              {
                label: 'Total Proposals',
                value: totalProposals,
                icon: Users,
                color: 'bg-purple-50 text-purple-600'
              }
            ].map((stat, index) => {
              const Icon = stat.icon

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                        {stat.value}
                      </h2>
                    </div>

                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              )
            })}
          </section>

          {/* HERO */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl sm:p-10">
            <div className="relative z-10 max-w-2xl">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
                YOUR WORKSPACE
              </span>

              <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
                Turn great ideas into successful projects.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">
                Find talented professionals, review proposals and manage your work from one simple dashboard.
              </p>

              <button
                onClick={() => {
                  resetForm()
                  setShowForm(true)
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
              >
                Create a Project <ArrowUpRight size={18} />
              </button>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-36 right-32 h-72 w-72 rounded-full border-[35px] border-white/10" />
          </section>

          {/* CATEGORIES */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900">
                Explore Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Popular services for your next project
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
              {[
                { name: 'Web Development', icon: Code, color: 'bg-blue-50 text-blue-600' },
                { name: 'UI/UX Design', icon: Palette, color: 'bg-purple-50 text-purple-600' },
                { name: 'Graphic Design', icon: PenTool, color: 'bg-pink-50 text-pink-600' },
                { name: 'Mobile Apps', icon: Smartphone, color: 'bg-green-50 text-green-600' },
                { name: 'Digital Marketing', icon: ArrowUpRight, color: 'bg-amber-50 text-amber-600' },
                { name: 'Content Writing', icon: FileText, color: 'bg-indigo-50 text-indigo-600' }
              ].map((item, index) => {
                const Icon = item.icon

                return (
                  <button
                    key={index}
                    onClick={() => {
                      setSearch(item.name)
                      document.getElementById('my-projects')?.scrollIntoView({
                        behavior: 'smooth'
                      })
                    }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={21} />
                    </div>

                    <p className="text-xs font-semibold text-slate-700">
                      {item.name}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* PROJECTS */}
          <section id="my-projects" className="scroll-mt-6">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  My Projects
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your posted projects and proposals
                </p>
              </div>

              <button
                onClick={() => {
                  resetForm()
                  setShowForm(true)
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus size={17} /> Add Project
              </button>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="relative">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Title A-Z</option>
                  <option value="proposals">Most Proposals</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <h3 className="font-bold text-slate-900">
                  Project Overview
                </h3>

                <p className="text-xs text-slate-400">
                  Showing {filteredProjects.length} of {clientProjects.length} projects
                </p>
              </div>

              {loading ? (
                <div className="py-16 text-center">
                  <RefreshCw className="mx-auto mb-3 animate-spin text-indigo-600" size={30} />
                  <p className="text-sm text-slate-500">
                    Loading your projects...
                  </p>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="px-5 py-16 text-center">
                  <BriefcaseBusiness className="mx-auto mb-4 text-slate-300" size={35} />

                  <h3 className="font-bold text-slate-800">
                    No projects found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {clientProjects.length === 0
                      ? 'You have not posted any projects yet.'
                      : 'Try changing your search or filters.'}
                  </p>

                  {clientProjects.length === 0 && (
                    <button
                      onClick={() => setShowForm(true)}
                      className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
                    >
                      Post Your First Project
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Project</th>
                        <th className="px-5 py-4">Budget</th>
                        <th className="px-5 py-4">Proposals</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Posted</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredProjects.map(project => (
                        <tr key={getId(project)} className="transition hover:bg-slate-50">
                          <td className="px-5 py-5">
                            <p className="font-semibold text-slate-800">
                              {project.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {project.category}
                            </p>
                          </td>

                          <td className="px-5 py-5 font-semibold">
                            {money(project.budget)}
                          </td>

                          <td className="px-5 py-5">
                            <button
                              onClick={() => {
                                setSelectedProject(project)
                                setProposalFilter('All')
                              }}
                              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                            >
                              {getProposals(getId(project)).length} Proposals
                            </button>
                          </td>

                          <td className="px-5 py-5">
                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(project.status || 'Open')}`}>
                              {project.status || 'Open'}
                            </span>
                          </td>

                          <td className="px-5 py-5 text-sm text-slate-500">
                            {dateFormat(project.createdAt)}
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                title="View details"
                                onClick={() => {
                                  setSelectedProject(project)
                                  setProposalFilter('All')
                                }}
                                className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                <Eye size={17} />
                              </button>

                              <button
                                title="Edit project"
                                onClick={() => editProject(project)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                title="Close or reopen"
                                disabled={actionLoading === getId(project)}
                                onClick={() => toggleProjectStatus(project)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
                              >
                                <Power size={17} />
                              </button>

                              <button
                                title="Delete project"
                                onClick={() => setProjectToDelete(project)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* PROPOSAL SUMMARY */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Proposal Summary
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Freelancer applications overview
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Users size={21} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-xs text-amber-700">Pending</p>
                  <p className="mt-2 text-2xl font-extrabold text-amber-700">
                    {pendingProposals}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-xs text-green-700">Accepted</p>
                  <p className="mt-2 text-2xl font-extrabold text-green-700">
                    {acceptedProposals}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs text-blue-700">Total</p>
                  <p className="mt-2 text-2xl font-extrabold text-blue-700">
                    {totalProposals}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Project Progress
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Current project status
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <CheckCircle2 size={21} />
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Open Projects', value: openProjects, color: 'bg-amber-500' },
                  { label: 'Closed Projects', value: closedProjects, color: 'bg-blue-500' }
                ].map((item, index) => (
                  <div key={index}>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-600">
                        {item.label}
                      </span>
                      <span className="font-bold text-slate-800">
                        {item.value}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${
                            clientProjects.length
                              ? item.value / clientProjects.length * 100
                              : 0
                          }%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} FreelanceHub. All rights reserved.
          </footer>
        </div>
      </main>

      {/* ADD / EDIT PROJECT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {editingProject ? 'Edit Project' : 'Post a New Project'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Share your requirements with freelancers
                </p>
              </div>

              <button
                onClick={() => {
                  setShowForm(false)
                  resetForm()
                }}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Project Title
                </label>

                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Build a modern ecommerce website"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Category
                  </label>

                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    {categories.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Budget (₹)
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={form.budget}
                    onChange={e => setForm({ ...form, budget: e.target.value })}
                    placeholder="e.g. 15000"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Project Description
                </label>

                <textarea
                  rows="5"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe your project, requirements and expected delivery..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    resetForm()
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? 'Saving...'
                    : editingProject
                      ? 'Save Changes'
                      : 'Publish Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT DETAILS AND PROPOSALS */}
      {selectedProject && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  Project Details
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Project information and freelancer proposals
                </p>
              </div>

              <button
                onClick={() => setSelectedProject(null)}
                className="rounded-xl p-2 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {selectedProject.category}
                  </span>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedProject.status || 'Open')}`}>
                    {selectedProject.status || 'Open'}
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-extrabold">
                  {selectedProject.title}
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {selectedProject.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <DollarSign className="mb-2 text-indigo-600" size={20} />
                    <p className="text-xs text-slate-400">Budget</p>
                    <p className="mt-1 font-bold">
                      {money(selectedProject.budget)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Users className="mb-2 text-indigo-600" size={20} />
                    <p className="text-xs text-slate-400">Proposals</p>
                    <p className="mt-1 font-bold">
                      {getProposals(getId(selectedProject)).length}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl bg-slate-50 p-4 sm:col-span-1">
                    <CalendarDays className="mb-2 text-indigo-600" size={20} />
                    <p className="text-xs text-slate-400">Posted Date</p>
                    <p className="mt-1 font-bold">
                      {dateFormat(selectedProject.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-bold">
                      Freelancer Proposals
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Review applications for this project
                    </p>
                  </div>

                  <select
                    value={proposalFilter}
                    onChange={e => setProposalFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="All">All Proposals</option>
                    <option value="Pending">Pending</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                {proposalLoading ? (
                  <div className="py-10 text-center text-sm text-slate-500">
                    Loading proposals...
                  </div>
                ) : (
                  (() => {
                    const projectProposals = getProposals(getId(selectedProject))
                      .filter(item =>
                        proposalFilter === 'All' ||
                        item.status === proposalFilter
                      )
                      .sort((a, b) =>
                        new Date(b.createdAt || 0) -
                        new Date(a.createdAt || 0)
                      )

                    if (projectProposals.length === 0) {
                      return (
                        <div className="rounded-2xl bg-slate-50 py-12 text-center">
                          <Users className="mx-auto mb-3 text-slate-300" size={30} />
                          <p className="font-semibold">
                            No proposals found
                          </p>
                        </div>
                      )
                    }

                    return (
                      <div className="space-y-4">
                        {projectProposals.map(application => {
                          const freelancer = application.freelancer || {}
                          const applicationId = getId(application)

                          return (
                            <div
                              key={applicationId}
                              className="rounded-2xl border border-slate-200 p-5"
                            >
                              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                                    {freelancer.name?.charAt(0)?.toUpperCase() || 'F'}
                                  </div>

                                  <div className="min-w-0">
                                    <h4 className="font-bold">
                                      {freelancer.name || 'Freelancer'}
                                    </h4>
                                    <p className="truncate text-xs text-slate-400">
                                      {freelancer.email || 'Email unavailable'}
                                    </p>
                                  </div>
                                </div>

                                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(application.status)}`}>
                                  {application.status}
                                </span>
                              </div>

                              <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded-xl bg-slate-50 p-3">
                                  <p className="text-xs text-slate-400">
                                    Proposed Budget
                                  </p>
                                  <p className="mt-1 font-bold">
                                    {money(application.proposedBudget)}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-3">
                                  <p className="text-xs text-slate-400">
                                    Applied Date
                                  </p>
                                  <p className="mt-1 font-bold">
                                    {dateFormat(application.createdAt)}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-4">
                                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                                  Cover Letter
                                </p>

                                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                  {application.coverLetter || 'No cover letter provided.'}
                                </p>
                              </div>

                              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                <button
                                  onClick={() => openFreelancerProfile(application)}
                                  className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                >
                                  <User size={17} />
                                  View Freelancer Profile
                                  <ExternalLink size={15} />
                                </button>

                                {application.status === 'Pending' ? (
                                  <div className="flex gap-2">
                                    <button
                                      disabled={actionLoading === applicationId}
                                      onClick={() =>
                                        handleApplicationStatus(application, 'Rejected')
                                      }
                                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                      Reject
                                    </button>

                                    <button
                                      disabled={actionLoading === applicationId}
                                      onClick={() =>
                                        handleApplicationStatus(application, 'Accepted')
                                      }
                                      className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                    >
                                      {actionLoading === applicationId
                                        ? 'Updating...'
                                        : 'Accept Proposal'}
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs font-semibold text-slate-500">
                                    Proposal reviewed
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })()
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {projectToDelete && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="text-xl font-extrabold">
              Delete this project?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              You are about to delete <strong>{projectToDelete.title}</strong>.
              This action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setProjectToDelete(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                disabled={actionLoading === 'delete'}
                onClick={handleDeleteProject}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading === 'delete' ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
