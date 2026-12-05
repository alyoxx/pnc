import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Maximize2, MonitorSmartphone, Pause, Play, RotateCcw } from 'lucide-react';

export type CliCommand = 'pns' | 'pns -f' | 'pns status' | 'pns stop' | 'pns help';

interface TerminalSimulatorProps {
  activeCommand: CliCommand;
  onSelectCommand: (cmd: CliCommand) => void;
}

const QR_ROWS = [
  '██████████████  ██  ██  ██████████████',
  '██          ██      ██  ██          ██',
  '██  ██████  ██  ██      ██  ██████  ██',
  '██  ██████  ██  ██████  ██  ██████  ██',
  '██  ██████  ██      ██  ██  ██████  ██',
  '██          ██  ██      ██          ██',
  '██████████████  ██  ██  ██████████████',
  '                ██  ██                ',
  '██  ██████  ██████    ██████  ██  ████',
  '    ██  ██      ██  ██    ██      ██  ',
  '██████  ████████    ████  ██████  ████',
  '██      ██  ██  ██████    ██  ██      ',
  '██████████████  ██  ████  ████  ██████',
  '                ██    ██  ██    ██    ',
  '██████████████  ██████  ██  ██  ██████',
  '██          ██  ██  ██      ██████  ██',
  '██  ██████  ██      ██████  ██  ██    ',
  '██  ██████  ██  ██  ██  ██████    ████',
  '██  ██████  ██  ████      ██  ████  ██',
  '██          ██      ████  ██    ██    ',
  '██████████████  ██  ██  ████  ████████',
];

const HELP_BOX = [
  '╭──────────────────────────────────────────────────────────────────────╮',
  '│  pns — Phone Screen   Effortless Android mirroring over USB or Wi-Fi  │',
  '├──────────────────────────────────────────────────────────────────────┤',
  '│                                                                      │',
  '│  USAGE                                                               │',
  '│    pns [command | flags]                                             │',
  '│                                                                      │',
  '│  COMMANDS                                                            │',
  '│    pns              Connect via USB/QR pairing & launch scrcpy       │',
  '│    pns -f           Connect & launch scrcpy in fullscreen mode       │',
  '│    pns status       Show connected devices & mirroring status        │',
  '│    pns stop         Stop background scrcpy (-d drops Wi-Fi adb)      │',
  '│    pns help         Show this help screen (-h, --help)               │',
  '│                                                                      │',
  '│  QUICK WIRELESS SETUP                                                │',
  '│    1. On Android: Settings → Developer options → Wireless debugging  │',
  '│    2. Run pns and tap Pair device with QR code on your phone         │',
  '│    3. Scan the centered QR code — scrcpy opens automatically         │',
  '│                                                                      │',
  '╰──────────────────────────────────────────────────────────────────────╯',
];

function centerLine(text: string, cols: number): string {
  const pad = Math.max(0, Math.floor((cols - text.length) / 2));
  return ' '.repeat(pad) + text;
}

export default function TerminalSimulator({
  activeCommand,
  onSelectCommand,
}: TerminalSimulatorProps) {
  const [termCols, setTermCols] = useState<64 | 80 | 96>(80);
  const [pairStage, setPairStage] = useState<0 | 1 | 2 | 3>(0);
  const [isAutoTour, setIsAutoTour] = useState(true);

  useEffect(() => {
    setPairStage(0);
    if (activeCommand !== 'pns' && activeCommand !== 'pns -f') {
      return;
    }
    const t1 = window.setTimeout(() => setPairStage(1), 950);
    const t2 = window.setTimeout(() => setPairStage(2), 1850);
    const t3 = window.setTimeout(() => setPairStage(3), 2750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [activeCommand]);

  // Auto-cycle snapshots when user hasn't paused auto-tour
  useEffect(() => {
    if (!isAutoTour) return;
    const sequence: CliCommand[] = ['pns', 'pns status', 'pns -f', 'pns stop', 'pns help'];
    const durationMs =
      activeCommand === 'pns' || activeCommand === 'pns -f' ? 5600 : 3400;

    const timer = window.setTimeout(() => {
      const idx = sequence.indexOf(activeCommand);
      const next = sequence[(idx + 1) % sequence.length];
      onSelectCommand(next);
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [activeCommand, isAutoTour, onSelectCommand]);

  const handleManualCommand = (cmd: CliCommand) => {
    setIsAutoTour(false);
    onSelectCommand(cmd);
  };

  const replayPairing = () => {
    setPairStage(0);
    window.setTimeout(() => setPairStage(1), 850);
    window.setTimeout(() => setPairStage(2), 1700);
    window.setTimeout(() => setPairStage(3), 2550);
  };

  const commands: CliCommand[] = ['pns', 'pns -f', 'pns status', 'pns stop', 'pns help'];

  const isMirrorActive =
    ((activeCommand === 'pns' || activeCommand === 'pns -f') && pairStage >= 3) ||
    activeCommand === 'pns status';
  const isFullscreenMirror = activeCommand === 'pns -f' && pairStage >= 3;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Main Terminal Snapshot Window */}
      <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#09090B] text-neutral-100 shadow-2xl overflow-hidden flex flex-col">
        {/* Window Chrome & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#111115]">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {commands.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => handleManualCommand(cmd)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  activeCommand === cmd
                    ? 'bg-white text-black font-semibold'
                    : 'text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {cmd}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(activeCommand === 'pns' || activeCommand === 'pns -f') && (
              <div className="flex items-center gap-0.5 bg-black/60 border border-white/10 rounded-lg p-0.5">
                {([64, 80, 96] as const).map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => {
                      setIsAutoTour(false);
                      setTermCols(cols);
                    }}
                    title={`Simulate terminal width ${cols} columns`}
                    className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded-md transition-colors cursor-pointer ${
                      termCols === cols
                        ? 'bg-white/15 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {cols}c
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsAutoTour((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAutoTour ? (
                <>
                  <Pause className="w-3 h-3" />
                  Pause Demo
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  Auto Demo
                </>
              )}
            </button>

            {(activeCommand === 'pns' || activeCommand === 'pns -f') && (
              <button
                type="button"
                onClick={() => {
                  setIsAutoTour(false);
                  replayPairing();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Replay
              </button>
            )}
          </div>
        </div>

        {/* Terminal Screen */}
        <div className="p-5 sm:p-6 font-mono text-[11px] sm:text-xs leading-[1.45] overflow-x-auto flex-1 min-h-[430px]">
          <div className="text-neutral-400 mb-3">
            <span className="text-emerald-400">linux</span>
            <span className="text-neutral-600">:</span>
            <span className="text-blue-400">~</span>
            <span className="text-neutral-600">$</span>{' '}
            <span className="text-white font-semibold">{activeCommand}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCommand}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {(activeCommand === 'pns' || activeCommand === 'pns -f') && (
                <pre className="whitespace-pre text-neutral-200 select-none">
                  <span className="font-semibold text-white">
                    {centerLine('pns — Wireless Android Pairing', termCols)}
                  </span>
                  {'\n\n'}
                  <span className="text-white leading-[1.15] inline-block">
                    {QR_ROWS.map((row) => centerLine(row, termCols)).join('\n')}
                  </span>
                  {'\n\n'}
                  <span className="text-neutral-400">
                    {centerLine('On your Android phone, open:', termCols)}
                  </span>
                  {'\n'}
                  <span className="text-white font-semibold">
                    {centerLine(
                      'Developer Options  →  Wireless Debugging  →  Pair device with QR code',
                      termCols
                    )}
                  </span>
                  {'\n\n'}
                  <span className="text-sky-400">
                    {centerLine('Waiting for QR scan via mDNS... (Ctrl+C to cancel)', termCols)}
                  </span>
                  {'\n'}
                  {pairStage >= 1 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="block mt-2"
                    >
                      <span className="text-blue-400">●</span> Discovered pairing endpoint{' '}
                      <span className="text-white font-semibold">192.168.1.42:37891</span> —
                      pairing...
                      {'\n'}
                      <span className="text-emerald-400">✔</span> Paired successfully.
                    </motion.span>
                  )}
                  {pairStage >= 2 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="block"
                    >
                      <span className="text-blue-400">●</span> Discovering wireless adb connection
                      port...
                      {'\n'}
                      <span className="text-blue-400">●</span> Connecting to{' '}
                      <span className="text-white font-semibold">192.168.1.42:41235</span>...
                      {'\n'}
                      <span className="text-emerald-400">✔</span> Connected to{' '}
                      <span className="text-white font-semibold">192.168.1.42:41235</span>
                    </motion.span>
                  )}
                  {pairStage >= 3 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="block"
                    >
                      <span className="text-emerald-400">✔</span>{' '}
                      {activeCommand === 'pns -f' ? (
                        <>
                          Mirroring started in{' '}
                          <span className="text-white font-semibold">fullscreen</span> mode
                          (background).
                        </>
                      ) : (
                        <>
                          Mirroring started with{' '}
                          <span className="text-white font-semibold">default settings</span>{' '}
                          (background).
                        </>
                      )}
                      {'\n\n'}
                      <span className="text-emerald-400">linux</span>
                      <span className="text-neutral-600">:</span>
                      <span className="text-blue-400">~</span>
                      <span className="text-neutral-600">$</span>{' '}
                      <span className="inline-block w-2 h-3.5 bg-neutral-200 align-middle" />
                    </motion.span>
                  )}
                </pre>
              )}

              {activeCommand === 'pns status' && (
                <pre className="whitespace-pre text-neutral-200">
                  <span className="text-blue-400">
                    ╭─ pns status ─────────────────────────────────────────────────────────╮
                  </span>
                  {'\n'}
                  <span className="text-blue-400">│</span>  <span className="text-emerald-400">✔</span>{' '}
                  Device: 192.168.1.42:41235         [Wi-Fi] (Pixel_8_Pro)        <span className="text-blue-400">│</span>
                  {'\n'}
                  <span className="text-blue-400">│</span>  <span className="text-emerald-400">✔</span>{' '}
                  scrcpy: Running in background (PID: 14892)                       <span className="text-blue-400">│</span>
                  {'\n'}
                  <span className="text-blue-400">
                    ╰──────────────────────────────────────────────────────────────────────╯
                  </span>
                  {'\n\n'}
                  <span className="text-emerald-400">linux</span>
                  <span className="text-neutral-600">:</span>
                  <span className="text-blue-400">~</span>
                  <span className="text-neutral-600">$</span>{' '}
                  <span className="inline-block w-2 h-3.5 bg-neutral-200 align-middle" />
                </pre>
              )}

              {activeCommand === 'pns stop' && (
                <pre className="whitespace-pre text-neutral-200">
                  <span className="text-emerald-400">✔</span> Stopped background scrcpy session.
                  {'\n'}  Disconnect wireless adb device(s) too? [y/N]: y
                  {'\n'}
                  <span className="text-emerald-400">✔</span> Disconnected wireless adb device(s).
                  {'\n\n'}
                  <span className="text-emerald-400">linux</span>
                  <span className="text-neutral-600">:</span>
                  <span className="text-blue-400">~</span>
                  <span className="text-neutral-600">$</span>{' '}
                  <span className="inline-block w-2 h-3.5 bg-neutral-200 align-middle" />
                </pre>
              )}

              {activeCommand === 'pns help' && (
                <pre className="whitespace-pre text-blue-300">{HELP_BOX.join('\n')}</pre>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Live scrcpy Mirror Output Preview */}
      <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#09090B] p-5 flex flex-col justify-between min-h-[430px]">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-300">
            <MonitorSmartphone className="w-4 h-4 text-neutral-400" />
            <span>scrcpy Window</span>
          </div>
          <span className="text-xs font-mono text-neutral-400">
            {isFullscreenMirror
              ? 'Fullscreen'
              : isMirrorActive
                ? 'Detached'
                : activeCommand === 'pns stop'
                  ? 'Stopped'
                  : 'Waiting'}
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center py-6">
          <AnimatePresence mode="wait">
            {isMirrorActive ? (
              <motion.div
                key={isFullscreenMirror ? 'mirror-full' : 'mirror-window'}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className={`relative rounded-[28px] border border-white/20 bg-gradient-to-b from-[#16181F] to-[#0B0C10] p-3 shadow-2xl ${
                  isFullscreenMirror ? 'w-52 h-[310px]' : 'w-44 h-[290px]'
                }`}
              >
                {/* Phone Top Speaker / Camera */}
                <div className="w-12 h-1.5 rounded-full bg-neutral-700 mx-auto mb-3" />

                {/* Mirrored Android Screen */}
                <div className="h-[calc(100%-24px)] rounded-[18px] bg-[#06070A] border border-white/10 p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                    <span>15:40</span>
                    <span>Wi-Fi</span>
                  </div>

                  <div className="space-y-2.5 my-auto">
                    <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                      <p className="text-[11px] font-semibold text-white">Wireless debugging</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        192.168.1.42:41235
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-9 rounded-lg bg-blue-500/20 border border-blue-400/30" />
                      <div className="h-9 rounded-lg bg-amber-400/20 border border-amber-300/30" />
                      <div className="h-9 rounded-lg bg-red-500/20 border border-red-400/30" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] text-neutral-400">
                    <span>Pixel 8 Pro</span>
                    {isFullscreenMirror && <Maximize2 className="w-3 h-3 text-blue-400" />}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="mirror-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-44 h-[290px] rounded-[28px] border border-dashed border-white/15 bg-white/[0.02] flex flex-col items-center justify-center text-center px-5 gap-2"
              >
                <p className="text-xs font-medium text-neutral-300">
                  {activeCommand === 'pns stop'
                    ? 'Mirror closed cleanly'
                    : activeCommand === 'pns help'
                      ? 'Ready to mirror'
                      : pairStage === 1
                        ? 'Pairing via mDNS...'
                        : pairStage === 2
                          ? 'Connecting adb...'
                          : 'Scan terminal QR'}
                </p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  {activeCommand === 'pns stop'
                    ? 'Background scrcpy process exited.'
                    : 'Window launches detached once adb connects.'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-[11px] text-neutral-500 pt-3 border-t border-white/10">
          Runs detached via <code className="font-mono text-neutral-300">nohup scrcpy &</code> so
          your terminal stays free.
        </p>
      </div>
    </div>
  );
}
