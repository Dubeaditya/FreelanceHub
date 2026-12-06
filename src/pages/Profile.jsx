
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Camera, MapPin, Briefcase, Code, Globe, Save,
  ArrowLeft, Plus, X, ExternalLink, CheckCircle2,
  Edit3
} from 'lucide-react'

const getCurrentUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem('freelancehub_current_user') || 'null'
    )
  } catch {
    return null
  }
}

const currentUser = getCurrentUser()
const profileKey = `freelancehub_profile_${currentUser?.email?.toLowerCase() || 'guest'}`

const defaultProfile = {
  name: currentUser?.name || '',
  title: 'Full Stack Web Developer',
  email: currentUser?.email || '',
  location: 'India',
  rate: '25',
  bio: '',
  github: '',
  linkedin: '',
  portfolio: ''
}

const loadSavedProfile = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(profileKey) || 'null')
    return saved ? { ...defaultProfile, ...saved } : defaultProfile
  } catch {
    return defaultProfile
  }
}

const loadSavedSkills = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(profileKey) || 'null')
    return saved?.skills || [
      'HTML',
      'CSS',
      'JavaScript',
      'React',
      'Node.js',
      'MongoDB'
    ]
  } catch {
    return ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB']
  }
}

export default function Profile() {
  const [profile, setProfile] = useState(loadSavedProfile)
  const [photo, setPhoto] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(profileKey) || 'null')
      return saved?.photo || ''
    } catch {
      return ''
    }
  })

  const [skills, setSkills] = useState(loadSavedSkills)
  const [newSkill, setNewSkill] = useState('')
  const [message, setMessage] = useState('')

  const updateField = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handlePhoto = (e) => {
    const file = e.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.')
      return
    }

    if (file.size > 1024 * 1024) {
      alert('Image size must be less than 1MB.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setPhoto(reader.result)
    }

    reader.readAsDataURL(file)
  }

  const addSkill = () => {
    const value = newSkill.trim()

    if (!value) return

    if (skills.some(skill => skill.toLowerCase() === value.toLowerCase())) {
      alert('This skill has already been added.')
      return
    }

    setSkills(prev => [...prev, value])
    setNewSkill('')
  }

  const removeSkill = (skillToRemove) => {
    setSkills(prev => prev.filter(skill => skill !== skillToRemove))
  }

  // Calculate profile completion
  const completionItems = [
    profile.name.trim(),
    profile.title.trim(),
    profile.email.trim(),
    profile.location.trim(),
    profile.bio.trim(),
    skills.length > 0,
    profile.github.trim(),
    profile.linkedin.trim(),
    profile.portfolio.trim()
  ]

  const completedItems = completionItems.filter(Boolean).length
  const completion = Math.round(
    (completedItems / completionItems.length) * 100
  )

  // Save profile permanently
  const saveProfile = () => {
    if (!profile.name.trim() || !profile.title.trim() || !profile.email.trim()) {
      alert('Please fill in your name, professional title and email.')
      return
    }

    const profileData = {
      ...profile,
      skills,
      photo,
      updatedAt: new Date().toISOString()
    }

    try {
      localStorage.setItem(profileKey, JSON.stringify(profileData))

      // Update the current session name
      const user = getCurrentUser()

      if (user) {
        const updatedUser = {
          ...user,
          name: profile.name.trim()
        }

        localStorage.setItem(
          'freelancehub_current_user',
          JSON.stringify(updatedUser)
        )
      }

      setMessage('Your profile has been saved successfully!')

      setTimeout(() => {
        setMessage('')
      }, 4000)
    } catch (error) {
      console.error('Profile save error:', error)
      alert('Unable to save profile. Please try a smaller profile photo.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-medium text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft size={19} />
            Back to Dashboard
          </Link>

          <Link to="/" className="text-2xl font-extrabold text-slate-900">
            Freelance<span className="text-emerald-500">Hub</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-emerald-600">
            FREELANCER ACCOUNT
          </p>

          <h1 className="text-3xl font-extrabold text-slate-900 md:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your professional information and showcase your skills.
          </p>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
            <CheckCircle2 size={20} />
            {message}
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-3">

          {/* Left Column */}
          <div className="space-y-6 lg:col-span-1">

            {/* Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">

              <div className="relative mx-auto mb-5 h-32 w-32">

                {photo ? (
                  <img
                    src={photo}
                    alt="Profile"
                    className="h-full w-full rounded-full border-4 border-emerald-100 object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-emerald-100 bg-emerald-50 text-4xl font-bold text-emerald-600">
                    {profile.name.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}

                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-emerald-500 p-2.5 text-white shadow-lg transition hover:bg-emerald-600">
                  <Camera size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhoto}
                  />
                </label>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {profile.name || 'Your Name'}
              </h2>

              <p className="mt-1 font-medium text-emerald-600">
                {profile.title || 'Professional Title'}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
                <MapPin size={16} />
                {profile.location || 'Your Location'}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {skills.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Skills</p>
                </div>

                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {completion}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Completed</p>
                </div>
              </div>
            </div>

            {/* Profile Completion */}
            <div className="rounded-2xl bg-slate-900 p-6 text-white">
              <div className="mb-3 flex items-center gap-2">
                <Briefcase className="text-emerald-400" size={21} />
                <h3 className="text-lg font-bold">Profile Completion</h3>
              </div>

              <p className="text-sm leading-6 text-slate-300">
                Complete your professional profile to help clients understand your experience and skills.
              </p>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${completion}%` }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>{completedItems} of 9 completed</span>
                <span>{completion}%</span>
              </div>
            </div>

          </div>

          {/* Right Column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Personal Information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <Edit3 size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Personal Information
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update your basic details.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    value={profile.name}
                    onChange={e => updateField('name', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Professional Title
                  </label>
                  <input
                    value={profile.title}
                    onChange={e => updateField('title', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    placeholder="e.g. Full Stack Developer"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500 outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Your registered email address cannot be changed here.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Location
                  </label>
                  <input
                    value={profile.location}
                    onChange={e => updateField('location', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    placeholder="City, Country"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    About Me
                  </label>
                  <textarea
                    rows="5"
                    value={profile.bio}
                    onChange={e => updateField('bio', e.target.value)}
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    placeholder="Write something about yourself..."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Hourly Rate ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={profile.rate}
                    onChange={e => updateField('rate', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    placeholder="25"
                  />
                </div>

              </div>
            </section>

            {/* Skills */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <Code size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Skills & Expertise
                  </h2>
                  <p className="text-sm text-slate-500">
                    Add the skills you can offer to clients.
                  </p>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                {skills.map(skill => (
                  <span
                    key={skill}
                    className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-500"
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={15} />
                    </button>
                  </span>
                ))}

                {skills.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No skills added yet.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={newSkill}
                  onChange={e => setNewSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSkill()}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                  placeholder="Add a skill, e.g. Java"
                />

                <button
                  onClick={addSkill}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-emerald-600"
                >
                  <Plus size={18} />
                  Add Skill
                </button>
              </div>
            </section>

            {/* Online Presence */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <Globe size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Online Presence
                  </h2>
                  <p className="text-sm text-slate-500">
                    Share your professional links.
                  </p>
                </div>
              </div>

              <div className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    GitHub Profile
                  </label>
                  <div className="relative">
                    <Code className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={profile.github}
                      onChange={e => updateField('github', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-emerald-500"
                      placeholder="https://github.com/username"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    LinkedIn Profile
                  </label>
                  <div className="relative">
                    <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={profile.linkedin}
                      onChange={e => updateField('linkedin', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-emerald-500"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Portfolio Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={profile.portfolio}
                      onChange={e => updateField('portfolio', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-emerald-500"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* Save Buttons */}
            <div className="flex flex-col justify-end gap-3 sm:flex-row">

              <Link
                to="/dashboard"
                className="rounded-xl border border-slate-300 px-7 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </Link>

              <button
                onClick={saveProfile}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 py-3 font-semibold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-600"
              >
                <Save size={18} />
                Save Profile
              </button>

            </div>

          </div>
        </div>
      </main>
    </div>
  )
}
