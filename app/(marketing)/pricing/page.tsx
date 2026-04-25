"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  CheckCircle2,
  ArrowRight,
  Zap,
} from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: 29,
    description: "For single-location businesses just getting started with compliance.",
    features: [
      "1 business location",
      "Personalised compliance checklist",
      "Email deadline alerts (90/60/30/14/7/1 day)",
      "500MB secure document storage",
      "Live compliance score",
      "Up to 3 team members",
      "Email support",
    ],
    limitations: [
      "No employee certification tracker",
      "No audit export",
      "No API access",
    ],
    popular: false,
  },
  {
    name: "Business",
    price: 79,
    description: "For growing operators managing multiple locations and employees.",
    features: [
      "Up to 5 locations",
      "Everything in Starter, plus:",
      "Employee certification tracking",
      "5GB document storage",
      "Audit export (ZIP + CSV manifest)",
      "Up to 15 team members",
      "Priority email support",
      "Multi-location dashboard",
    ],
    limitations: ["No API access", "No webhook integrations"],
    popular: true,
  },
  {
    name: "Professional",
    price: 149,
    description: "For enterprises and compliance consultants with advanced needs.",
    features: [
      "Unlimited locations",
      "Everything in Business, plus:",
      "20GB document storage",
      "REST API access",
      "Webhook integrations",
      "Unlimited team members",
      "API key management",
      "Dedicated support",
    ],
    limitations: [],
    popular: false,
  },
];

const comparisonRows = [
  { feature: "Locations", starter: "1", business: "Up to 5", professional: "Unlimited" },
  { feature: "Document storage", starter: "500MB", business: "5GB", professional: "20GB" },
  { feature: "Team members", starter: "3", business: "15", professional: "Unlimited" },
  { feature: "Compliance checklist", starter: "✓", business: "✓", professional: "✓" },
  { feature: "Email alerts", starter: "✓", business: "✓", professional: "✓" },
  { feature: "Compliance score", starter: "✓", business: "✓", professional: "✓" },
  { feature: "Document vault", starter: "✓", business: "✓", professional: "✓" },
  { feature: "Employee tracker", starter: "—", business: "✓", professional: "✓" },
  { feature: "Audit export", starter: "—", business: "✓", professional: "✓" },
  { feature: "API access", starter: "—", business: "—", professional: "✓" },
  { feature: "Webhooks", starter: "—", business: "—", professional: "✓" },
  { feature: "Support", starter: "Email", business: "Priority", professional: "Dedicated" },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">RegularIQ</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="/pricing" className="text-sm font-medium text-brand-600">Pricing</Link>
              <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</Link>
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
          <Badge variant="secondary" className="mb-4 text-brand-700 bg-brand-50">
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            14-day free trial · No credit card required
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
            Choose the plan that fits your business
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            All plans include our core compliance features. Upgrade as you grow.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-24 -mt-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
                  plan.popular ? "border-2 border-brand-600 shadow-lg md:scale-105" : "border-gray-200 hover:-translate-y-1"
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-brand-600 text-white text-center text-xs font-semibold py-1.5">
                    MOST POPULAR
                  </div>
                )}
                <CardContent className={`p-8 ${plan.popular ? "pt-12" : ""}`}>
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-extrabold text-gray-900">${plan.price}</span>
                    <span className="text-gray-500">/month</span>
                  </div>
                  <Link href="/signup" className="block mt-6">
                    <Button className={`w-full h-11 ${plan.popular ? "bg-brand-600 hover:bg-brand-700 text-white" : ""}`} variant={plan.popular ? "default" : "outline"}>
                      Start Free Trial <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <div className="mt-8">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">What&apos;s included</p>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {plan.limitations.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Not included</p>
                      <ul className="space-y-2">
                        {plan.limitations.map((item) => (
                          <li key={item} className="text-sm text-gray-400">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">Full feature comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full" id="pricing-comparison-table">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 pr-4 text-sm font-semibold text-gray-700">Feature</th>
                  <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">Starter</th>
                  <th className="text-center py-4 px-4 text-sm font-semibold text-brand-700 bg-brand-50/50 rounded-t-lg">Business</th>
                  <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">Professional</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="border-b border-gray-100">
                    <td className="py-3 pr-4 text-sm text-gray-600">{row.feature}</td>
                    <td className="py-3 px-4 text-sm text-center text-gray-600">{row.starter}</td>
                    <td className="py-3 px-4 text-sm text-center text-gray-900 font-medium bg-brand-50/30">{row.business}</td>
                    <td className="py-3 px-4 text-sm text-center text-gray-600">{row.professional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">© 2025 RegularIQ. All rights reserved.</p>
          <p className="text-xs text-gray-600 mt-2">Disclaimer: RegularIQ provides compliance guidance only and does not constitute legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
