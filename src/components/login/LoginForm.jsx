import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../../api/authApi'
import { setAuthToken } from '../../utils/authStorage'
import PasswordField from './PasswordField'
import TextField from './TextField'

function LoginForm() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function validate(values = { loginId, password }) {
    const nextErrors = {}

    if (!values.loginId.trim()) {
      nextErrors.loginId = 'Log In is required.'
    }

    if (!values.password) {
      nextErrors.password = 'Password is required.'
    }

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const nextErrors = validate()
    setErrors(nextErrors)
    setSubmitted(true)
    setApiError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const token = await login({
        email: loginId.trim(),
        password,
      })

      if (!token || typeof token !== 'string') {
        setApiError('Login succeeded but no authentication token was returned.')
        return
      }

      setAuthToken(token)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          setApiError(
            'Unable to reach the server. Please check your connection and try again.',
          )
        } else if (error.response.status === 401) {
          setApiError('Invalid email or password. Please try again.')
        } else {
          setApiError('Something went wrong while signing in. Please try again.')
        }
      } else {
        setApiError('Something went wrong while signing in. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4" noValidate>
      <TextField
        id="loginId"
        label="Log In"
        value={loginId}
        required
        autoComplete="username"
        error={errors.loginId}
        onChange={(event) => {
          const value = event.target.value
          setLoginId(value)
          setApiError('')
          if (submitted) {
            setErrors(validate({ loginId: value, password }))
          }
        }}
      />

      <PasswordField
        id="password"
        label="Password"
        value={password}
        required
        error={errors.password}
        onChange={(event) => {
          const value = event.target.value
          setPassword(value)
          setApiError('')
          if (submitted) {
            setErrors(validate({ loginId, password: value }))
          }
        }}
      />

      {apiError ? (
        <p className="text-[12px] text-red-500" role="alert">
          {apiError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="mt-1 h-[42px] w-full rounded-md bg-[#009490] text-[15px] font-medium text-white transition-colors hover:bg-[#00807c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009490] active:bg-[#00706d] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? 'Signing in…' : 'Login'}
      </button>
    </form>
  )
}

export default LoginForm
