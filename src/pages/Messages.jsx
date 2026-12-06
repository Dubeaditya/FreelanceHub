import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  MessageCircle,
  Send,
  Search,
  User,
  RefreshCw
} from 'lucide-react'

import {
  getConversations,
  getConversation,
  sendMessage,
  markMessagesAsRead
} from '../services/messageService'

export default function Messages() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const bottomRef = useRef(null)

  const [conversations, setConversations] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [chatLoading, setChatLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const currentUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem('freelancehub_current_user')
      )
    } catch {
      return null
    }
  })()

  const currentUserId = currentUser?.id || currentUser?._id

  const loadConversations = useCallback(async () => {
    try {
      const data = await getConversations()
      setConversations(data || [])
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load conversations'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const loadChat = useCallback(async (userId) => {
    if (!userId) return

    try {
      setChatLoading(true)

      const data = await getConversation(userId)

      setMessages(data.messages || [])
      setSelectedUser(data.user)

      await markMessagesAsRead(userId)
      await loadConversations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load conversation'
      )
    } finally {
      setChatLoading(false)
    }
  }, [loadConversations])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    const userId = searchParams.get('user')

    if (userId) {
      loadChat(userId)
    }
  }, [searchParams, loadChat])

  useEffect(() => {
    const interval = setInterval(() => {
      loadConversations()

      if (selectedUser?._id) {
        getConversation(selectedUser._id)
          .then(data => setMessages(data.messages || []))
          .catch(() => {})
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [selectedUser, loadConversations])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }, [messages])

  const handleSelectConversation = (conversation) => {
    const user = conversation.user
    if (!user?._id) return

    setSelectedUser(user)
    navigate(`/messages?user=${user._id}`)
    loadChat(user._id)
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!text.trim() || !selectedUser?._id || sending) return

    try {
      setSending(true)
      setError('')

      const response = await sendMessage({
        receiverId: selectedUser._id,
        text: text.trim()
      })

      const newMessage = response.data

      setMessages(prev => {
        if (prev.some(message => message._id === newMessage._id)) {
          return prev
        }

        return [...prev, newMessage]
      })

      setText('')
      await loadConversations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Message could not be sent'
      )
    } finally {
      setSending(false)
    }
  }

  const filteredConversations = conversations.filter(item =>
    item.user?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(word => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  }

  const formatTime = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <MessageCircle size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Messages
              </h1>
              <p className="text-xs text-slate-500">
                Connect with your clients and freelancers
              </p>
            </div>
          </div>

          <button
            onClick={loadConversations}
            className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50"
            title="Refresh inbox"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid min-h-[650px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[340px_1fr]">

          {/* Inbox */}
          <aside className="border-r border-slate-200">
            <div className="border-b border-slate-100 p-5">
              <h2 className="mb-4 font-bold text-slate-900">
                Inbox
              </h2>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                <Search size={17} className="text-slate-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full py-3 text-sm outline-none"
                />
              </div>
            </div>

            <div className="max-h-[570px] overflow-y-auto">
              {loading ? (
                <p className="p-6 text-center text-sm text-slate-500">
                  Loading inbox...
                </p>
              ) : filteredConversations.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <MessageCircle
                    size={35}
                    className="mx-auto mb-3 text-slate-300"
                  />
                  <p className="font-semibold text-slate-700">
                    No conversations yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Start a conversation with a client or freelancer.
                  </p>
                </div>
              ) : (
                filteredConversations.map(item => {
                  const user = item.user
                  const active =
                    selectedUser?._id === user?._id

                  return (
                    <button
                      key={user._id}
                      onClick={() => handleSelectConversation(item)}
                      className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left transition ${
                        active
                          ? 'bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={user.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {getInitials(user.name)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-bold text-slate-800">
                            {user.name}
                          </h3>
                          <span className="text-[10px] text-slate-400">
                            {formatTime(item.lastMessage?.createdAt)}
                          </span>
                        </div>

                        <p className="truncate text-xs text-slate-500">
                          {item.lastMessage?.text}
                        </p>
                      </div>

                      {item.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                          {item.unreadCount}
                        </span>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </aside>

          {/* Chat Window */}
          <section className="flex min-h-[650px] flex-col">
            {selectedUser ? (
              <>
                <div className="flex items-center gap-3 border-b border-slate-200 p-5">
                  {selectedUser.profileImage ? (
                    <img
                      src={selectedUser.profileImage}
                      alt={selectedUser.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                      {getInitials(selectedUser.name)}
                    </div>
                  )}

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {selectedUser.name}
                    </h3>
                    <p className="text-xs capitalize text-slate-500">
                      {selectedUser.role || 'Member'}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
                  {chatLoading ? (
                    <p className="text-center text-sm text-slate-500">
                      Loading messages...
                    </p>
                  ) : messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <MessageCircle
                        size={45}
                        className="mb-3 text-slate-300"
                      />
                      <p className="font-semibold text-slate-700">
                        Start a conversation
                      </p>
                      <p className="text-xs text-slate-400">
                        Send your first message below.
                      </p>
                    </div>
                  ) : (
                    messages.map(message => {
                      const senderId =
                        message.sender?._id || message.sender

                      const isMine =
                        senderId?.toString() === currentUserId?.toString()

                      return (
                        <div
                          key={message._id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                              isMine
                                ? 'rounded-br-sm bg-blue-600 text-white'
                                : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                            }`}
                          >
                            <p className="break-words text-sm">
                              {message.text}
                            </p>

                            <div className={`mt-2 text-right text-[10px] ${
                              isMine
                                ? 'text-blue-100'
                                : 'text-slate-400'
                            }`}>
                              {formatTime(message.createdAt)}
                              {isMine && message.isRead && ' · Read'}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}

                  <div ref={bottomRef} />
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-3 border-t border-slate-200 bg-white p-4"
                >
                  <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type your message..."
                    maxLength={5000}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    disabled={!text.trim() || sending}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={17} />
                    <span className="hidden sm:inline">
                      {sending ? 'Sending...' : 'Send'}
                    </span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                  <MessageCircle size={38} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Your messages
                </h2>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Select a conversation from your inbox to start chatting.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
