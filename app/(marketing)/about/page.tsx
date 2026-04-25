import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Target, Heart, Users, Globe, Lightbulb } from "lucide-react";

const values = [
  { icon: Target, title: "Mission-Driven", description: "We believe every small business deserves affordable access to compliance tools that were previously only available to large enterprises." },
  { icon: Heart, title: "Plain English First", description: "We translate every regulation into language that real business owners understand — no legal jargon, no confusion." },
  { icon: Users, title: "Built for SMBs", description: "Our product is designed specifically for small and medium businesses with 1–50 employees. We understand your needs." },
  { icon: Globe, title: "Comprehensive Coverage", description: "From federal to local regulations — we cover every level of compliance so nothing falls through the cracks." },
  { icon: Lightbulb, title: "AI-Powered Insights", description: "We use Google Gemini AI to enrich our regulation database with plain-English summaries and actionable guidance." },
  { icon: Shield, title: "Security First", description: "Your documents are stored securely and served only through authenticated API routes. Your data never leaves your control." },
];

const team = [
  { name: "Sarah Chen", role: "CEO & Co-Founder", bio: "Former restaurant owner who got tired of compliance nightmares." },
  { name: "Marcus Johnson", role: "CTO & Co-Founder", bio: "Full-stack engineer with 10+ years in SaaS and regulatory tech." },
  { name: "Emily Rodriguez", role: "Head of Compliance", bio: "Licensed compliance consultant who has helped 200+ businesses." },
  { name: "David Kim", role: "Head of Product", bio: "Product designer focused on making complex workflows simple." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center"><Shield className="w-5 h-5 text-white" /></div>
              <span className="text-xl font-bold text-gray-900">RegularIQ</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="/pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link>
              <Link href="/about" className="text-sm font-medium text-brand-600">About</Link>
              <Link href="/blog" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Blog</Link>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
              <Link href="/signup"><Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white">Start Free Trial</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-16 bg-gradient-to-b from-brand-50/50 to-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-4 text-brand-700 bg-brand-50">Our Story</Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">Making compliance simple for every small business</h1>
          <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            RegularIQ was born from a simple frustration: why should small business owners spend hours navigating complex regulations when technology can do it for them?
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-brand-50 rounded-2xl p-8 sm:p-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed text-lg">
              Millions of small businesses lose thousands of dollars annually to avoidable fines, unexpected shutdowns, and missed licence renewals — simply because they have no affordable system that tells them what regulations apply and tracks deadlines automatically. We&apos;re changing that. RegularIQ gives every business owner a personalised compliance roadmap, automated alerts, and a secure document vault — in plain English, at a price they can afford.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">What we believe in</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value) => (
              <Card key={value.title} className="border-gray-200">
                <CardContent className="p-6">
                  <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-4">
                    <value.icon className="w-5 h-5 text-brand-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Meet the team</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member) => (
              <div key={member.name} className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-brand-100 to-brand-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl font-bold text-brand-700">{member.name.split(" ").map((n) => n[0]).join("")}</span>
                </div>
                <h3 className="font-semibold text-gray-900">{member.name}</h3>
                <p className="text-sm text-brand-600 mb-2">{member.role}</p>
                <p className="text-sm text-gray-500">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">© 2025 RegularIQ. All rights reserved.</p>
          <p className="text-xs text-gray-600 mt-2">Disclaimer: RegularIQ provides compliance guidance only and does not constitute legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
