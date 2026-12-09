import axios from 'axios'

const API = `${import.meta.env.VITE_API_URL}/api/memes`

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`
})
export const getMemes = async () => {
  const res = await axios.get(API, {
    headers: authHeaders()
  })

  return res.data
}

export const uploadMeme = async (formData) => {
  const res = await axios.post(`${API}/upload`, formData, {
    headers: {
      ...authHeaders(),
      'Content-Type': 'multipart/form-data'
    }
  })

  return res.data
}

export const likeMeme = async (id) => {
  const res = await axios.post(`${API}/${id}/like`, {}, {
    headers: authHeaders()
  })

  return res.data
}

export const viewMeme = async (id) => {
  const res = await axios.post(`${API}/${id}/view`)
  return res.data
}

export const deleteMeme = async (id) => {
  const res = await axios.delete(`${API}/${id}`, {
    headers: authHeaders()
  })

  return res.data
}

export const getMyMemes = async () => {
  const res = await axios.get(`${API}/my`, {
    headers: authHeaders()
  })

  return res.data
}

export const updateMeme = async (id, data) => {
  const res = await axios.put(`${API}/${id}`, data, {
    headers: authHeaders()
  })

  return res.data
}
