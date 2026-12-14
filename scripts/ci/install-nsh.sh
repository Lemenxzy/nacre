#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方 nightly edf8be2（nsh 0.9.0，nightly-csp.11）的 macOS arm64 镜像，外加 web 运行时组件。
# 版本跟上游应用仓库 CI 的 NSH_VERSION 一致；上游升级 NSH 时这里一起改。web 运行时与 macOS 包附在 fork 的同一个 release 上。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-nightly-csp.11}"
NSH_SHA256="${NSH_SHA256:-ace7b3ed6659848ea4449a5b8b8851a9c1bfd8b730153cbc31f0726f5b29b9f3}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/RebelBIrd/nsh/releases/download/nightly-csp.11/nsh-web-edf8be2.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-4f2aad508e964a3847b242839b08ec6ada05a806fa5451824092aa1713769bc8}"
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
