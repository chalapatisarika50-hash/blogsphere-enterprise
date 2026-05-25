import React from 'react';
import { BookOpen, ShieldCheck, Database, Zap, Cpu, Award } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12 pb-16">
      
      {/* Upper header introductions */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-405 rounded-full text-xs font-bold font-mono">
          <span>SYSTEM MANIFEST v2.0</span>
        </div>
        <h1 className="font-sans font-black text-3xl sm:text-4xl text-gray-950 dark:text-white tracking-tight">
          Behind the BlogSphere Engine
        </h1>
        <p className="font-sans text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
          BlogSphere is a modern blogging container ecosystem powered exclusively by file-backed storage arrays and a full-stack REST API.
        </p>
      </div>

      {/* Grid of technical vectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        
        <div className="flex space-x-4">
          <div className="flex-shrink-0 p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-cyan-400 h-fit rounded-xl">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Full-Stack React + Express Routing</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Express.js coordinates the database controller. In developer sessions, a unified Vite middleware serves visual React hot assets, completely preventing CORS boundary collisions.
            </p>
          </div>
        </div>

        <div className="flex space-x-4">
          <div className="flex-shrink-0 p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 h-fit rounded-xl">
            <ShieldCheck className="h-5 w-5 text-rose-555" />
          </div>
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Active Cryptographic Hashes</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Standard user password variables are salted and stored in the database ledger using standard Bcrypt operations, matching strict server-side encryption blueprints.
            </p>
          </div>
        </div>

        <div className="flex space-x-4">
          <div className="flex-shrink-0 p-3 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 h-fit rounded-xl">
            <Database className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Transactional JSON Storage</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              A transactional file-based database ledger acts exactly like standard document stores, packing full support for relational hydration of commenter profiles and view views telemetry.
            </p>
          </div>
        </div>

        <div className="flex space-x-4">
          <div className="flex-shrink-0 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 h-fit rounded-xl">
            <Zap className="h-5 w-5 text-emerald-555" />
          </div>
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Tailwind CSS v4 Styling</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Layouts leverage CSS class variables and fluid responsive breakpoints to deliver eye-safe reading views across desktop displays and handheld phone panels.
            </p>
          </div>
        </div>

      </div>

      {/* Philosophy Callout box */}
      <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/10 p-6 sm:p-8 space-y-3">
        <h3 className="font-sans font-extrabold text-base text-gray-900 dark:text-white flex items-center space-x-1.5">
          <Award className="h-5 w-5 text-indigo-500 animate-pulse" />
          <span>Our Content Philosophy</span>
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          At BlogSphere, we believe that written content operates on balance and focus. Rather than packing margins with noisy ticker systems or synthetic telemetry clocks, our visual panels offer clean negative space and typography, giving written sentences the center stage.
        </p>
      </div>

    </div>
  );
}
