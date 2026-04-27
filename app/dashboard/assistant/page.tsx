"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Loader2, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";

import ChatInterface from "@/components/assistant/ChatInterface";
import { Card, CardContent } from "@/components/ui/card";
import { useRole } from "@/hooks/useRole";

export default function AssistantPage() {
  const { loading, isOwner, isManager } = useRole();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 70,
    damping: 20,
    mass: 0.4,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 70,
    damping: 20,
    mass: 0.4,
  });

  const orbOneX = useTransform(smoothX, [0, 1200], [-20, 28]);
  const orbOneY = useTransform(smoothY, [0, 900], [-18, 24]);
  const orbTwoX = useTransform(smoothX, [0, 1200], [24, -26]);
  const orbTwoY = useTransform(smoothY, [0, 900], [20, -24]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  }

  if (loading) {
    return (
      <div className="relative flex min-h-[calc(100vh-90px)] items-center justify-center overflow-hidden rounded-[2rem] bg-slate-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.22),transparent_38%)]" />
        <div className="relative flex items-center gap-3 rounded-3xl border border-slate-300/60 bg-white/60 px-6 py-4 text-slate-900 shadow-2xl backdrop-blur-2xl">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-700" />
          <span className="text-sm font-semibold">Loading assistant...</span>
        </div>
      </div>
    );
  }

  if (!isOwner && !isManager) {
    return (
      <div className="relative flex min-h-[calc(100vh-90px)] items-center justify-center overflow-hidden rounded-[2rem] bg-slate-50 p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.18),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.16),transparent_38%)]" />

        <Card className="relative z-10 max-w-2xl rounded-[2rem] border-slate-300/60 bg-white/80 text-slate-900 shadow-2xl backdrop-blur-2xl">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-red-500/15 text-red-700 ring-1 ring-red-500/30">
              <LockKeyhole className="h-8 w-8" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight">
              Assistant Access Restricted
            </h1>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              The AI assistant is available to Owner and Manager roles only.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex h-[calc(100vh-80px)] flex-col overflow-hidden rounded-xl bg-slate-50 p-2 text-slate-900 sm:p-3 lg:p-4"
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fafc_0%,#f1f5f9_60%,#e2e8f0_100%)]" />

      <motion.div
        style={{ x: orbOneX, y: orbOneY }}
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.55, 0.8, 0.55],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-28 top-10 h-80 w-80 rounded-full bg-cyan-500/25 blur-3xl"
      />

      <motion.div
        style={{ x: orbTwoX, y: orbTwoY }}
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.45, 0.75, 0.45],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -right-28 top-24 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl"
      />

      <motion.div
        animate={{
          y: [0, -18, 0],
          rotate: [0, 8, 0],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-16 left-1/4 h-32 w-32 rounded-[2rem] border border-slate-300/60 bg-white/40 blur-[0.2px] backdrop-blur-2xl"
      />

      <motion.div
        animate={{
          y: [0, 20, 0],
          rotate: [0, -10, 0],
        }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-1/4 top-28 h-24 w-24 rounded-full border border-cyan-500/20 bg-cyan-500/[0.08] backdrop-blur-2xl"
      />

      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(15,23,42,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,.15)_1px,transparent_1px)] [background-size:42px_42px]" />

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col gap-4 min-h-0">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative shrink-0 overflow-hidden rounded-xl border border-slate-300/60 bg-white/60 p-3 shadow-2xl backdrop-blur-2xl sm:px-4 sm:py-3"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-transparent to-cyan-500/[0.08]" />

          <div className="relative z-10 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-700 shadow-[0_0_30px_rgba(34,211,238,0.12)]">
                <Sparkles className="h-3.5 w-3.5" />
                AI compliance intelligence
              </div>

              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Premium AI Assistant
              </h1>

              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-[15px]">
                Ask compliance questions, review document requirements, upload
                files, and get practical guidance based on your tracked business
                records.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[380px]">
              <div className="rounded-3xl border border-slate-300/60 bg-white/80 p-4 backdrop-blur-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Context</p>
                    <p className="text-sm font-bold text-slate-900">
                      Business-aware
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-300/60 bg-white/80 p-3 backdrop-blur-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-700 ring-1 ring-cyan-500/30">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Mode</p>
                    <p className="text-sm font-bold text-slate-900">
                      Guided actions
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="min-h-0 flex-1"
        >
          <ChatInterface />
        </motion.div>
      </div>
    </div>
  );
}
