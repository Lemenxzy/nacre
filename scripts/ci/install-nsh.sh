#!/usr/bin/env bash
# 装本仓库固定的 NSH：官方 nightly 6d53bda（nsh 0.7.2，nightly-csp.7）的 macOS arm64 镜像，外加 web 运行时组件。
# 版本跟客服工作台的 .gitlab-ci.yml NSH_VERSION 一致；工作台升级 NSH 时这里一起改，并发新的 toolchain-nsh-<rev> release。
# 两个包都按 sha256 校验；装好后把 bin 写进 GITHUB_PATH。
set -euo pipefail
NSH_TAG="${NSH_TAG:-nightly-csp.7}"
NSH_SHA256="${NSH_SHA256:-c698981e03f9a69c5ddf2a34dc870b4c6036df0febfa7eee47b78c2c858e3e4b}"
NSH_WEB_URL="${NSH_WEB_URL:-https://github.com/Lemenxzy/nacre/releases/download/toolchain-nsh-6d53bda/nsh-web-6d53bda.tar.gz}"
NSH_WEB_SHA256="${NSH_WEB_SHA256:-b615cdd71b612859269533ba4916f7e67d8c21c8c33c00c21d4adacf33a5d51a}"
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
