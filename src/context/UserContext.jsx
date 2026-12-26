import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { listSavedPractices, storeSavedPractice } from '../utils/practiceStorage.js'

const UserContext = createContext(null)

const STORAGE_KEY = 'voicerise_user'

const defaultUser = {
  name: '',
  level: '',
  goals: [],
  onboardingComplete: false,
  baselineComplete: false,
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...defaultUser, ...JSON.parse(saved) } : defaultUser
    } catch {
      return defaultUser
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } catch {
      // storage unavailable — ignore, state still works for this session
    }
  }, [user])

  const updateUser = (patch) => setUser((prev) => ({ ...prev, ...patch }))

  // Baseline audio lives in memory only: a Blob can't be saved to localStorage,
  // so it is lost on a full page refresh (persistence comes with the backend).
  // The context creates and owns its own object URL, so playback keeps working
  // after the Onboarding page (and its recorder/uploader) unmounts.
  const [baselineAudio, setBaselineAudioState] = useState(null)
  const baselineUrlRef = useRef(null)
  const [savedPractices, setSavedPractices] = useState([])
  const savedPracticeUrlsRef = useRef(new Map())
  const [savedPracticeError, setSavedPracticeError] = useState(null)

  const revokeBaselineUrl = () => {
    if (baselineUrlRef.current) {
      URL.revokeObjectURL(baselineUrlRef.current)
      baselineUrlRef.current = null
    }
  }

  const setBaselineAudio = useCallback((audio) => {
    revokeBaselineUrl()
    if (!audio) {
      setBaselineAudioState(null)
      return
    }
    const url = URL.createObjectURL(audio.blob)
    baselineUrlRef.current = url
    setBaselineAudioState({ ...audio, url })
  }, [])

  useEffect(() => revokeBaselineUrl, [])

  useEffect(() => {
    let active = true
    listSavedPractices()
      .then((records) => {
        if (!active) return
        const practices = records.map((record) => {
          const url = URL.createObjectURL(record.blob)
          savedPracticeUrlsRef.current.set(record.id, url)
          return { ...record, url }
        })
        setSavedPractices((current) => {
          const merged = new Map(practices.map((practice) => [practice.id, practice]))
          current.forEach((practice) => merged.set(practice.id, practice))
          return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        })
      })
      .catch((err) => {
        if (active) setSavedPracticeError(err.message || 'Could not load saved recordings.')
      })

    return () => {
      active = false
      savedPracticeUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      savedPracticeUrlsRef.current.clear()
    }
  }, [])

  const savePractice = useCallback(async ({ recording, type, title }) => {
    if (!recording?.blob) throw new Error('There is no recording to save.')

    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type,
      title,
      createdAt: new Date().toISOString(),
      duration: recording.duration,
      mimeType: recording.mimeType || recording.blob.type,
      blob: recording.blob,
    }
    await storeSavedPractice(record)
    const saved = { ...record, url: URL.createObjectURL(record.blob) }
    savedPracticeUrlsRef.current.set(saved.id, saved.url)
    setSavedPractices((current) => [saved, ...current])
    setSavedPracticeError(null)
    return saved
  }, [])

  const resetUser = () => {
    setUser(defaultUser)
    setBaselineAudio(null)
  }

  return (
    <UserContext.Provider
      value={{
        user,
        updateUser,
        resetUser,
        baselineAudio,
        setBaselineAudio,
        savedPractices,
        savedPracticeError,
        savePractice,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within a UserProvider')
  return ctx
}
