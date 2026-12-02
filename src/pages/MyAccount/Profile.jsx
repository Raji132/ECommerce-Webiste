import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { authApi, userApi } from '../../services/service.js'
import Button from '../../components/common/Button.jsx'
import Modal from '../../components/common/Modal.jsx'
import '../../components/common/Button.css'

function Profile() {
  const { user, token, updateUser } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [dateOfBirth, setDateOfBirth] = useState(
    user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : ''
  )
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordPopupError, setPasswordPopupError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)

  useEffect(() => {
    if (!token) return undefined
    let active = true

    userApi
      .getProfile()
      .then((profile) => {
        if (!active || !profile) return
        setName(profile.name || '')
        setEmail(profile.email || '')
        setPhone(profile.phone || '')
        setDateOfBirth(profile.dateOfBirth ? String(profile.dateOfBirth).slice(0, 10) : '')
        updateUser(profile)
      })
      .catch(() => {
        // Keep current cached user if offline
      })

    return () => {
      active = false
    }
  }, [token, updateUser])

  async function handleSave(event) {
    event.preventDefault()
    setError('')
    setSaved('')
    setIsSaving(true)

    try {
      const updated = await userApi.updateProfile({
        name: name.trim(),
        phone: phone.trim() || null,
        dateOfBirth: dateOfBirth || null,
      })
      updateUser(updated)
      setSaved('Profile changes saved.')
    } catch (err) {
      setError(err.message || 'Could not save profile changes.')
    } finally {
      setIsSaving(false)
    }
  }

  function openPasswordModal() {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmNewPassword('')
    setPasswordError('')
    setPasswordSuccess('')
    setIsPasswordModalOpen(true)
  }

  async function handleChangePassword(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }
    if (newPassword === currentPassword) {
      const msg = 'New password cannot be the same as your old password.'
      setPasswordError(msg)
      setPasswordPopupError(msg)
      return
    }

    setIsUpdatingPassword(true)
    try {
      await authApi.changePassword({ currentPassword, newPassword })
      setPasswordSuccess('Password updated successfully.')
      setTimeout(() => {
        setIsPasswordModalOpen(false)
      }, 1000)
    } catch (err) {
      const msg = err.message || 'Could not update password.'
      setPasswordError(msg)
      if (
        msg.toLowerCase().includes('old password') ||
        msg.toLowerCase().includes('same')
      ) {
        setPasswordPopupError(msg)
      }
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <>
      <header className="account-heading">
        <h1>Your profile.</h1>
        <p>A few details about the collector behind the collection.</p>
      </header>

      <form className="profile-form" onSubmit={handleSave}>
        <div className="profile-form__grid">
          <label>
            <span>Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </label>
          <label>
            <span>Email address</span>
            <input
              type="email"
              value={email}
              readOnly
              disabled
              placeholder="you@example.com"
            />
          </label>
          <label>
            <span>Mobile number</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </label>
          <label>
            <span>Birthday (optional)</span>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </label>
        </div>

        <fieldset className="profile-form__preferences">
          <legend>Collecting preferences</legend>
          <label><input type="checkbox" defaultChecked /> JDM legends</label>
          <label><input type="checkbox" defaultChecked /> Mini GT</label>
          <label><input type="checkbox" /> Race cars</label>
          <label><input type="checkbox" defaultChecked /> 1:64 scale</label>
        </fieldset>

        <div className="profile-form__newsletter">
          <input type="checkbox" defaultChecked /> Email me about new drops and restocks
        </div>

        <div className="profile-form__actions">
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save changes'}
          </Button>
          <Button type="button" variant="dark" onClick={openPasswordModal}>
            Change password
          </Button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {saved && <p className="profile-form__success" role="status">{saved}</p>}
      </form>

      <Modal
        isOpen={isPasswordModalOpen}
        title="Change password"
        onClose={() => setIsPasswordModalOpen(false)}
      >
        <form
          onSubmit={handleChangePassword}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', fontWeight: 600 }}>
            <span>Current password</span>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{ height: '40px', padding: '0 12px', border: '1px solid #dcdad2', borderRadius: '4px' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', fontWeight: 600 }}>
            <span>New password</span>
            <input
              type="password"
              minLength={8}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ height: '40px', padding: '0 12px', border: '1px solid #dcdad2', borderRadius: '4px' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', fontWeight: 600 }}>
            <span>Confirm new password</span>
            <input
              type="password"
              minLength={8}
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              style={{ height: '40px', padding: '0 12px', border: '1px solid #dcdad2', borderRadius: '4px' }}
            />
          </label>
          {passwordError && (
            <p className="form-error" role="alert" style={{ margin: 0 }}>
              {passwordError}
            </p>
          )}
          {passwordSuccess && (
            <p className="profile-form__success" role="status" style={{ margin: 0 }}>
              {passwordSuccess}
            </p>
          )}
          <Button type="submit" variant="primary" disabled={isUpdatingPassword}>
            {isUpdatingPassword ? 'Updating...' : 'Update password'}
          </Button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(passwordPopupError)}
        title="Choose a different password"
        onClose={() => setPasswordPopupError('')}
      >
        <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: '#4b5256', lineHeight: 1.5 }}>
          {passwordPopupError}
        </p>
        <Button type="button" variant="primary" onClick={() => setPasswordPopupError('')}>
          Okay, got it
        </Button>
      </Modal>
    </>
  )
}

export default Profile
