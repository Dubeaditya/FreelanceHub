
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  DollarSign,
  Globe,
  Mail,
  User,
  Star,
  LoaderCircle,
  AlertCircle,
  MessageCircle
} from 'lucide-react'
import API from '../services/api'

export default function FreelancerProfile() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [freelancer, setFreelancer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('freelancehub_current_user')
      )
      setCurrentUser(user)
    } catch {
      setCurrentUser(null)
    }
  }, [])

  useEffect(() => {
    const fetchFreelancer = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await API.get(`/users/${id}`)

        setFreelancer(
          response.data.user ||
          response.data.freelancer ||
          response.data
        )
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load freelancer profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchFreelancer()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">
            Loading freelancer profile...
          </p>
        </div>
      </div>
    )
  }

  if (error || !freelancer) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Profile Not Found
          </h2>

          <p className="text-slate-500 mb-6">
            {error || 'This freelancer profile is not available.'}
          </p>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-indigo-700"
          >
            <ArrowLeft size={18} />
            Back to Jobs
          </Link>
        </div>
      </div>
    )
  }

  const skills = Array.isArray(freelancer.skills)
    ? freelancer.skills
    : []

  const initials = freelancer.name
    ? freelancer.name.charAt(0).toUpperCase()
    : 'F'

  const freelancerId = String(freelancer._id || freelancer.id || id)

  const currentUserId = String(
    currentUser?._id || currentUser?.id || ''
  )

  const isOwnProfile = currentUserId === freelancerId

  const handleMessage = () => {
    if (!localStorage.getItem('freelancehub_token')) {
      navigate('/auth')
      return
    }

    navigate(`/messages?user=${freelancerId}`)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-extrabold text-indigo-600">
            FreelanceHub
          </Link>

          <Link
            to="/jobs"
            className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-medium"
          >
            <ArrowLeft size={18} />
            Back to Jobs
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-5 py-10">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-44 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600" />

          <div className="px-6 md:px-10 pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 -mt-16">
              <div className="flex flex-col sm:flex-row sm:items-end gap-5">
                {freelancer.profileImage ? (
                  <img
                    src={freelancer.profileImage}
                    alt={freelancer.name}
                    className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-md bg-indigo-100 flex items-center justify-center text-indigo-700 text-5xl font-bold">
                    {initials}
                  </div>
                )}

                <div className="sm:pb-2">
                  <h1 className="text-3xl font-bold text-slate-900">
                    {freelancer.name}
                  </h1>

                  <p className="text-slate-600 mt-1 text-lg">
                    {freelancer.title || 'Freelancer'}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={16} />
                      {freelancer.location || 'Location not specified'}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <User size={16} />
                      Freelancer
                    </span>
                  </div>
                </div>
              </div>

              {!isOwnProfile && (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleMessage}
                    className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                  >
                    <MessageCircle size={18} />
                    Message Freelancer
                  </button>

                  {freelancer.email && (
                    <a
                      href={`mailto:${freelancer.email}`}
                      className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-50 transition"
                    >
                      <Mail size={18} />
                      Contact
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-7">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <section className="bg-white rounded-2xl border border-slate-200 p-7">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                About Me
              </h2>

              <p className="text-slate-600 leading-8 whitespace-pre-wrap">
                {freelancer.bio || 'This freelancer has not added a biography yet.'}
              </p>
            </section>

            {/* Skills */}
            <section className="bg-white rounded-2xl border border-slate-200 p-7">
              <div className="flex items-center gap-2 mb-5">
                <BriefcaseBusiness className="text-indigo-600" size={21} />
                <h2 className="text-xl font-bold text-slate-900">
                  Skills & Expertise
                </h2>
              </div>

              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">
                  No skills have been added yet.
                </p>
              )}
            </section>

            {/* Social Links */}
            <section className="bg-white rounded-2xl border border-slate-200 p-7">
              <h2 className="text-xl font-bold text-slate-900 mb-5">
                Portfolio & Social Links
              </h2>

              <div className="space-y-4">
                {freelancer.github && (
                  <a
                    href={freelancer.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-wrap items-center gap-3 text-slate-600 hover:text-indigo-600"
                  >
                    <Github size={21} />
                    <span className="font-medium">GitHub Profile</span>
                    <span className="text-sm text-slate-400 break-all">
                      {freelancer.github}
                    </span>
                  </a>
                )}

                {freelancer.linkedin && (
                  <a
                    href={freelancer.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-wrap items-center gap-3 text-slate-600 hover:text-indigo-600"
                  >
                    <Linkedin size={21} />
                    <span className="font-medium">LinkedIn Profile</span>
                    <span className="text-sm text-slate-400 break-all">
                      {freelancer.linkedin}
                    </span>
                  </a>
                )}

                {freelancer.portfolio && (
                  <a
                    href={freelancer.portfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-wrap items-center gap-3 text-slate-600 hover:text-indigo-600"
                  >
                    <Globe size={21} />
                    <span className="font-medium">Portfolio Website</span>
                    <span className="text-sm text-slate-400 break-all">
                      {freelancer.portfolio}
                    </span>
                  </a>
                )}

                {!freelancer.github &&
                  !freelancer.linkedin &&
                  !freelancer.portfolio && (
                    <p className="text-slate-500">
                      No external links have been added yet.
                    </p>
                  )}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Rate */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                  <DollarSign size={23} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Hourly Rate
                  </p>

                  <h3 className="text-2xl font-bold text-slate-900">
                    ${Number(freelancer.hourlyRate || 0).toLocaleString('en-US')}
                    <span className="text-sm font-normal text-slate-500">
                      {' '}/ hour
                    </span>
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-500">
                Rate provided by the freelancer.
              </p>
            </section>

            {/* Profile Details */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-5">
                Profile Details
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <MapPin className="text-indigo-600 mt-1" size={19} />
                  <div>
                    <p className="text-sm text-slate-500">Location</p>
                    <p className="font-semibold text-slate-800">
                      {freelancer.location || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <BriefcaseBusiness className="text-indigo-600 mt-1" size={19} />
                  <div>
                    <p className="text-sm text-slate-500">Profession</p>
                    <p className="font-semibold text-slate-800">
                      {freelancer.title || 'Freelancer'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Star className="text-indigo-600 mt-1" size={19} />
                  <div>
                    <p className="text-sm text-slate-500">Skills Added</p>
                    <p className="font-semibold text-slate-800">
                      {skills.length} Skills
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact */}
            {!isOwnProfile && (
              <section className="bg-indigo-600 rounded-2xl p-6 text-white">
                <h2 className="text-xl font-bold mb-2">
                  Interested in working together?
                </h2>

                <p className="text-indigo-100 text-sm leading-6 mb-5">
                  Start a conversation with this freelancer to discuss your project and requirements.
                </p>

                <button
                  onClick={handleMessage}
                  className="w-full flex items-center justify-center gap-2 bg-white text-indigo-700 py-3 rounded-xl font-bold hover:bg-indigo-50 transition"
                >
                  <MessageCircle size={18} />
                  Start a Conversation
                </button>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
