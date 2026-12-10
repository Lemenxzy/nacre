#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方 nightly decbf68（nsh 0.8.0，nightly-csp.10）的 macOS arm64 镜像，外加 web 运行时组件。
# 版本跟上游应用仓库 CI 的 NSH_VERSION 一致；上游升级 NSH 时这里一起改。web 运行时与 macOS 包附在 fork 的同一个 release 上。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-nightly-csp.10}"
NSH_SHA256="${NSH_SHA256:-e4d3eee9c8590b2be1ceaea73c56460520ebd1c32888e22fcbfdb0ecaf3ff919}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/RebelBIrd/nsh/releases/download/nightly-csp.10/nsh-web-decbf68.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-6e5d74f7984044d456777e2a48a6b0e60085bf0111daa4777085607edef3a1b3}"
dir="${RUNNER_TOOL_CACHE:-$HOME/.cache}/nsh-$NSH_TAG"
if [ ! -x "$dir/bin/nsh" ]; then
  mkdir -p "$dir"
  curl -fsSL "https://github.com/RebelBIrd/nsh/releases/download/$NSH_TAG/nsh-macos-arm64.tar.gz" -o /tmp/nsh.tar.gz
  echo "$NSH_SHA256  /tmp/nsh.tar.gz" | shasum -a 256 -c -
  tar xzf /tmp/nsh.tar.gz -C "$dir" --strip-components 1
fi
if [ "${WITH_WEB:-0}" = "1" ] && [ ! -f "$dir/components/web.json" ]; then
  curl -fsSL "$NSH_WEB_URL" -o /tmp/nsh-web.tar.gz
  echo "$NSH_WEB_SHA256  /tmp/nsh-web.tar.gz" | shasum -a 256 -c -
  tar xzf /tmp/nsh-web.tar.gz -C "$dir"
fi
"$dir/bin/nsh" --version
[ -n "${GITHUB_PATH:-}" ] && echo "$dir/bin" >> "$GITHUB_PATH" || true
