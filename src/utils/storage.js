
export const saveData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving data:', error)
    return false
  }
}

export const getData = (key, defaultValue = null) => {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  } catch (error) {
    console.error('Error reading data:', error)
    return defaultValue
  }
}

export const removeData = (key) => {
  localStorage.removeItem(key)
}

export const clearData = () => {
  localStorage.clear()
}
