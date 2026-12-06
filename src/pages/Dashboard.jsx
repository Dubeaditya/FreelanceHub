
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Briefcase, Wallet, User, Settings,
  Bell, Search, CheckCircle, Clock, TrendingUp,
  ArrowUpRight, Menu, X, FileText, LogOut,
  Plus, CalendarDays, CheckCheck, Inbox, RefreshCw,
  AlertCircle, MessageCircle
} from 'lucide-react'

import { getMyApplications } from '../services/applicationService'
import { getConversations } from '../services/messageService'

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('freelancehub_current_user') || 'null')
  } catch {
    return null
  }
}

const getStoredNotifications = email => {
  try {
    const all = JSON.parse(
      localStorage.getItem('freelancehub_notifications') || '[]'
    )

    return all.filter(
      item =>
        item.recipientEmail?.toLowerCase() === email?.toLowerCase()
    )
  } catch {
    return []
  }
}

const formatDate = value => {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const getApplicationStatus = status => {
  const normalized = String(status || 'Pending').toLowerCase()

  if (normalized === 'accepted') return 'Accepted'
  if (normalized === 'rejected') return 'Rejected'

  return 'Pending'
}

const getStatusStyle = status => {
  if (status === 'Accepted') {
    return 'bg-green-100 text-green-700'
  }

  if (status === 'Rejected') {
    return 'bg-red-100 text-red-700'
  }

  return 'bg-amber-100 text-amber-700'
}

const formatApplication = application => {
  const project =
    typeof application.project === 'object'
      ? application.project
      : typeof application.job === 'object'
        ? application.job
        : {}

  return {
    ...application,
    id: application._id || application.id,
    jobTitle:
      project.title ||
      application.projectTitle ||
      application.jobTitle ||
      'Job Application',
    appliedAt:
      application.createdAt ||
      application.appliedAt ||
      application.updatedAt,
    expectedBudget:
      application.proposedBudget ??
      application.expectedBudget ??
      application.budget,
    coverLetter: application.coverLetter || '',
    status: getApplicationStatus(application.status)
  }
}

export default function Dashboard() {
  const navigate = useNavigate()

  const currentUser = getStoredUser()
  const userName = currentUser?.name || 'Freelancer'
  const userEmail = currentUser?.email || ''

  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('Overview')
  const [applications, setApplications] = useState([])
  const [notifications, setNotifications] = useState([])
  const [notificationOpen, setNotificationOpen] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)

  // Fetch applications from MongoDB
  const loadApplications = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)

      setError('')

      const response = await getMyApplications()

      const formattedApplications = (response || [])
        .map(formatApplication)
        .sort(
          (a, b) =>
            new Date(b.appliedAt || 0) -
            new Date(a.appliedAt || 0)
        )

      setApplications(formattedApplications)
    } catch (err) {
      console.error('Applications loading error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load applications. Please check your login and backend.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Load notifications from localStorage
  const loadNotifications = () => {
    setNotifications(getStoredNotifications(userEmail))
  }

  // Load unread messages from backend
  const loadUnreadMessages = async () => {
    try {
      const conversations = await getConversations()

      const totalUnread = (conversations || []).reduce(
        (total, conversation) =>
          total + Number(conversation.unreadCount || 0),
        0
      )

      setUnreadMessages(totalUnread)
    } catch (err) {
      console.error('Unread messages loading error:', err)
    }
  }

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'freelancer') {
      navigate('/auth')
      return
    }

    loadApplications()
    loadNotifications()
    loadUnreadMessages()

    const handleFocus = () => {
      loadApplications(false)
      loadNotifications()
      loadUnreadMessages()
    }

    const handleStorageChange = event => {
      if (event.key === 'freelancehub_notifications') {
        loadNotifications()
      }
    }

    window.addEventListener('focus', handleFocus)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const refreshDashboard = () => {
    setRefreshing(true)
    loadApplications(false)
    loadNotifications()
    loadUnreadMessages()
  }

  const handleLogout = () => {
    localStorage.removeItem('freelancehub_current_user')
    localStorage.removeItem('freelancehub_token')
    navigate('/auth')
  }

  const unreadCount = notifications.filter(
    notification => !notification.read
  ).length

  // Mark one notification as read
  const markAsRead = notificationId => {
    try {
      const allNotifications = JSON.parse(
        localStorage.getItem('freelancehub_notifications') || '[]'
      )

      const updatedNotifications = allNotifications.map(notification => {
        const id = notification.id || notification._id

        return String(id) === String(notificationId)
          ? { ...notification, read: true }
          : notification
      })

      localStorage.setItem(
        'freelancehub_notifications',
        JSON.stringify(updatedNotifications)
      )

      loadNotifications()
    } catch (err) {
      console.error('Notification update error:', err)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = () => {
    try {
      const allNotifications = JSON.parse(
        localStorage.getItem('freelancehub_notifications') || '[]'
      )

      const updatedNotifications = allNotifications.map(notification =>
        notification.recipientEmail?.toLowerCase() ===
        userEmail?.toLowerCase()
          ? { ...notification, read: true }
          : notification
      )

      localStorage.setItem(
        'freelancehub_notifications',
        JSON.stringify(updatedNotifications)
      )

      loadNotifications()
    } catch (err) {
      console.error('Notification update error:', err)
    }
  }

  const handleNotificationClick = notification => {
    if (!notification.read) {
      markAsRead(notification.id || notification._id)
    }

    setNotificationOpen(false)
    setActiveTab('Applied Jobs')
  }

  const navItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Applied Jobs', icon: Briefcase },
    { name: 'Messages', icon: MessageCircle },
    { name: 'My Profile', icon: User },
    { name: 'Earnings', icon: Wallet },
    { name: 'Settings', icon: Settings }
  ]

  const stats = [
    {
      title: 'Applied Jobs',
      value: applications.length,
      detail: 'Total applications',
      icon: Briefcase,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      title: 'Pending',
      value: applications.filter(app => app.status === 'Pending').length,
      detail: 'Awaiting response',
      icon: Clock,
      color: 'bg-amber-100 text-amber-600'
    },
    {
      title: 'Accepted',
      value: applications.filter(app => app.status === 'Accepted').length,
      detail: 'Successful applications',
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600'
    },
    {
      title: 'Rejected',
      value: applications.filter(app => app.status === 'Rejected').length,
      detail: 'Applications not selected',
      icon: TrendingUp,
      color: 'bg-red-100 text-red-600'
    }
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile Header */}
      <div className="flex items-center justify-between bg-white px-5 py-4 shadow-sm lg:hidden">
        <Link to="/" className="text-2xl font-extrabold text-blue-600">
          FreelanceHub
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`${
            menuOpen ? 'block' : 'hidden'
          } absolute z-30 min-h-screen w-72 bg-white p-6 shadow-lg lg:relative lg:block lg:shadow-none`}
        >
          <Link
            to="/"
            className="mb-12 hidden text-2xl font-extrabold text-blue-600 lg:block"
          >
            FreelanceHub
          </Link>

          <div className="mb-8 flex items-center gap-3 rounded-2xl bg-blue-50 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-bold">{userName}</h3>
              <p className="truncate text-xs text-slate-500">
                Freelancer Account
              </p>
            </div>
          </div>

          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setMenuOpen(false)

                    if (item.name === 'My Profile') {
                      navigate('/profile')
                      return
                    }

                    if (item.name === 'Messages') {
                      navigate('/messages')
                      return
                    }

                    setActiveTab(item.name)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${
                    activeTab === item.name
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={19} />
                  {item.name}

                  {item.name === 'Applied Jobs' &&
                    applications.length > 0 && (
                      <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-xs">
                        {applications.length}
                      </span>
                    )}

                  {item.name === 'Messages' && unreadMessages > 0 && (
                    <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
                      {unreadMessages > 99 ? '99+' : unreadMessages}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="mt-12 rounded-2xl bg-slate-900 p-5 text-white">
            <h3 className="mb-2 font-bold">Ready for more work?</h3>

            <p className="mb-4 text-sm text-slate-300">
              Explore new opportunities and grow your career.
            </p>

            <Link
              to="/jobs"
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold hover:bg-blue-700"
            >
              Find Jobs <ArrowUpRight size={16} />
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="mt-8 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-red-500 hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Top Navbar */}
          <header className="hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-5 lg:flex">
            <div>
              <h2 className="text-xl font-bold">Freelancer Dashboard</h2>
              <p className="text-sm text-slate-500">
                Manage your freelance career
              </p>
            </div>

            <div className="flex items-center gap-5">

              {/* Messages Shortcut */}
              <Link
                to="/messages"
                className="relative flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold transition hover:bg-blue-50"
              >
                <MessageCircle size={17} />
                Messages

                {unreadMessages > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                    {unreadMessages > 99 ? '99+' : unreadMessages}
                  </span>
                )}
              </Link>

              <Link
                to="/jobs"
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
              >
                <Search size={17} /> Explore Jobs
              </Link>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setNotificationOpen(!notificationOpen)}
                  className="relative rounded-full bg-slate-100 p-3 transition hover:bg-blue-50"
                  aria-label="Notifications"
                >
                  <Bell size={19} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96">

                    <div className="flex items-center justify-between border-b border-slate-100 p-4">
                      <div>
                        <h3 className="font-extrabold">Notifications</h3>
                        <p className="text-xs text-slate-500">
                          {unreadCount} unread notification
                          {unreadCount !== 1 ? 's' : ''}
                        </p>
                      </div>

                      <button
                        onClick={() => setNotificationOpen(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {unreadCount > 0 && (
                      <div className="border-b border-slate-100 px-4 py-2 text-right">
                        <button
                          onClick={markAllAsRead}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                        >
                          <CheckCheck size={15} />
                          Mark all as read
                        </button>
                      </div>
                    )}

                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                          <Inbox
                            className="mx-auto mb-3 text-slate-300"
                            size={38}
                          />
                          <h4 className="font-bold">No notifications yet</h4>
                          <p className="mt-1 text-sm text-slate-500">
                            You'll see proposal updates here.
                          </p>
                        </div>
                      ) : (
                        notifications.map(notification => {
                          const notificationId =
                            notification.id || notification._id

                          return (
                            <button
                              key={notificationId}
                              onClick={() =>
                                handleNotificationClick(notification)
                              }
                              className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                                !notification.read
                                  ? 'bg-blue-50/60'
                                  : 'bg-white'
                              }`}
                            >
                              <div
                                className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                  notification.type === 'accepted'
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-red-100 text-red-600'
                                }`}
                              >
                                {notification.type === 'accepted'
                                  ? <CheckCircle size={19} />
                                  : <X size={19} />}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="text-sm font-bold text-slate-800">
                                    {notification.title}
                                  </h4>

                                  {!notification.read && (
                                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                                  )}
                                </div>

                                <p className="mt-1 text-xs leading-5 text-slate-600">
                                  {notification.message}
                                </p>

                                <p className="mt-2 text-xs text-slate-400">
                                  {notification.createdAt
                                    ? new Date(
                                        notification.createdAt
                                      ).toLocaleString()
                                    : 'Recently'}
                                </p>
                              </div>
                            </button>
                          )
                        })
                      )}
                    </div>

                    <div className="border-t border-slate-100 p-3">
                      <button
                        onClick={() => {
                          setNotificationOpen(false)
                          setActiveTab('Applied Jobs')
                        }}
                        className="w-full rounded-xl py-2 text-sm font-bold text-blue-600 hover:bg-blue-50"
                      >
                        View My Applications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                  {userName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-bold">{userName}</p>
                  <p className="text-xs text-slate-500">{userEmail}</p>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">

            {/* Welcome Section */}
            <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <p className="mb-2 font-medium text-blue-600">
                  Your Workspace
                </p>

                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                  Welcome back, {userName.split(' ')[0]}!
                </h1>

                <p className="mt-2 text-slate-500">
                  Here's what's happening with your freelance journey.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={refreshDashboard}
                  disabled={refreshing}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  <RefreshCw
                    size={17}
                    className={refreshing ? 'animate-spin' : ''}
                  />
                  Refresh
                </button>

                <Link
                  to="/jobs"
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
                >
                  <Plus size={19} /> Find New Jobs
                </Link>
              </div>
            </div>

            {/* Loading */}
            {loading && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-700">
                <RefreshCw size={18} className="animate-spin" />
                Loading your applications from the server...
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 shrink-0 text-red-600" />

                  <div className="flex-1">
                    <p className="font-bold text-red-700">
                      Unable to load dashboard
                    </p>

                    <p className="mt-1 text-sm text-red-600">{error}</p>

                    <button
                      onClick={() => loadApplications()}
                      className="mt-3 text-sm font-bold text-red-700 underline"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon

                return (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={23} />
                      </div>

                      <ArrowUpRight className="text-slate-300" size={20} />
                    </div>

                    <h3 className="text-3xl font-extrabold">
                      {stat.value}
                    </h3>

                    <p className="mt-1 font-semibold text-slate-700">
                      {stat.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      {stat.detail}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Overview */}
            {activeTab === 'Overview' && (
              <>
                <div className="mb-8 grid gap-6 lg:grid-cols-3">

                  {/* Profile Card */}
                  <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-7 text-white shadow-lg lg:col-span-2">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                      <div>
                        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                          Freelancer Account
                        </span>

                        <h2 className="mt-5 text-2xl font-extrabold">
                          Build your next big opportunity.
                        </h2>

                        <p className="mt-2 max-w-md text-sm leading-6 text-blue-100">
                          Apply to projects, connect with clients and take
                          the next step in your career.
                        </p>

                        <Link
                          to="/jobs"
                          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-blue-700 hover:bg-blue-50"
                        >
                          Browse Jobs <ArrowUpRight size={17} />
                        </Link>
                      </div>

                      <div className="hidden h-32 w-32 items-center justify-center rounded-full border border-white/30 bg-white/10 sm:flex">
                        <Briefcase size={55} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Profile */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <h3 className="font-bold">My Profile</h3>
                      <User className="text-blue-600" />
                    </div>

                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-extrabold text-blue-600">
                      {userName.charAt(0).toUpperCase()}
                    </div>

                    <h3 className="text-lg font-bold">{userName}</h3>

                    <p className="mb-5 break-all text-sm text-slate-500">
                      {userEmail}
                    </p>

                    <button
                      onClick={() => navigate('/profile')}
                      className="w-full rounded-xl border border-blue-200 py-3 font-bold text-blue-600 hover:bg-blue-50"
                    >
                      View Profile
                    </button>
                  </div>
                </div>

                {/* Messages Quick Card */}
                <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
                      <MessageCircle size={27} />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold">
                        Your Messages
                      </h2>

                      <p className="mt-1 text-sm text-slate-600">
                        Connect with clients and manage your conversations.
                        {unreadMessages > 0 &&
                          ` You have ${unreadMessages} unread message${unreadMessages !== 1 ? 's' : ''}.`}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/messages"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
                  >
                    Open Messages <ArrowUpRight size={17} />
                  </Link>
                </div>

                {/* Recent Applications */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-xl font-extrabold">
                        Recent Applications
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Track your latest job applications.
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab('Applied Jobs')}
                      className="flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-800"
                    >
                      View All <ArrowUpRight size={17} />
                    </button>
                  </div>

                  {loading ? (
                    <p className="py-8 text-center text-sm text-slate-400">
                      Loading applications...
                    </p>
                  ) : applications.length === 0 ? (
                    <div className="py-12 text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                        <FileText size={30} />
                      </div>

                      <h3 className="font-bold">No applications yet</h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Start applying to jobs to see your applications here.
                      </p>

                      <Link
                        to="/jobs"
                        className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
                      >
                        Explore Jobs
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {applications.slice(0, 4).map(app => (
                        <div
                          key={app.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <h3 className="font-bold">{app.jobTitle}</h3>

                            <p className="mt-1 text-sm text-slate-500">
                              Applied on {formatDate(app.appliedAt)}
                            </p>
                          </div>

                          <span
                            className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(app.status)}`}
                          >
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Applied Jobs */}
            {activeTab === 'Applied Jobs' && (
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold">
                    My Applied Jobs
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    All jobs you have applied for.
                  </p>
                </div>

                {loading ? (
                  <div className="py-16 text-center text-slate-500">
                    <RefreshCw className="mx-auto mb-3 animate-spin" />
                    Loading your applications...
                  </div>
                ) : applications.length === 0 ? (
                  <div className="py-16 text-center">
                    <Briefcase
                      className="mx-auto mb-4 text-slate-300"
                      size={45}
                    />

                    <h3 className="text-lg font-bold">
                      No applications found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Explore jobs and submit your first application.
                    </p>

                    <Link
                      to="/jobs"
                      className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white"
                    >
                      Browse Jobs
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map(app => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div>
                            <h3 className="text-lg font-bold">
                              {app.jobTitle}
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                              <CalendarDays
                                className="mr-1 inline"
                                size={15}
                              />
                              Applied: {formatDate(app.appliedAt)}
                            </p>

                            {app.expectedBudget != null && (
                              <p className="mt-2 text-sm font-semibold text-slate-700">
                                Proposed Budget: ₹
                                {Number(app.expectedBudget).toLocaleString('en-IN')}
                              </p>
                            )}
                          </div>

                          <span
                            className={`w-fit rounded-full px-4 py-2 text-sm font-bold ${getStatusStyle(app.status)}`}
                          >
                            {app.status}
                          </span>
                        </div>

                        {app.coverLetter && (
                          <div className="mt-4 rounded-xl bg-slate-50 p-4">
                            <p className="mb-1 text-xs font-bold uppercase text-slate-400">
                              Your Cover Letter
                            </p>

                            <p className="text-sm leading-6 text-slate-600">
                              {app.coverLetter}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* My Profile */}
            {activeTab === 'My Profile' && (
              <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-extrabold text-blue-600">
                  {userName.charAt(0).toUpperCase()}
                </div>

                <h2 className="text-2xl font-extrabold">My Profile</h2>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-400">Full Name</p>
                    <p className="mt-2 font-bold">{userName}</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-400">Email Address</p>
                    <p className="mt-2 break-all font-bold">{userEmail}</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-400">Account Type</p>
                    <p className="mt-2 font-bold">Freelancer</p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-400">
                      Applications Submitted
                    </p>
                    <p className="mt-2 font-bold">{applications.length}</p>
                  </div>
                </div>

                <Link
                  to="/profile"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
                >
                  <User size={17} /> Edit Full Profile
                </Link>
              </div>
            )}

            {/* Earnings */}
            {activeTab === 'Earnings' && (
              <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
                <Wallet
                  className="mx-auto mb-4 text-blue-600"
                  size={45}
                />

                <h2 className="text-2xl font-extrabold">
                  Earnings Dashboard
                </h2>

                <p className="mt-2 text-slate-500">
                  Your earnings and payment tracking feature will be
                  available in a future update.
                </p>
              </div>
            )}

            {/* Settings */}
            {activeTab === 'Settings' && (
              <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
                <Settings className="mb-4 text-blue-600" size={35} />

                <h2 className="text-2xl font-extrabold">
                  Account Settings
                </h2>

                <p className="mt-2 text-slate-500">
                  Manage your FreelanceHub account.
                </p>

                <button
                  onClick={handleLogout}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-bold text-red-600 hover:bg-red-100"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            )}

            <footer className="mt-10 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
              © {new Date().getFullYear()} FreelanceHub. All rights reserved.
            </footer>

          </div>
        </main>
      </div>
    </div>
  )
}
