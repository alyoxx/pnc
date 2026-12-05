<div align="center">

# pns

**Effortless wireless Android screen mirroring for Linux via terminal QR code.**

[![Platform](https://img.shields.io/badge/Platform-Linux-000000?style=flat-square&logo=linux&logoColor=white)](https://github.com/YOUR_USERNAME/pns)
[![Language](https://img.shields.io/badge/Shell-Pure%20Bash-2563EB?style=flat-square&logo=gnubash&logoColor=white)](./pns)
[![Mirroring](https://img.shields.io/badge/Engine-adb%20%2B%20scrcpy-10B981?style=flat-square)](https://github.com/Genymobile/scrcpy)
[![License](https://img.shields.io/badge/License-MIT-6B7280?style=flat-square)](./LICENSE)

</div>

---

## Quick Install

Install `pns` and all required dependencies (`adb`, `scrcpy`, `qrencode`, `avahi-utils`) on Linux with a single command:

```bash
curl -sSL https://raw.githubusercontent.com/YOUR_USERNAME/pns/main/install.sh | bash
```

<details>
<summary>Supported distributions & manual installation</summary>

`install.sh` automatically detects your package manager (`apt`, `dnf`, `pacman`, `zypper`), installs any missing system packages, enables `avahi-daemon` for mDNS discovery when systemd is present, and installs `pns` to `/usr/local/bin/pns`.

To install manually from source:

```bash
git clone https://github.com/YOUR_USERNAME/pns.git
cd pns
chmod +x pns install.sh
./install.sh
```

</details>

---

## Why `pns`?

| Feature | What it solves |
| :--- | :--- |
| **Zero manual IP or port entry** | Automatically discovers `_adb-tls-pairing._tcp` and `_adb-tls-connect._tcp` ports via `adb mdns services` and `avahi-browse`. |
| **Centered terminal QR code** | Dynamically measures terminal width (`tput cols`) and centers the `WIFI:T:ADB;...` QR code cleanly in any window size. |
| **Detached background mirroring** | Launches `scrcpy` with clean default settings via `nohup ... & disown` so your shell prompt returns immediately. |
| **USB & Wi-Fi smart detection** | If a device is already attached over USB or wireless `adb`, skips QR pairing and mirrors immediately. |
| **Single lightweight script** | Written in pure Bash with zero Node, Python, or Go runtime overhead. |

---

## Terminal Preview

### 1. Wireless QR Pairing (`pns`)

```text
                        pns — Wireless Android Pairing

                          ██████████████  ██  ██████████████
                          ██          ██      ██          ██
                          ██  ██████  ██  ██  ██  ██████  ██
                          ██  ██████  ██      ██  ██████  ██
                          ██  ██████  ██  ██  ██  ██████  ██
                          ██          ██  ██  ██          ██
                          ██████████████  ██  ██████████████
                                          ██
                          ██  ██████  ██████    ██████  ████
                              ██  ██      ██  ██  ██  ██
                          ██████████████  ██  ██████  ██  ██
                          ██          ██  ████    ██████
                          ██  ██████  ██  ██  ██  ██      ██
                          ██  ██████  ██      ████████  ████
                          ██████████████  ██  ██    ██  ████

                        On your Android phone, open:
          Developer Options  →  Wireless Debugging  →  Pair device with QR code

                     Waiting for QR scan via mDNS... (Ctrl+C to cancel)

● Discovered pairing endpoint 192.168.1.42:37891 — pairing...
✔ Paired successfully.
● Discovering wireless adb connection port...
● Connecting to 192.168.1.42:41235...
✔ Connected to 192.168.1.42:41235
✔ Mirroring started with default settings (background).
```

### 2. Status & Help (`pns status` / `pns help`)

```text
╭──────────────────────────────────────────────────────────────────────╮
│  pns — Phone Screen   Effortless Android mirroring over USB or Wi-Fi  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  USAGE                                                               │
│    pns [command | flags]                                             │
│                                                                      │
│  COMMANDS                                                            │
│    pns              Connect via USB/QR pairing & launch scrcpy       │
│    pns -f           Connect & launch scrcpy in fullscreen mode       │
│    pns status       Show connected devices & mirroring status        │
│    pns stop         Stop background scrcpy (-d drops Wi-Fi adb)      │
│    pns help         Show this help screen (-h, --help)               │
│                                                                      │
│  QUICK WIRELESS SETUP                                                │
│    1. On Android: Settings → Developer options → Wireless debugging  │
│    2. Run pns and tap Pair device with QR code on your phone         │
│    3. Scan the centered QR code — scrcpy opens automatically         │
│                                                                      │
╰──────────────────────────────────────────────────────────────────────╯
```

---

## Command Reference

| Command | Alias / Flags | Behavior |
| :--- | :--- | :--- |
| `pns` | — | Checks for active USB/Wi-Fi `adb` devices; if none are found, starts QR pairing via mDNS and launches `scrcpy` (default settings) detached in the background. |
| `pns -f` | `--fullscreen` | Performs the same connection or QR pairing flow and launches `scrcpy --fullscreen` detached in the background. |
| `pns status` | — | Displays active `adb` devices (transport type `USB` or `Wi-Fi` and model name) and whether `scrcpy` is running in the background. |
| `pns stop` | `-d`, `--disconnect` | Cleanly terminates the background `scrcpy` process and optionally disconnects wireless `adb` devices (`-d` disconnects immediately without prompting). |
| `pns help` | `-h`, `--help` | Prints the formatted terminal usage guide and setup tips. |
| `pns version` | `-v`, `--version` | Prints the installed `pns` version. |

---

## How It Works

```text
  pns ──▶ adb devices? ──(connected)──────────────────────────────────▶ nohup scrcpy &
                │
         (no device)
                ▼
      Render centered QR ──▶ mDNS (_adb-tls-pairing._tcp) ──▶ adb pair <ip>:<port> <pin>
                                                                        │
                                                                        ▼
      nohup scrcpy & ◀── adb connect <ip>:<port> ◀── mDNS (_adb-tls-connect._tcp)
```

1. **Smart Detection** — If your Android phone is already connected via USB or wireless `adb`, `scrcpy` opens immediately.
2. **Scan Once** — On your phone, go to **Settings → Developer options → Wireless debugging → Pair device with QR code** and scan the QR code in your terminal.
3. **Automatic Handshake** — `pns` listens via mDNS, pairs, resolves the active connection port, launches `scrcpy` detached, and returns your prompt right away.

---

## Requirements & Troubleshooting

- **OS:** Linux (`Debian`, `Ubuntu`, `Fedora`, `Arch`, `Manjaro`, `openSUSE`)
- **Phone:** Android 11+ for Wireless Debugging QR pairing (USB debugging works on any Android version)
- **Network:** Both your Linux machine and Android device must be on the same Wi-Fi network

<details>
<summary>Troubleshooting mDNS discovery</summary>

- **Firewall blocking mDNS:** Allow UDP port `5353` (mDNS) on your local network interface (e.g., `sudo ufw allow 5353/udp`).
- **Avahi daemon inactive:** Ensure Avahi is running:
  ```bash
  sudo systemctl enable --now avahi-daemon
  ```
- **Unauthorized USB device:** If `pns` warns that a device is `unauthorized`, unlock your phone screen and tap **Allow USB debugging**.

</details>

---

## License

Released under the [MIT License](./LICENSE).
