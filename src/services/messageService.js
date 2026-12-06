import API from './api'

export const sendMessage = async (messageData) => {
  const response = await API.post('/messages', messageData)
  return response.data
}

export const getConversations = async () => {
  const response = await API.get('/messages/conversations')
  return response.data.conversations
}

export const getConversation = async (userId) => {
  const response = await API.get(`/messages/conversation/${userId}`)
  return response.data
}

export const markMessagesAsRead = async (userId) => {
  const response = await API.put(`/messages/read/${userId}`)
  return response.data
}
