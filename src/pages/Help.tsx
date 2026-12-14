import { useState } from "react";
import { 
  Search, 
  Shield, 
  MessageSquare, 
  Mail, 
  Phone, 
  MapPin, 
  ChevronDown, 
  ChevronUp,
  LifeBuoy,
  BookOpen,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQS: FAQItem[] = [
  {
    id: "1",
    question: "How do I report a found ID?",
    answer: "Go to 'Report Found ID' from the homepage or navigation menu. Upload clear photos of both the front and back of the ID. Our AI will automatically scan and extract information. Fill in any missing details and submit. The owner can then search for it using their details.",
    category: "Reporting"
  },
  {
    id: "2",
    question: "What types of IDs can I report?",
    answer: "You can report National IDs, Driver's Licenses, Passports, Student IDs, Work IDs, and Other official identification documents.",
    category: "Reporting"
  },
  {
    id: "3",
    question: "How does the AI scanning work?",
    answer: "Our AI uses Google Gemini to analyze the uploaded ID photos. It extracts text information (name, ID number, type, date of birth, etc.) and creates a facial description for verification purposes. The process takes just a few seconds.",
    category: "Technology"
  },
  {
    id: "4",
    question: "How do I search for my lost ID?",
    answer: "Go to 'Search for My ID' and enter your details (name, ID number, type, or location found). Results show masked information for privacy. If you find a match, you can request verification by taking a selfie and providing your credentials.",
    category: "Searching"
  },
  {
    id: "5",
    question: "How does face verification work?",
    answer: "When you request verification, you take a selfie. Our AI compares your selfie with the photo on the ID using facial recognition. It provides a confidence score (high/medium/low) and reasoning. The finder reviews this along with your credentials to approve or reject the request.",
    category: "Verification"
  },
  {
    id: "6",
    question: "What happens after I request verification?",
    answer: "The finder receives a notification and reviews your selfie match results and credentials. They can approve (giving you access to contact info and location) or reject with a reason. You'll be notified of their decision.",
    category: "Verification"
  },
  {
    id: "7",
    question: "Is my personal information secure?",
    answer: "Yes. We use Supabase with Row Level Security. Your ID photos are stored with signed URLs (5-minute expiry). Search results show masked information (names partially hidden, ID numbers partially hidden). Only verified owners get full details after approval.",
    category: "Security"
  },
  {
    id: "8",
    question: "What if I don't have a photo of the ID?",
    answer: "You can still report a found ID without photos by filling in the details manually. However, photos significantly increase the chances of the owner finding and verifying their ID.",
    category: "Reporting"
  },
  {
    id: "9",
    question: "How long does verification take?",
    answer: "The finder has 7 days to respond to verification requests. Most requests are resolved within 24-48 hours. You'll receive email notifications at each step.",
    category: "Verification"
  },
  {
    id: "10",
    question: "Can I report an ID anonymously?",
    answer: "No, you need to create an account to report a found ID. This ensures accountability and allows the owner to contact you through our secure platform after verification.",
    category: "Account"
  },
];

const CATEGORIES = [
  "All",
  "Reporting",
  "Searching",
  "Verification",
  "Technology",
  "Security",
  "Account",
];

const Help = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const filteredFaqs = FAQS.filter((faq) => {
    const matchesCategory = activeCategory === "All" || faq.category === activeCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleFaq = (id: string) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <LifeBuoy className="w-5 h-5 text-primary" />
            <span className="font-medium text-primary">Help Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            How can we help?
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions or contact our support team for personalized assistance.
          </p>
        </section>

        {/* Search */}
        <div className="max-w-xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 text-lg"
              placeholder="Search help articles..."
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === category
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No results found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filter</p>
            </div>
          ) : (
            <Accordion type="single" allowMultiple className="space-y-3">
              {filteredFaqs.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger className="text-left font-medium hover:bg-accent/50">
                    <div className="flex items-center gap-3 w-full">
                      <Badge variant="secondary" className="text-xs">{faq.category}</Badge>
                      <span className="flex-1 text-left">{faq.question}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>

        {/* Contact Support */}
        <Separator className="my-12" />
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Still need help?</h2>
            <p className="text-muted-foreground">Our support team is here to assist you</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <CardContent className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold">Email Support</h3>
                <p className="text-sm text-muted-foreground">help@idmkononi.co.ke</p>
                <Button variant="outline" asChild>
                  <a href="mailto:help@idmkononi.co.ke">Send Email</a>
                </Button>
              </CardContent>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <CardContent className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold">Phone Support</h3>
                <p className="text-sm text-muted-foreground">+254 700 000 000</p>
                <Button variant="outline" asChild>
                  <a href="tel:+254700000000">Call Us</a>
                </Button>
              </CardContent>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <CardContent className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold">Visit Us</h3>
                <p className="text-sm text-muted-foreground">Nairobi, Kenya</p>
                <Button variant="outline" onClick={() => window.open("https://maps.google.com", "_blank")}>
                  Get Directions
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Quick Links */}
        <section className="space-y-4">
          <h3 className="font-semibold">Quick Links</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { title: "Privacy Policy", href: "/help/privacy", icon: Shield },
              { title: "Terms of Service", href: "/help/terms", icon: BookOpen },
              { title: "Safety Tips", href: "/help/safety", icon: AlertTriangle },
              { title: "Community Guidelines", href: "/help/community", icon: CheckCircle },
            ].map((link) => (
              <Card key={link.href} className="p-4 hover:bg-accent/50 transition-colors cursor-pointer" onClick={() => window.location.href = link.href}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <link.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium">{link.title}</span>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
};

export default Help;