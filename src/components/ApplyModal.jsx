import { useState } from 'react'
import {
  X,
  BriefcaseBusiness,
  Send,
  IndianRupee,
  FileText,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { submitApplication } from '../services/applicationService'

export default function ApplyModal({ job, onClose, onSuccess }) {
  const [coverLetter, setCoverLetter] = useState('')
  const [proposedBudget, setProposedBudget] = useState(
    String(job?.budget || '')
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const currentUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem('freelancehub_current_user') || 'null'
      )
    } catch {
      return null
    }
  })()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!currentUser) {
      setError('Please login before applying.')
      return
    }

    if (currentUser.role !== 'freelancer') {
      setError('Only freelancers can apply for projects.')
      return
    }

    if (!coverLetter.trim()) {
      setError('Please write a cover letter.')
      return
    }

    if (coverLetter.trim().length < 20) {
      setError('Your cover letter must contain at least 20 characters.')
      return
    }

    const budget = Number(proposedBudget)

    if (!budget || budget < 1) {
      setError('Please enter a valid proposed budget.')
      return
    }

    const projectId = job?._id || job?.id

    if (!projectId) {
      setError('Project ID is missing. Please refresh the page.')
      return
    }

    try {
      setLoading(true)

      await submitApplication({
        projectId,
        coverLetter: coverLetter.trim(),
        proposedBudget: budget
      })

      setSuccess(true)

      if (onSuccess) {
        onSuccess()
      }
    } catch (err) {
      console.error('Application submission error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to submit your application. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-8 backdrop-blur-sm">
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Apply for Project
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Send your proposal to the client
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">

          {/* Project details */}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white p-3 text-emerald-700">
                <BriefcaseBusiness size={22} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                  Applying for
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {job?.title}
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  Client: {job?.clientName || job?.client?.name || 'Client'}
                </p>

                <p className="mt-2 font-extrabold text-emerald-700">
                  Project Budget: ₹{Number(job?.budget || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {success ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={34} />
              </div>

              <h3 className="mt-5 text-2xl font-extrabold text-slate-900">
                Application Submitted!
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Your proposal has been submitted successfully.
                You can track its status from your dashboard.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-7 rounded-xl bg-emerald-600 px-8 py-3 font-bold text-white hover:bg-emerald-700"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">

              {/* Cover letter */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <FileText size={17} className="text-emerald-600" />
                  Cover Letter
                </label>

                <textarea
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Introduce yourself, explain your relevant skills and describe how you will complete this project..."
                  rows={6}
                  maxLength={2000}
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {coverLetter.length}/2000 characters
                </p>
              </div>

              {/* Proposed budget */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <IndianRupee size={17} className="text-emerald-600" />
                  Your Proposed Budget
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-emerald-500">
                  <span className="font-bold text-slate-500">₹</span>

                  <input
                    type="number"
                    min="1"
                    value={proposedBudget}
                    onChange={e => setProposedBudget(e.target.value)}
                    placeholder="Enter your amount"
                    required
                    className="w-full py-3.5 pl-3 outline-none"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Client's budget: ₹{Number(job?.budget || 0).toLocaleString('en-IN')}
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  'Submitting Application...'
                ) : (
                  <>
                    Submit Application
                    <Send size={18} />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400">
                Make sure your proposal clearly explains why you are suitable for this project.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
