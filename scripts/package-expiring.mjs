import { spawnSync } from "node:child_process"
import { copyFileSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const DURATION_MULTIPLIERS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(scriptDir, "..")
const packageJson = JSON.parse(readFileSync(path.join(rootDir, "package.json"), "utf8"))

const printUsage = () => {
  console.log("Usage: pnpm package:expiring --ttl <duration>")
  console.log("Examples: --ttl 30s, --ttl 5m, --ttl 2h, --ttl 30d")
}

const parseTtl = (args) => {
  const inlineValues = args
    .filter((argument) => argument.startsWith("--ttl="))
    .map((argument) => argument.slice("--ttl=".length))
  const ttlIndexes = args.flatMap((argument, index) => (argument === "--ttl" ? [index] : []))

  if (inlineValues.length + ttlIndexes.length !== 1) {
    throw new Error("Provide exactly one --ttl value")
  }

  const ttl = inlineValues[0] ?? args[ttlIndexes[0] + 1]
  const match = ttl?.toLowerCase().match(/^([1-9]\d*)(s|m|h|d)$/)

  if (!match) {
    throw new Error("TTL must be a positive duration such as 30s, 5m, 2h, or 30d")
  }

  const amount = Number(match[1])
  const unit = match[2]
  const validityMs = amount * DURATION_MULTIPLIERS[unit]

  if (!Number.isSafeInteger(validityMs) || validityMs <= 0) {
    throw new Error(`TTL is outside the supported range: ${ttl}`)
  }

  return {
    label: `${amount}${unit}`,
    validityMs,
  }
}

const runCommand = (command, args, env = process.env) => {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    env,
    shell: process.platform === "win32" && command === "plasmo",
    stdio: "inherit",
  })

  if (result.error) {
    throw new Error(`Failed to run ${command}: ${result.error.message}`)
  }

  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status ?? "unknown"}`)
  }
}

const removeAppleDoubleFiles = (directory) => {
  let removedCount = 0

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") {
      continue
    }

    const entryPath = path.join(directory, entry.name)

    if (entry.name.startsWith("._")) {
      rmSync(entryPath, { force: true, recursive: true })
      removedCount += 1
      continue
    }

    if (entry.isDirectory()) {
      removedCount += removeAppleDoubleFiles(entryPath)
    }
  }

  return removedCount
}

const main = () => {
  const args = process.argv.slice(2)

  if (args.includes("--help") || args.includes("-h")) {
    printUsage()
    return
  }

  const { label, validityMs } = parseTtl(args)
  runCommand(process.execPath, [path.join(rootDir, "scripts", "prepare-mermaid-assets.mjs")])

  const removedBeforeBuild = removeAppleDoubleFiles(rootDir)
  if (removedBeforeBuild > 0) {
    console.log(`[package-expiring] Removed ${removedBeforeBuild} AppleDouble metadata files`)
  }

  // 准备工作结束后再记录构建时间，避免短 TTL 被资源复制等步骤提前消耗。
  const buildTimestampMs = Date.now()
  const expiresAtMs = buildTimestampMs + validityMs

  if (!Number.isSafeInteger(expiresAtMs)) {
    throw new Error(`Expiration timestamp is outside the supported range: ${label}`)
  }

  console.log(`[package-expiring] TTL: ${label}`)
  console.log(`[package-expiring] Build time: ${new Date(buildTimestampMs).toISOString()}`)
  console.log(`[package-expiring] Expires at: ${new Date(expiresAtMs).toISOString()}`)

  const buildEnv = {
    ...process.env,
    COPYFILE_DISABLE: "1",
    PLASMO_PUBLIC_BUILD_EXPIRES_AT: String(expiresAtMs),
  }

  runCommand("plasmo", ["build"], buildEnv)
  removeAppleDoubleFiles(rootDir)
  runCommand("plasmo", ["package"], buildEnv)

  const sourceZip = path.join(rootDir, "build", "chrome-mv3-prod.zip")
  const outputZip = path.join(
    rootDir,
    "build",
    `ophel-${packageJson.version}-chrome-expire-${label}.zip`,
  )

  copyFileSync(sourceZip, outputZip)
  removeAppleDoubleFiles(rootDir)

  const packageSizeMb = (statSync(outputZip).size / 1024 / 1024).toFixed(2)
  console.log(`[package-expiring] Package: ${outputZip}`)
  console.log(`[package-expiring] Size: ${packageSizeMb} MB`)
}

try {
  main()
} catch (error) {
  console.error(`[package-expiring] ${error instanceof Error ? error.message : String(error)}`)
  printUsage()
  process.exit(1)
}
