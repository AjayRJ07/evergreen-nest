export const API_URL = "http://127.0.0.1:5000"

export const apiRequest = async (
  endpoint,
  method = "GET",
  body = null,
  isForm = false
) => {

  const token = localStorage.getItem("token")

  const headers = {}

  // Only attach JSON header if NOT FormData
  if (!isForm) {
    headers["Content-Type"] = "application/json"
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const options = {
    method,
    headers
  }

  // Attach body
  if (body) {
    options.body = isForm ? body : JSON.stringify(body)
  }

  if (import.meta.env.DEV) {
    console.log("API Request:", {
      url: `${API_URL}${endpoint}`,
      method,
      body
    })
  }

  try {

    const response = await fetch(`${API_URL}${endpoint}`, options)

    let data

    try {
      data = await response.json()
    } catch {
      data = { error: "Server returned invalid response" }
    }

    // 🚨 Auto logout if token invalid
    if (response.status === 401) {

      localStorage.removeItem("token")
      localStorage.removeItem("role")

      window.location.href = "/"

      return
    }

    if (import.meta.env.DEV) {
      console.log("API Response:", data)
    }

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong")
    }

    return data

  } catch (error) {

    console.error("API Error:", error.message)

    return {
      error: error.message
    }

  }
}