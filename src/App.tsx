/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';
import { DUMMY_TRACKS } from './constants';

export default function App() {
  return (
    <div className="h-screen w-full p-6 grid grid-cols-[280px_1fr] grid-rows-[80px_1fr_100px] gap-4">
      {/* Header Area */}
      <header className="col-span-2 glass-panel flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <div className="w-32 h-8 bg-gradient-to-r from-[#ff00ff] via-[#a855f7] to-[#00f2ff] rounded-sm" />
        </div>
        <div className="flex items-center gap-8">
          <div className="bg-black/40 px-6 py-2 rounded-full border border-cyan-500/50 shadow-[0_0_15px_rgba(0,242,255,0.2)] font-mono text-xl tracking-wider">
            SCORE: <span id="header-score" className="text-white">0000</span>
          </div>
          <div className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold">
            Level: Synth-Drifter
          </div>
        </div>
      </header>

      {/* Sidebar Music List */}
      <aside className="glass-panel p-6 flex flex-col gap-6 overflow-hidden">
        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">
          UP NEXT
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
          {DUMMY_TRACKS.map((track, i) => (
            <div 
              key={track.id} 
              className={`flex items-center gap-4 p-4 rounded-xl transition-all cursor-pointer ${i === 0 ? 'bg-cyan-500/10 border border-cyan-500/30' : 'bg-white/5 hover:bg-white/10'}`}
            >
              <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-[10px] text-white/40 font-bold">
                0{i + 1}
              </div>
              <div className="flex flex-col overflow-hidden">
                <div className="text-sm font-bold truncate text-white">{track.title}</div>
                <div className="text-xs text-white/40 truncate">{track.artist}</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-auto pt-6 border-t border-white/5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold mb-4">
            CONTROLS
          </div>
          <div className="text-[11px] text-white/40 leading-relaxed font-mono space-y-1">
            <p>[W,A,S,D] to Navigate</p>
            <p>[SPACE] to Pause Game</p>
            <p>[M] to Mute Tracks</p>
          </div>
        </div>
      </aside>

      {/* Main Game Area */}
      <main className="glass-panel flex items-center justify-center relative overflow-hidden">
        <SnakeGame />
      </main>

      {/* Footer Player Controls */}
      <footer className="col-span-2 glass-panel overflow-hidden">
        <MusicPlayer />
      </footer>
    </div>
  );
}


