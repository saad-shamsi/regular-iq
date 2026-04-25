import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Clock, ArrowRight } from "lucide-react";

const blogPosts = [
  {
    slug: "top-10-compliance-mistakes",
    title: "Top 10 Compliance Mistakes That Cost Restaurants Thousands",
    excerpt: "From expired liquor licences to missing fire extinguisher inspections — these are the most common (and expensive) compliance failures we see.",
    category: "Compliance Tips",
    date: "March 15, 2025",
    readTime: "5 min read",
  },
  {
    slug: "health-inspection-checklist",
    title: "The Ultimate Health Inspection Checklist for 2025",
    excerpt: "Everything you need to know before your next health department visit. A comprehensive guide covering federal and state requirements.",
    category: "Guides",
    date: "March 8, 2025",
    readTime: "8 min read",
  },
  {
    slug: "food-handler-certification-guide",
    title: "Food Handler Certification: State-by-State Requirements",
    excerpt: "Which states require food handler certificates? How often do they need renewal? We break down the requirements across all 50 states.",
    category: "Regulations",
    date: "February 28, 2025",
    readTime: "10 min read",
  },
  {
    slug: "liquor-licence-renewal",
    title: "Don't Let Your Liquor Licence Expire: A Renewal Guide",
    excerpt: "Letting your liquor licence lapse can mean weeks without serving alcohol — and thousands in lost revenue. Here's how to stay on top of renewals.",
    category: "Compliance Tips",
    date: "February 20, 2025",
    readTime: "6 min read",
  },
  {
    slug: "fire-safety-compliance",
    title: "Fire Safety Compliance: What Every Restaurant Owner Must Know",
    excerpt: "Fire extinguishers, hood suppression systems, exit signs — our plain-English guide to fire safety regulations for food service businesses.",
    category: "Regulations",
    date: "February 12, 2025",
    readTime: "7 min read",
  },
  {
    slug: "employee-certification-tracking",
    title: "How to Track Employee Certifications Without Losing Your Mind",
    excerpt: "Managing certifications across a growing team is a nightmare. Learn how automation can save you hours every month.",
    category: "Best Practices",
    date: "February 5, 2025",
    readTime: "4 min read",
  },
];

const categories = ["All", "Compliance Tips", "Guides", "Regulations", "Best Practices"];

export default function BlogPage() {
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
              <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</Link>
              <Link href="/blog" className="text-sm font-medium text-brand-600">Blog</Link>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
              <Link href="/signup"><Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white">Start Free Trial</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-20 pb-12 bg-gradient-to-b from-brand-50/50 to-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">RegularIQ Blog</h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Practical compliance tips, regulation guides, and best practices for small business owners.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="max-w-6xl mx-auto px-4">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {categories.map((cat) => (
              <Badge key={cat} variant={cat === "All" ? "default" : "secondary"} className={`cursor-pointer px-4 py-1.5 ${cat === "All" ? "bg-brand-600 text-white" : "hover:bg-gray-200"}`}>
                {cat}
              </Badge>
            ))}
          </div>

          {/* Posts Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <Card key={post.slug} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-gray-200 overflow-hidden">
                <div className="h-48 bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
                  <Shield className="w-12 h-12 text-brand-400" />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock className="w-3 h-3" /> {post.readTime}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-brand-600 transition-colors line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-3 mb-4">{post.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{post.date}</span>
                    <span className="text-sm text-brand-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                      Read more <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">© 2025 RegularIQ. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
