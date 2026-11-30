#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方 nightly 7d701ea（nsh 0.7.0）的 macOS arm64 镜像，外加 web 运行时组件。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-nightly-csp.6}"
NSH_SHA256="${NSH_SHA256:-7743171cd9b747b280b6e593bfceb4021f4112c6e0a94cd412ec286d07974428}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/Lemenxzy/nacre/releases/download/toolchain-nsh-7d701ea/nsh-web-7d701ea.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-523e25961973ed11192ac09a81cfd7f33d923296fcff8d99f0dd70b68baa0a0f}"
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
