import { MusicPlayer } from "@/components/MusicPlayer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-5">
          <div className="w-full h-full"
               style={{
                   backgroundImage: `radial-gradient(#000 1px, transparent 1px)`,
                   backgroundSize: '20px 20px'
               }}
          />
      </div>

      {/* Scanline Overlay */}
      <div className="absolute inset-0 z-50 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))]" style={{backgroundSize: "100% 2px, 3px 100%"}} />

      <div className="w-full max-w-7xl space-y-8 relative z-10">
        <header className="text-center space-y-4 mb-10">
          <h1 className="text-4xl md:text-6xl font-bold text-primary tracking-widest retro-shadow animate-pulse">
            RETRO PLAYER
          </h1>
          <div className="flex justify-center items-center gap-4 text-xs md:text-sm text-muted-foreground uppercase tracking-[0.3em]">
            <span>HI-FI STEREO</span>
            <span className="w-2 h-2 bg-current rounded-full" />
            <span>8-BIT AUDIO</span>
          </div>
        </header>

        <MusicPlayer />

        <footer className="mt-16 text-center space-y-2">
           <p className="text-xs text-muted-foreground animate-bounce">PRESS START TO PLAY</p>
           <p className="text-[10px] text-muted-foreground/50">MADE WITH 8-BIT LOVE</p>
        </footer>
      </div>
    </main>
  );
}
