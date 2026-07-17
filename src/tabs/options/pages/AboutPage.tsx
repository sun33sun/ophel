/**
 * 关于页面
 * 显示扩展信息、版本、链接等
 */
import React from "react"

import { AboutIcon, HeartIcon, ShieldCheckIcon } from "~components/icons"
import { SparkleIcon } from "~components/icons/SparkleIcon"
import { SUPPORTED_AI_PLATFORMS } from "~constants/defaults"
import { SITE_ICONS } from "~constants/site-icons"
import { APP_DISPLAY_NAME, APP_ICON_URL, APP_VERSION } from "~utils/config"
import { t } from "~utils/i18n"

import { PageTitle } from "../components"

interface AboutPageProps {
  onOpenReleaseNotes?: () => void
}

const AboutPage: React.FC<AboutPageProps> = ({ onOpenReleaseNotes }) => {
  const supportedPlatformsCount = String(SUPPORTED_AI_PLATFORMS.length)
  return (
    <div>
      <PageTitle title={t("navAbout")} Icon={AboutIcon} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 32,
        }}>
        <div className="about-slogan-badge">
          <span style={{ marginRight: 6 }}>✨</span>
          {t("aboutPageDesc")}
          <span style={{ marginLeft: 6 }}>✨</span>
        </div>
      </div>

      {/* Hero Card */}
      <div className="about-hero-card">
        <img
          src={APP_ICON_URL}
          alt={APP_DISPLAY_NAME}
          className="about-hero-logo"
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = "none"
          }}
        />
        <div className="about-hero-content">
          <div className="about-hero-heading">
            <div className="about-hero-title">
              {APP_DISPLAY_NAME}
              <span className="about-hero-version">v{APP_VERSION}</span>
            </div>
            {onOpenReleaseNotes ? (
              <button
                type="button"
                className="about-release-notes-btn"
                onClick={onOpenReleaseNotes}>
                <SparkleIcon size={14} color="currentColor" />
                <span>{t("releaseNotesOpen")}</span>
              </button>
            ) : null}
          </div>
          <div className="about-hero-desc">
            {t("aboutDescription", { appName: APP_DISPLAY_NAME })}
          </div>
        </div>
      </div>

      <div className="about-section-title">{t("aboutSupportedPlatforms")}</div>
      <div className="about-platforms-card">
        <div className="about-platforms-header">
          <div className="about-platforms-desc">
            {t("aboutSupportedPlatformsDesc", { count: supportedPlatformsCount })}
          </div>
          <span className="about-platforms-count">{supportedPlatformsCount}</span>
        </div>
        <div className="about-platforms-grid">
          {SUPPORTED_AI_PLATFORMS.map((platform) => (
            <a
              key={platform.id}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="about-platform-chip"
              title={platform.url}>
              {SITE_ICONS[platform.name] ? (
                <img
                  src={SITE_ICONS[platform.name]}
                  alt={platform.name}
                  className="about-platform-chip-icon"
                />
              ) : (
                <span className="about-platform-chip-emoji" aria-hidden="true">
                  {platform.icon}
                </span>
              )}
              <span>{platform.name}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="about-section-title">{t("techStack")}</div>

      <div className="about-tech-grid">
        <TechCard name="Plasmo" version="v0.89.0" desc={t("tsPlasmoDesc")} />
        <TechCard name="React" version="v18.2.0" desc={t("tsReactDesc")} />
        <TechCard name="TypeScript" version="v5.3.3" desc={t("tsTypescriptDesc")} />
        <TechCard name="Zustand" version="v5.0.3" desc={t("tsZustandDesc")} />
        <TechCard name="Vite" version="v5.0.0" desc={t("tsViteDesc")} />
      </div>

      <div className="about-section-title">{t("credits")}</div>

      <div className="about-simple-card">
        <div className="about-simple-header">
          <HeartIcon size={18} style={{ color: "#ef4444" }} />
          {t("devAndMaintain")}
        </div>
        <p
          style={{
            fontSize: "13px",
            color: "var(--gh-text-secondary)",
            lineHeight: 1.6,
            marginBottom: 16,
          }}>
          {t("creditsDesc")}
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <Badge text={`Made with ❤️`} />
          <Badge text="Open Source" />
          <Badge text="Privacy First" />
        </div>
        <div style={{ marginTop: 16, fontSize: "12px", color: "var(--gh-text-secondary)" }}>
          GNU GPLv3 © {new Date().getFullYear()} {APP_DISPLAY_NAME}
        </div>
      </div>

      {/* Privacy Banner */}
      <div className="about-privacy-banner">
        <ShieldCheckIcon size={24} className="about-privacy-icon" />
        <div>
          <div className="about-privacy-title">{t("privacyTitle")}</div>
          <div className="about-privacy-desc">{t("privacyText")}</div>
        </div>
      </div>
    </div>
  )
}

const TechCard = ({ name, version, desc }: { name: string; version: string; desc: string }) => (
  <div className="about-tech-card">
    <div className="about-tech-header">
      <div className="about-tech-name">{name}</div>
      <div className="about-tech-version">{version}</div>
    </div>
    <div className="about-tech-desc">{desc}</div>
  </div>
)

const Badge = ({ text }: { text: string }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "2px 8px",
      background: "var(--gh-bg-secondary)",
      border: "1px solid var(--gh-border)",
      borderRadius: "12px",
      fontSize: "12px",
      color: "var(--gh-text-secondary)",
    }}>
    {text}
  </span>
)

export default AboutPage
