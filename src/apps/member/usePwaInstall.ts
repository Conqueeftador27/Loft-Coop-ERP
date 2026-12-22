import { useEffect, useState } from 'react'

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

const getStoredPrompt = (): InstallPrompt | null =>
  typeof window === 'undefined' ? null : ((window as unknown as { __loftInstallPrompt?: InstallPrompt }).__loftInstallPrompt ?? null)

/** Install prompt + online state for the Member Portal PWA. */
export function usePwaInstall() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(getStoredPrompt)
  const [installed, setInstalled] = useState(false)
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      ;(window as unknown as { __loftInstallPrompt?: Event }).__loftInstallPrompt = event
      setPrompt(event as InstallPrompt)
    }
    const onInstalled = () => {
      setInstalled(true)
      setPrompt(null)
    }
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const install = async () => {
    if (!prompt) return false
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (choice.outcome === 'accepted') setInstalled(true)
    setPrompt(null)
    ;(window as unknown as { __loftInstallPrompt?: Event }).__loftInstallPrompt = undefined
    return choice.outcome === 'accepted'
  }

  return { canInstall: Boolean(prompt), installed, install, online }
}
