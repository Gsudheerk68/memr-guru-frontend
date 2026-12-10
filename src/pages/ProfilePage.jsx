
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const API = 'https://memer-guru-version-2-o-1.onrender.com/api/auth'

export default function ProfilePage() {
  const { user, updateUser, logout, getToken } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [avatar, setAvatar] = useState(user?.avatar || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [profileStatus, setProfileStatus] = useState(null)
  const [passwordStatus, setPasswordStatus] = useState(null)

  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const headers = { Authorization: `Bearer ${getToken()}` }
  const handleLogout = () => {
  const confirmLogout = window.confirm("Do you want to logout?")

  if (confirmLogout) {
    logout()
  }
}

  const handleProfileSave = async () => {
    try {
      setProfileLoading(true)
      setProfileStatus(null)

      const res = await axios.put(
        `${API}/profile`,
        { name, bio, avatar },
        { headers }
      )

      updateUser(res.data)

      setProfileStatus({
        type: 'success',
        message: 'Profile updated successfully!'
      })
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: err.response?.data?.message || 'Update failed.'
      })
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword) {
      setPasswordStatus({
        type: 'error',
        message: 'Fill in both fields.'
      })
      return
    }

    if (newPassword.length < 6) {
      setPasswordStatus({
        type: 'error',
        message: 'New password must be at least 6 characters.'
      })
      return
    }

    try {
      setPasswordLoading(true)
      setPasswordStatus(null)

      await axios.put(
        `${API}/password`,
        { currentPassword, newPassword },
        { headers }
      )

      setPasswordStatus({
        type: 'success',
        message: 'Password changed successfully!'
      })

      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to change password.'
      })
    } finally {
      setPasswordLoading(false)
    }
  }

  const StatusBar = ({ status }) => {
    if (!status) return null

    return (
      <div
        role="status"
        className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
          status.type === 'success'
            ? 'border-green-500/30 bg-green-500/10 text-green-400'
            : 'border-red-500/30 bg-red-500/10 text-red-400'
        }`}
      >
        {status.message}
      </div>
    )
  }

  const inputStyle =
    'w-full min-w-0 rounded-xl border border-white/10 bg-surface px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/30'

  const buttonStyle =
    'w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <main className="min-h-screen px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto grid w-full max-w-2xl gap-5 sm:gap-7">

        {/* Page heading */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Account
          </h1>
          <p className="text-sm text-gray-400">
            Manage your profile and account security.
          </p>
        </div>

        {/* Profile header */}
        <section className="glass rounded-2xl p-5 sm:rounded-3xl sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

            <div className="flex min-w-0 items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-800 sm:h-20 sm:w-20">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || 'Profile'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-500 to-pink-500 text-2xl font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-bold text-white sm:text-xl">
                  {user?.name}
                </h2>
                <p className="break-all text-sm text-gray-400">
                  {user?.email}
                </p>

                {user?.bio && (
                  <p className="mt-1 break-words text-sm text-gray-300">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 sm:ml-auto sm:w-auto sm:shrink-0"
            >
              Logout
            </button>

          </div>
        </section>

        {/* Edit Profile */}
        <section className="glass rounded-2xl p-5 sm:rounded-3xl sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Edit Profile
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Update your personal information.
            </p>
          </div>

          <StatusBar status={profileStatus} />

          <div className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-gray-300">
                Full Name
              </label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                className={inputStyle}
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-gray-300">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Write something about yourself..."
                rows={3}
                className={`${inputStyle} resize-y`}
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-gray-300">
                Avatar URL
              </label>
              <input
                value={avatar}
                onChange={e => setAvatar(e.target.value)}
                placeholder="Enter your avatar image URL"
                className={inputStyle}
              />
            </div>

            {avatar && (
              <div className="flex items-center gap-3">
                <img
                  src={avatar}
                  alt="Avatar preview"
                  className="h-16 w-16 rounded-full border border-white/10 object-cover"
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                <span className="text-sm text-gray-400">
                  Avatar preview
                </span>
              </div>
            )}

            <button
              onClick={handleProfileSave}
              disabled={profileLoading}
              className={buttonStyle}
            >
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </section>

        {/* Change Password */}
        {user?.email && !user?.googleId && (
          <section className="glass rounded-2xl p-5 sm:rounded-3xl sm:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                Change Password
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Keep your account secure with a strong password.
              </p>
            </div>

            <StatusBar status={passwordStatus} />

            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-gray-300">
                  Current Password
                </label>
                <input
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  className={inputStyle}
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium text-gray-300">
                  New Password
                </label>
                <input
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  className={inputStyle}
                />
              </div>

              <button
                onClick={handlePasswordChange}
                disabled={passwordLoading}
                className={buttonStyle}
              >
                {passwordLoading ? 'Updating...' : 'Change Password'}
              </button>
            </div>
          </section>
        )}

      </div>
    </main>
  )
}
