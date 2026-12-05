import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import TerminalSimulator, { type CliCommand } from './components/TerminalSimulator';

const INSTALL_COMMAND =
  'curl -sSL https://raw.githubusercontent.com/<YOUR_USERNAME>/pns/main/install.sh | bash';

const COMMAND_ROWS: Array<{
  command: CliCommand;
  summary: string;
  behavior: string;
}> = [
  {
    command: 'pns',
    summary: 'Smart connect & mirror',
    behavior:
      'Checks connected USB or Wi-Fi adb devices. If none are found, displays a centered QR code, auto-discovers ports via mDNS, pairs, connects, and launches scrcpy in the background.',
  },
  {
    command: 'pns -f',
    summary: 'Fullscreen mirroring',
    behavior:
      'Performs the same smart USB/QR connection flow and launches scrcpy --fullscreen detached in the background.',
  },
  {
    command: 'pns status',
    summary: 'Device & session check',
    behavior:
      'Shows connected Android devices (USB or Wi-Fi) with model names and reports whether scrcpy is running in the background.',
  },
  {
    command: 'pns stop',
    summary: 'Stop mirroring cleanly',
    behavior:
      'Terminates any running background scrcpy process and optionally disconnects wireless adb devices (-d / --disconnect).',
  },
  {
    command: 'pns help',
    summary: 'Terminal usage guide',
    behavior:
      'Prints the formatted CLI reference and quick Android Wireless Debugging instructions (-h, --help).',
  },
];

export default function App() {
  const [activeCommand, setActiveCommand] = useState<CliCommand>('pns');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const previewCommand = (cmd: CliCommand) => {
    setActiveCommand(cmd);
    const el = document.getElementById('demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#F5F5F7] selection:bg-blue-600/40 selection:text-white">
      {/* Top Bar Contract: Brand wordmark — 4 nav links — 1 primary CTA */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#"
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            pns
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-400">
            <a
              href="#install"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Install
            </a>
            <a
              href="#demo"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Demo
            </a>
            <a
              href="#commands"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Commands
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          <button
            type="button"
            onClick={() => handleCopy('header')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-white hover:bg-neutral-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {copiedId === 'header' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Install
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        {/* Centered Apple-style Hero with Animated Red/Blue/Yellow Glowing Install Box */}
        <section id="install" className="pt-16 pb-14 lg:pt-24 lg:pb-18 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <p className="text-xs font-medium text-neutral-400 tracking-wide">
              Linux CLI · Pure Bash · Instant QR Pairing via adb & scrcpy
            </p>

            <h1
              className="font-bold tracking-tight text-white leading-[1.05] mx-auto"
              style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', textWrap: 'balance' }}
            >
              Phone Screen, effortless in one scan.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#A1A1A6] max-w-2xl mx-auto">
              Connect and mirror your Android screen on Linux without typing IP addresses or port
              numbers. Run <code className="font-mono text-white">pns</code>, scan the centered QR
              code, and get back to your terminal.
            </p>
          </motion.div>

          {/* Centered Install Box with Smooth Gemini Red / Blue / Yellow Moving Glow */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 max-w-2xl mx-auto"
          >
            <div className="relative group rounded-2xl p-[1.5px] overflow-hidden">
              {/* Soft Ambient Outer Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 opacity-45 blur-2xl gemini-border-ring"
              />
              {/* Crisp Animated Border Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[120%] gemini-border-ring"
              />

              {/* Inner Obsidian Surface */}
              <div className="relative rounded-[14.5px] bg-[#0B0C10] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 text-left">
                  <span className="font-mono text-xs text-neutral-500 select-none shrink-0">$</span>
                  <code className="font-mono text-xs sm:text-[13px] text-neutral-100 truncate select-all">
                    {INSTALL_COMMAND}
                  </code>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('hero')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  {copiedId === 'hero' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Command
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="mt-4 text-xs text-neutral-500">
              Auto-installs <span className="text-neutral-300 font-mono">adb</span>,{' '}
              <span className="text-neutral-300 font-mono">scrcpy</span>,{' '}
              <span className="text-neutral-300 font-mono">qrencode</span>, and{' '}
              <span className="text-neutral-300 font-mono">avahi-utils</span> on Debian, Ubuntu,
              Fedora, Arch, and openSUSE.
            </p>
          </motion.div>
        </section>

        {/* Animated Terminal Snapshots & Tool in Action */}
        <section id="demo" className="pb-20 border-b border-white/10">
          <TerminalSimulator activeCommand={activeCommand} onSelectCommand={setActiveCommand} />
        </section>

        {/* Commands Table */}
        <section id="commands" className="py-20 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Commands
              </h2>
              <p className="text-sm text-[#A1A1A6] mt-1.5">
                Clean defaults, zero configuration files, and instant background execution.
              </p>
            </div>
            <span className="text-xs text-neutral-500">
              Select any command to preview it in the terminal above
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#09090B] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-xs font-semibold text-neutral-400">
                    <th className="py-3.5 px-5 w-36">Command</th>
                    <th className="py-3.5 px-5 w-52">Action</th>
                    <th className="py-3.5 px-5">What happens</th>
                    <th className="py-3.5 px-5 w-28 text-right">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {COMMAND_ROWS.map((row) => {
                    const isSelected = activeCommand === row.command;
                    return (
                      <tr
                        key={row.command}
                        className={`transition-colors ${
                          isSelected ? 'bg-blue-500/10' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-4 px-5 font-mono text-xs font-semibold text-white whitespace-nowrap">
                          {row.command}
                        </td>
                        <td className="py-4 px-5 font-medium text-neutral-200 whitespace-nowrap">
                          {row.summary}
                        </td>
                        <td className="py-4 px-5 text-[#A1A1A6] leading-relaxed">{row.behavior}</td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => previewCommand(row.command)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-white/10 text-neutral-200 hover:bg-white/20'
                            }`}
                          >
                            {isSelected ? 'Showing' : 'Preview'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              How it works
            </h2>
            <p className="text-sm text-[#A1A1A6] mt-1.5">
              Three steps from a fresh Linux terminal to wireless mirroring.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-6 space-y-3">
              <p className="text-xs font-mono font-semibold text-blue-400 tabular-nums">01</p>
              <h3 className="text-base font-semibold text-white">Run pns in your terminal</h3>
              <p className="text-sm text-[#A1A1A6] leading-relaxed">
                If your phone is already plugged in via USB or connected over Wi-Fi,{' '}
                <code className="font-mono text-white">scrcpy</code> opens right away. Otherwise, a
                centered QR code appears automatically.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-6 space-y-3">
              <p className="text-xs font-mono font-semibold text-amber-400 tabular-nums">02</p>
              <h3 className="text-base font-semibold text-white">Scan on your Android phone</h3>
              <p className="text-sm text-[#A1A1A6] leading-relaxed">
                Open <span className="text-white">Developer Options</span> →{' '}
                <span className="text-white">Wireless Debugging</span> →{' '}
                <span className="text-white">Pair device with QR code</span> and point your camera
                at the terminal.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-6 space-y-3">
              <p className="text-xs font-mono font-semibold text-red-400 tabular-nums">03</p>
              <h3 className="text-base font-semibold text-white">Automatic pairing & mirroring</h3>
              <p className="text-sm text-[#A1A1A6] leading-relaxed">
                mDNS discovers your pairing and connection ports without manual typing, connects
                over <code className="font-mono text-white">adb</code>, and launches{' '}
                <code className="font-mono text-white">scrcpy</code> detached so your prompt stays
                free.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>pns — Phone Screen for Linux</span>
          <span>MIT License · adb · scrcpy · qrencode</span>
        </div>
      </footer>
    </div>
  );
}
