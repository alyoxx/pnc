#!/usr/bin/env bash
# install.sh — One-line installer for pns (Phone Screen)

set -euo pipefail

REPO_RAW_URL="${PNS_REPO_URL:-https://raw.githubusercontent.com/131hamoud/pnc/main/pns}"
INSTALL_PATH="/usr/local/bin/pns"

if [[ -t 1 ]]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_BLUE=$'\033[38;5;39m'
  C_GREEN=$'\033[38;5;42m'
  C_YELLOW=$'\033[38;5;220m'
  C_RED=$'\033[38;5;203m'
  C_DIM=$'\033[2m'
else
  C_RESET="" C_BOLD="" C_BLUE="" C_GREEN="" C_YELLOW="" C_RED="" C_DIM=""
fi

info()  { printf '%s●%s %s\n' "$C_BLUE" "$C_RESET" "$1"; }
ok()    { printf '%s✔%s %s\n' "$C_GREEN" "$C_RESET" "$1"; }
warn()  { printf '%s▲%s %s\n' "$C_YELLOW" "$C_RESET" "$1" >&2; }
err()   { printf '%s✖%s %s\n' "$C_RED" "$C_RESET" "$1" >&2; }

run_privileged() {
  if [[ "${EUID:-$(id -u)}" -eq 0 ]]; then
    "$@"
  elif command -v sudo >/dev/null 2>&1; then
    sudo "$@"
  else
    err "Root privileges or 'sudo' are required to install packages and write to $INSTALL_PATH."
    exit 1
  fi
}

install_dependencies() {
  info "Checking system package manager and dependencies..."

  if command -v apt-get >/dev/null 2>&1; then
    info "Detected apt (Debian/Ubuntu). Installing adb, scrcpy, qrencode, avahi-utils..."
    run_privileged apt-get update -qq
    run_privileged apt-get install -y adb scrcpy qrencode avahi-utils avahi-daemon curl
  elif command -v dnf >/dev/null 2>&1; then
    info "Detected dnf (Fedora/RHEL). Installing android-tools, scrcpy, qrencode, avahi-tools..."
    run_privileged dnf install -y android-tools qrencode avahi-tools avahi curl
    if ! command -v scrcpy >/dev/null 2>&1; then
      run_privileged dnf install -y scrcpy || {
        warn "scrcpy was not found in default dnf repositories. Trying COPR zeno/scrcpy..."
        run_privileged dnf copr enable -y zeno/scrcpy || true
        run_privileged dnf install -y scrcpy
      }
    fi
  elif command -v pacman >/dev/null 2>&1; then
    info "Detected pacman (Arch/Manjaro). Installing android-tools, scrcpy, qrencode, avahi..."
    run_privileged pacman -Sy --noconfirm --needed android-tools scrcpy qrencode avahi curl
  elif command -v zypper >/dev/null 2>&1; then
    info "Detected zypper (openSUSE). Installing android-tools, scrcpy, qrencode, avahi-utils..."
    run_privileged zypper --non-interactive install android-tools scrcpy qrencode avahi-utils avahi curl
  else
    err "Unsupported package manager. Please manually install: adb, scrcpy, qrencode, avahi-utils."
    exit 1
  fi

  # Enable avahi-daemon when systemd is active so mDNS discovery works smoothly
  if command -v systemctl >/dev/null 2>&1 && systemctl list-unit-files avahi-daemon.service >/dev/null 2>&1; then
    run_privileged systemctl enable --now avahi-daemon >/dev/null 2>&1 || true
  fi

  ok "All required dependencies are installed."
}

PNS_TMP_FILE=""
cleanup_tmp() {
  if [[ -n "${PNS_TMP_FILE:-}" && -f "$PNS_TMP_FILE" ]]; then
    rm -f "$PNS_TMP_FILE"
  fi
}

install_binary() {
  PNS_TMP_FILE="$(mktemp)"
  trap cleanup_tmp EXIT

  if [[ -f "./pns" && -r "./pns" ]]; then
    info "Installing local ./pns to $INSTALL_PATH..."
    cp "./pns" "$PNS_TMP_FILE"
  else
    info "Downloading pns executable from $REPO_RAW_URL..."
    if command -v curl >/dev/null 2>&1; then
      if ! curl -fsSL "$REPO_RAW_URL" -o "$PNS_TMP_FILE"; then
        err "Failed to download pns from $REPO_RAW_URL"
        exit 1
      fi
    elif command -v wget >/dev/null 2>&1; then
      if ! wget -qO "$PNS_TMP_FILE" "$REPO_RAW_URL"; then
        err "Failed to download pns from $REPO_RAW_URL"
        exit 1
      fi
    else
      err "Neither curl nor wget is available to download pns."
      exit 1
    fi
  fi

  chmod +x "$PNS_TMP_FILE"
  run_privileged install -m 0755 "$PNS_TMP_FILE" "$INSTALL_PATH"
  ok "Installed pns to $INSTALL_PATH"
}

print_banner() {
  printf '\n'
  printf '%s╭──────────────────────────────────────────────────────────────╮%s\n' "$C_GREEN" "$C_RESET"
  printf '%s│%s  %spns installed successfully%s                                  %s│%s\n' "$C_GREEN" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s├──────────────────────────────────────────────────────────────┤%s\n' "$C_GREEN" "$C_RESET"
  printf '%s│%s                                                              %s│%s\n' "$C_GREEN" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s│%s  Get started:                                                %s│%s\n' "$C_GREEN" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s│%s    %spns%s        Connect via USB or scan wireless QR code       %s│%s\n' "$C_GREEN" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s│%s    %spns -f%s     Mirror directly in fullscreen                  %s│%s\n' "$C_GREEN" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s│%s    %spns help%s   View all commands and setup tips               %s│%s\n' "$C_GREEN" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s│%s                                                              %s│%s\n' "$C_GREEN" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s╰──────────────────────────────────────────────────────────────╯%s\n' "$C_GREEN" "$C_RESET"
  printf '\n'
}

main() {
  if [[ "$(uname -s)" != "Linux" ]]; then
    err "pns installer targets Linux systems."
    exit 1
  fi

  install_dependencies
  install_binary
  print_banner
}

main "$@"
