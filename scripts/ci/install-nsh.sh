#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方 nightly b36c783（nsh 0.7.2，nightly-csp.8）的 macOS arm64 镜像，外加 web 运行时组件。
# 版本跟客服工作台的 .gitlab-ci.yml NSH_VERSION 一致；工作台升级 NSH 时这里一起改，并发新的 toolchain-nsh-<rev> release。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-nightly-csp.8}"
NSH_SHA256="${NSH_SHA256:-4535f7546ff781deb775c277c5a4e3c6725b71552a4ee198bdf2e5d3c2f0d146}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/Lemenxzy/nacre/releases/download/toolchain-nsh-b36c783/nsh-web-b36c783.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-3a099a58394c9a7d385d487c9b21c0e781eb3b751c644736f68e7c8c26ad6518}"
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
