"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import PublicNavbar, {
  type PublicUserData,
  hasActiveTrialOrSubscription,
} from "@/components/layout/PublicNavbar";
import {
  Shield,
  Clock,
  FileText,
  Bell,
  CheckCircle2,
  ArrowRight,
  Zap,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Users,
  Building2,
  LayoutDashboard,
} from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Personalised Compliance Checklist",
    description:
      "Answer a few questions about your business and get an instant, tailored list of every regulation that applies to you — in plain English.",
  },
  {
    icon: Clock,
    title: "Automated Deadline Alerts",
    description:
      "Never miss a renewal again. Get email alerts 90, 60, 30, 14, 7, and 1 day before any licence or certificate expires.",
  },
  {
    icon: FileText,
    title: "Document Vault",
    description:
      "Upload and organise all your licences, certificates, and permits in one secure location. Link each document to its regulation.",
  },
  {
    icon: BarChart3,
    title: "Live Compliance Score",
    description:
      "See your compliance health at a glance with a real-time score. Know exactly where you stand — and what needs attention.",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Invite managers and staff with role-based access. Delegate document uploads and compliance tasks across your team.",
  },
  {
    icon: Building2,
    title: "Multi-Location Support",
    description:
      "Managing multiple locations? Track compliance for each site independently from a single dashboard.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: 29,
    period: "/month",
    description: "Perfect for single-location businesses",
    features: [
      "1 location",
      "Personalised compliance checklist",
      "Email deadline alerts",
      "500MB document storage",
      "Compliance score tracking",
      "Up to 3 team members",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Business",
    price: 79,
    period: "/month",
    description: "For growing multi-location operators",
    features: [
      "Up to 5 locations",
      "Everything in Starter",
      "Employee certification tracker",
      "5GB document storage",
      "Audit export (ZIP + CSV)",
      "Up to 15 team members",
      "Priority email support",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Professional",
    price: 149,
    period: "/month",
    description: "For enterprises and consultants",
    features: [
      "Unlimited locations",
      "Everything in Business",
      "20GB document storage",
      "API access",
      "Webhook integrations",
      "Unlimited team members",
      "Dedicated support",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

const faqItems = [
  {
    question: "How does RegularIQ know which regulations apply to my business?",
    answer:
      "During our 5-minute onboarding, you answer questions about your business type, location, and operations. Our system cross-references this with our database of federal, state, and local regulations to generate your personalised checklist.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Absolutely. All documents are stored securely and served through authenticated API routes. Only authorised users from your business can access your files. We never share your data with third parties.",
  },
  {
    question: "Can I try before I buy?",
    answer:
      "Yes! All plans start with a 14-day free trial. No credit card required during the trial period. You get full access to all features in your selected plan.",
  },
  {
    question: "What types of businesses do you support?",
    answer:
      "We currently specialise in US-based restaurants and food service businesses. We are expanding to retail, medical clinics, and construction firms. Our regulation database covers federal, state, and local requirements.",
  },
  {
    question: "How do I get reminded about expiring licences?",
    answer:
      "RegularIQ sends automated email alerts at intervals you choose — from 90 days down to 1 day before expiry. You never have to remember a deadline again.",
  },
  {
    question: "Can I manage multiple locations?",
    answer:
      "Yes! Our Business plan supports up to 5 locations, and Professional supports unlimited locations. Each location gets its own compliance checklist and score, and you can view everything from one unified dashboard.",
  },
];

const stats = [
  { value: "$16,000", label: "Average fine per violation" },
  { value: "73%", label: "SMBs fail first inspection" },
  { value: "5 min", label: "Onboarding time" },
  { value: "99.2%", label: "On-time renewal rate" },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [employees, setEmployees] = useState(15);
  const estimatedSavings = employees * 320;

  const [authState, setAuthState] = useState<{
    user: PublicUserData | null;
    loading: boolean;
    isLoggedIn: boolean;
    isPro: boolean;
    hasActiveTrialOrSubscription: boolean;
  }>({
    user: null,
    loading: true,
    isLoggedIn: false,
    isPro: false,
    hasActiveTrialOrSubscription: false,
  });

  const handleAuthStateChange = useCallback((nextState: typeof authState) => {
    setAuthState(nextState);
  }, []);

  const isLoggedIn = authState.isLoggedIn;
  const hideTrialAndPricing = authState.hasActiveTrialOrSubscription;

  const primaryCtaHref = isLoggedIn ? "/dashboard" : "/signup";
  const primaryCtaLabel = isLoggedIn
    ? "Go to My Dashboard"
    : "Get Started Free";

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <PublicNavbar onAuthStateChange={handleAuthStateChange} />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-50/30" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-brand-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-brand-200/30 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge
            variant="secondary"
            className="mb-6 px-4 py-1.5 text-brand-700 bg-brand-50 border-brand-200 font-medium"
          >
            <Zap className="w-3.5 h-3.5 mr-1.5" />
            Now in Beta — Built for US Restaurants
          </Badge>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight max-w-4xl mx-auto leading-[1.1]">
            Never miss a{" "}
            <span className="text-brand-600">compliance deadline</span> again
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            RegularIQ gives small businesses a personalised compliance
            checklist, automated deadline alerts, and a document vault — so you
            can focus on running your business, not chasing paperwork.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={primaryCtaHref}>
              <Button
                size="lg"
                className="h-12 bg-brand-600 px-8 text-base font-semibold text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700"
              >
                {isLoggedIn ? (
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                ) : null}
                {primaryCtaLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>

            {!hideTrialAndPricing && (
              <Link href="/#pricing">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-8 text-base"
                >
                  View Pricing
                </Button>
              </Link>
            )}
          </div>

          {!hideTrialAndPricing && (
            <p className="mt-4 text-sm text-gray-500">
              No credit card required · 14-day free trial · Cancel anytime
            </p>
          )}

          {hideTrialAndPricing && (
            <p className="mt-4 text-sm font-medium text-brand-700">
              Your workspace is active. Continue from your dashboard.
            </p>
          )}
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="secondary"
              className="mb-4 text-brand-700 bg-brand-50"
            >
              Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Everything you need to stay compliant
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              From personalised checklists to automated alerts — RegularIQ
              handles the complexity so you don&apos;t have to.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-gray-200"
              >
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-100 transition-colors">
                    <feature.icon className="w-6 h-6 text-brand-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="secondary"
              className="mb-4 text-brand-700 bg-brand-50"
            >
              How It Works
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Up and running in 5 minutes
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                step: "01",
                title: "Tell us about your business",
                description:
                  "Answer 10 simple questions about your business type, location, and operations during our quick onboarding wizard.",
                icon: Building2,
              },
              {
                step: "02",
                title: "Get your personalised checklist",
                description:
                  "We instantly generate a comprehensive list of every federal, state, and local regulation that applies to your specific business.",
                icon: CheckCircle2,
              },
              {
                step: "03",
                title: "Stay compliant automatically",
                description:
                  "Upload your documents, track deadlines, and receive automatic email alerts before anything expires.",
                icon: Bell,
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-brand-600/25">
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-sm font-bold text-brand-600 mb-2">
                  STEP {item.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Savings Calculator */}
      <section className="py-24 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge
            variant="secondary"
            className="mb-4 bg-white/10 text-white border-white/20"
          >
            <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
            Savings Calculator
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            How much could you save?
          </h2>
          <p className="text-gray-400 mb-12 max-w-lg mx-auto">
            Compliance violations cost the average restaurant $16,000 per
            incident. See how RegularIQ protects your business.
          </p>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <label
              htmlFor="employee-slider"
              className="block text-sm font-medium text-gray-300 mb-4"
            >
              Number of employees:{" "}
              <span className="text-white font-bold text-lg">{employees}</span>
            </label>
            <input
              id="employee-slider"
              type="range"
              min="1"
              max="100"
              value={employees}
              onChange={(e) => setEmployees(Number(e.target.value))}
              className="w-full max-w-md h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="mt-8">
              <div className="text-5xl font-extrabold text-brand-400">
                ${estimatedSavings.toLocaleString()}
              </div>
              <div className="text-gray-400 mt-2">
                Estimated annual savings from avoided fines
              </div>
            </div>
          </div>
        </div>
      </section>

      {!hideTrialAndPricing && (
        <>
          {/* Pricing */}
          <section id="pricing" className="bg-gray-50 py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-16 text-center">
                <Badge
                  variant="secondary"
                  className="mb-4 bg-brand-50 text-brand-700"
                >
                  Pricing
                </Badge>
                <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                  Simple, transparent pricing
                </h2>
                <p className="mt-4 text-lg text-gray-600">
                  Start free for 14 days. No credit card required.
                </p>
              </div>
              <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
                {pricingPlans.map((plan) => (
                  <Card
                    key={plan.name}
                    className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
                      plan.popular
                        ? "scale-105 border-2 border-brand-600 shadow-lg"
                        : "border-gray-200 hover:-translate-y-1"
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute left-0 right-0 top-0 bg-brand-600 py-1.5 text-center text-xs font-semibold text-white">
                        MOST POPULAR
                      </div>
                    )}
                    <CardContent
                      className={`p-8 ${plan.popular ? "pt-12" : ""}`}
                    >
                      <h3 className="text-lg font-semibold text-gray-900">
                        {plan.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {plan.description}
                      </p>
                      <div className="mt-6 flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-gray-900">
                          ${plan.price}
                        </span>
                        <span className="text-gray-500">{plan.period}</span>
                      </div>
                      <Link
                        href={isLoggedIn ? "/dashboard" : "/signup"}
                        className="mt-6 block"
                      >
                        <Button
                          className={`w-full ${
                            plan.popular
                              ? "bg-brand-600 text-white hover:bg-brand-700"
                              : ""
                          }`}
                          variant={plan.popular ? "default" : "outline"}
                        >
                          {isLoggedIn ? "Go to Dashboard" : plan.cta}
                        </Button>
                      </Link>
                      <ul className="mt-8 space-y-3">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-3">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-success-600" />
                            <span className="text-sm text-gray-600">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* FAQ */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="secondary"
              className="mb-4 text-brand-700 bg-brand-50"
            >
              FAQ
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                  aria-expanded={openFaq === index}
                  id={`faq-button-${index}`}
                >
                  <span className="font-medium text-gray-900">
                    {item.question}
                  </span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5 text-gray-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-brand-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Ready to simplify your compliance?
          </h2>
          <p className="mt-4 text-lg text-brand-100 max-w-2xl mx-auto">
            Join hundreds of business owners who save time and money with
            RegularIQ. Set up in under 5 minutes.
          </p>
          <div className="mt-10">
            <Link href={primaryCtaHref}>
              <Button
                size="lg"
                className="h-12 bg-white px-8 text-base font-semibold text-brand-700 hover:bg-gray-100"
              >
                {isLoggedIn ? "Go to My Dashboard" : "Start Your Free Trial"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">RegularIQ</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Compliance management built for small businesses. Stay
                compliant, avoid fines, focus on growth.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2.5">
                {!hideTrialAndPricing && (
                  <li>
                    <Link
                      href="/#pricing"
                      className="text-sm text-gray-400 transition-colors hover:text-white"
                    >
                      Pricing
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    href="/#features"
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    href="/about"
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <span className="text-sm text-gray-400">Careers</span>
                </li>
                <li>
                  <span className="text-sm text-gray-400">Contact</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2.5">
                <li>
                  <span className="text-sm text-gray-400">
                    Terms of Service
                  </span>
                </li>
                <li>
                  <span className="text-sm text-gray-400">Privacy Policy</span>
                </li>
                <li>
                  <span className="text-sm text-gray-400">Disclaimer</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © 2025 RegularIQ. All rights reserved.
            </p>
            <p className="text-xs text-gray-600">
              Disclaimer: RegularIQ provides compliance guidance only and does
              not constitute legal advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
