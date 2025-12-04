"use client";

import { useState, useEffect, useRef } from "react";
import { tracks } from "@/data/tracks";
import { Button } from "@/components/ui/8bit/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/8bit/card";
import { Slider } from "@/components/ui/8bit/slider";
import { ScrollArea } from "@/components/ui/8bit/scroll-area";
import { Visualizer } from "./Visualizer";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from "lucide-react";
import { cn } from "@/lib/utils";

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const currentTrack = tracks[currentTrackIndex];

  // Initialize Audio Context
  const initializeAudioContext = () => {
    if (audioContextRef.current) return;

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    const audio = audioRef.current;

    if (!audio) return;

    if (!sourceRef.current) {
        const source = ctx.createMediaElementSource(audio);
        sourceRef.current = source;
        const analyserNode = ctx.createAnalyser();
        analyserNode.fftSize = 256;
        source.connect(analyserNode);
        analyserNode.connect(ctx.destination);
        setAnalyser(analyserNode);
    }

    audioContextRef.current = ctx;
  };

  // Handle Play/Pause Toggle
  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioContextRef.current) {
      initializeAudioContext();
    }

    if (audioContextRef.current?.state === "suspended") {
      await audioContextRef.current.resume();
    }

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error("Playback failed", error);
      }
    } else {
      audio.pause();
    }
  };

  // Sync state with audio events (Fixes pause/play state issues)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => handleNext();

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  // Handle Volume
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Auto-play when track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset state for new track
    setCurrentTime(0);

    // If we were playing, or if we want auto-play on track change
    // We'll check if the user has interacted by checking audio context state or a flag
    // For now, let's just try to play if it was playing
    if (isPlaying) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Auto-play prevented:", error);
                setIsPlaying(false);
            });
        }
    }
  }, [currentTrackIndex]);


  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
    setIsMuted(value[0] === 0);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Main Player Area */}
      <div className="lg:col-span-7 space-y-6">
        <Card className="w-full border-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                     <Music className="w-5 h-5 animate-pulse" />
                     <span className="text-xs font-mono text-muted-foreground">STEREO SOUND</span>
                 </div>
                 <div className="flex gap-1">
                     <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                     <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse delay-75" />
                     <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse delay-150" />
                 </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Cover Art & Visualizer */}
            <div className="relative aspect-video bg-black border-4 border-gray-800 rounded-sm overflow-hidden group shadow-inner">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-60 transition-transform duration-[10s] ease-linear"
                style={{
                    backgroundImage: `url(${currentTrack.cover})`,
                    transform: isPlaying ? 'scale(1.1)' : 'scale(1)',
                }}
              />
              {/* Overlay Scanlines */}
              <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none" />

               <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                  {!isPlaying && (
                      <div className="bg-black/70 p-4 border-2 border-white text-white font-bold tracking-widest animate-bounce">
                          PAUSED
                      </div>
                  )}
               </div>

               <div className="absolute inset-0 flex items-end justify-center pb-0 z-20 mix-blend-screen">
                  <Visualizer analyser={analyser} isPlaying={isPlaying} />
               </div>
            </div>

            <div className="space-y-1 text-center">
                <h2 className="text-2xl md:text-3xl font-bold truncate leading-tight tracking-tighter">
                  {currentTrack.title}
                </h2>
                <p className="text-muted-foreground text-sm md:text-base pixel-text uppercase tracking-widest">
                  {currentTrack.artist}
                </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2 bg-secondary/50 p-4 border-2 border-dashed border-muted-foreground/30">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <Slider
                value={[currentTime]}
                max={duration || 100}
                step={1}
                onValueChange={handleSeek}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Controls */}
            <div className="flex justify-center items-center gap-6 md:gap-8 pt-2">
              <Button variant="outline" size="icon" onClick={handlePrev} className="h-12 w-12 border-2 hover:scale-105 active:scale-95 transition-transform">
                <SkipBack className="h-5 w-5" />
              </Button>

              <Button
                variant="default"
                size="icon"
                className="h-20 w-20 border-b-8 border-r-8 border-black/20 active:border-b-0 active:border-r-0 active:translate-y-2 active:translate-x-2 transition-all"
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8 fill-current" />
                ) : (
                  <Play className="h-8 w-8 pl-1 fill-current" />
                )}
              </Button>

              <Button variant="outline" size="icon" onClick={handleNext} className="h-12 w-12 border-2 hover:scale-105 active:scale-95 transition-transform">
                <SkipForward className="h-5 w-5" />
              </Button>
            </div>

             {/* Volume */}
             <div className="flex items-center gap-3 max-w-[240px] mx-auto pt-4 border-t-2 border-dashed border-muted-foreground/20 mt-4">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMuted(!isMuted)}
                    className="h-8 w-8"
                >
                    {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="flex-1"
                />
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Playlist */}
      <div className="lg:col-span-5 h-full">
        <Card className="h-full max-h-[700px] flex flex-col border-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] bg-card">
            <CardHeader className="border-b-4 border-muted bg-muted/20">
                <CardTitle className="flex items-center gap-2">
                    <span>TRACK LIST</span>
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-none">
                        {tracks.length}
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-[500px] w-full">
                    <div className="divide-y-2 divide-dashed divide-muted">
                        {tracks.map((track, index) => (
                            <div
                                key={track.id}
                                onClick={() => {
                                    setCurrentTrackIndex(index);
                                    // We let the useEffect handle the playing part, but we might need to setPlaying true here to indicate intent
                                    setIsPlaying(true);
                                }}
                                className={cn(
                                    "cursor-pointer p-4 transition-all hover:bg-accent/50 flex items-center gap-4 group",
                                    currentTrackIndex === index && "bg-accent text-accent-foreground"
                                )}
                            >
                                <div className="relative h-12 w-12 flex-shrink-0 border-2 border-foreground">
                                    <img src={track.cover} alt={track.title} className="h-full w-full object-cover" />
                                    {currentTrackIndex === index && isPlaying && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                            <div className="w-2 h-2 bg-white animate-pulse" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className={cn(
                                        "font-bold text-sm truncate group-hover:translate-x-1 transition-transform",
                                        currentTrackIndex === index && "text-primary"
                                    )}>
                                        {track.title}
                                    </div>
                                    <div className="text-xs text-muted-foreground truncate uppercase tracking-wide">
                                        {track.artist}
                                    </div>
                                </div>
                                {currentTrackIndex === index && (
                                    <div className="text-[10px] font-mono text-primary animate-pulse">
                                        PLAYING
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
            <CardFooter className="border-t-4 border-muted bg-muted/20 p-4">
                 <div className="w-full text-center text-[10px] text-muted-foreground font-mono">
                    ALL RIGHTS RESERVED © 2024
                 </div>
            </CardFooter>
        </Card>
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.src}
        crossOrigin="anonymous"
      />
    </div>
  );
}
