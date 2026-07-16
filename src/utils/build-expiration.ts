const MAX_TIMEOUT_MS = 2_147_483_647
const EXPIRED_ATTRIBUTE = "data-ophel-build-expired"

const rawBuildExpiration = process.env.PLASMO_PUBLIC_BUILD_EXPIRES_AT
const hasConfiguredExpiration =
  typeof rawBuildExpiration === "string" && rawBuildExpiration.trim() !== ""
const configuredExpirationMs = hasConfiguredExpiration ? Number(rawBuildExpiration) : null

if (
  configuredExpirationMs !== null &&
  (!Number.isSafeInteger(configuredExpirationMs) || configuredExpirationMs <= 0)
) {
  throw new Error("[Ophel] Invalid PLASMO_PUBLIC_BUILD_EXPIRES_AT value")
}

const expirationTimers = new WeakMap<Element, number>()

/**
 * 根据构建时注入的绝对到期时间同步扩展顶层宿主状态。
 * 普通构建未配置到期时间时保持永不过期。
 */
export function scheduleBuildExpiration(shadowHost: Element): void {
  const existingTimer = expirationTimers.get(shadowHost)
  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer)
    expirationTimers.delete(shadowHost)
  }

  if (configuredExpirationMs === null) {
    shadowHost.removeAttribute(EXPIRED_ATTRIBUTE)
    return
  }

  const syncExpiration = () => {
    const remainingMs = configuredExpirationMs - Date.now()

    if (remainingMs <= 0) {
      shadowHost.setAttribute(EXPIRED_ATTRIBUTE, "")
      expirationTimers.delete(shadowHost)
      return
    }

    shadowHost.removeAttribute(EXPIRED_ATTRIBUTE)
    const timer = window.setTimeout(syncExpiration, Math.min(remainingMs, MAX_TIMEOUT_MS))
    expirationTimers.set(shadowHost, timer)
  }

  syncExpiration()
}
