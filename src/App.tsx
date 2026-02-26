import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Send, Trash2, Lock, ShieldCheck, MessageSquareQuote, Eye, CheckCircle, Info, Shield, Heart, Share2, ExternalLink, Mail, Phone, LifeBuoy } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- UI Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20',
      secondary: 'bg-white/10 hover:bg-white/20 text-white border border-white/10',
      danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20',
      ghost: 'bg-transparent hover:bg-white/5 text-slate-400 hover:text-white',
    };
    return (
      <button
        ref={ref}
        className={cn(
          'px-6 py-2.5 rounded-full font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2',
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('glass rounded-3xl p-6 md:p-8', className)}>
    {children}
  </div>
);

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-midnight/80 backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform">
          <Moon className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight">Midnight</span>
      </Link>
      <div className="hidden md:flex items-center gap-8">
        <a href="#feed" className="text-sm text-slate-400 hover:text-white transition-colors">Public Feed</a>
        <a href="#how-it-works" className="text-sm text-slate-400 hover:text-white transition-colors">How it Works</a>
        <a href="#resources" className="text-sm text-slate-400 hover:text-white transition-colors">Resources</a>
        <a href="#contact" className="text-sm text-slate-400 hover:text-white transition-colors">Contact</a>
        <Link to="/admin-view">
          <Button variant="secondary" className="px-4 py-1.5 text-sm">Admin</Button>
        </Link>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="border-t border-white/5 bg-midnight/50 py-12 mt-24">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Moon className="text-indigo-500 w-5 h-5" />
          <span className="text-lg font-bold">Midnight Confessions</span>
        </div>
        <p className="text-slate-500 text-sm leading-relaxed">
          A safe, anonymous space for the things we only say in the dark. 
          Built for the human soul.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <h4 className="text-white font-semibold mb-2">Explore</h4>
        <a href="#" className="text-slate-500 hover:text-indigo-400 text-sm">Submit a Secret</a>
        <a href="#feed" className="text-slate-500 hover:text-indigo-400 text-sm">Recent Whispers</a>
        <a href="#safety" className="text-slate-500 hover:text-indigo-400 text-sm">Privacy Policy</a>
      </div>
      <div className="flex flex-col gap-3">
        <h4 className="text-white font-semibold mb-2">Support</h4>
        <a href="#contact" className="text-slate-500 hover:text-indigo-400 text-sm">Contact Us</a>
        <a href="#resources" className="text-slate-500 hover:text-indigo-400 text-sm">Safety Resources</a>
        <Link to="/admin-view" className="text-slate-500 hover:text-indigo-400 text-sm">Admin Portal</Link>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/5 text-center text-slate-600 text-xs">
      &copy; {new Date().getFullYear()} Midnight Confessions. All secrets are anonymous.
    </div>
  </footer>
);

// --- Pages ---

const LandingPage = () => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [publicConfessions, setPublicConfessions] = useState<any[]>([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const charLimit = 1000;

  useEffect(() => {
    fetchPublicConfessions();
  }, []);

  const fetchPublicConfessions = async () => {
    try {
      const res = await fetch('/api/confessions/public');
      if (res.ok) {
        const data = await res.json();
        setPublicConfessions(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || content.length > charLimit) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/confessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        setSubmitted(true);
        setContent('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      if (res.ok) {
        setContactStatus('sent');
        setContactForm({ name: '', email: '', message: '' });
        setTimeout(() => setContactStatus('idle'), 3000);
      }
    } catch (err) {
      console.error(err);
      setContactStatus('idle');
    }
  };

  const shareConfession = (text: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'A Midnight Confession',
        text: `"${text}"`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`"${text}" - Midnight Confessions`);
      alert('Confession copied to clipboard!');
    }
  };

  return (
    <div className="pt-20">
      <Navbar />
      
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 md:py-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8">
            <Moon className="w-4 h-4" />
            <span>100% Anonymous Website</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">
            Share Your Secret.
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-12">
            The things we carry are lighter when shared. Whisper your truth anonymously into the void of the night.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="max-w-2xl mx-auto text-left">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="What's your confession tonight?"
                      className="w-full h-48 bg-transparent border-none focus:ring-0 text-lg resize-none placeholder:text-slate-600"
                      maxLength={charLimit}
                    />
                    <div className="absolute bottom-0 right-0 text-xs text-slate-500 font-mono">
                      {content.length} / {charLimit}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      Encrypted & Anonymous
                    </div>
                    <Button type="submit" disabled={!content.trim() || isSubmitting}>
                      {isSubmitting ? 'Whispering...' : (
                        <>
                          Submit Secret <Send className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12"
            >
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold mb-4">It's gone.</h2>
              <p className="text-slate-400 mb-8">Your secret has been submitted for moderation. It will appear on the feed soon.</p>
              <Button onClick={() => setSubmitted(false)} variant="secondary">
                Share Another
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Public Feed Section */}
      <section id="feed" className="max-w-6xl mx-auto px-6 py-24 border-t border-white/5">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold">Recent Whispers</h2>
            <p className="text-slate-500 mt-2">Moderated confessions from around the world.</p>
          </div>
          <div className="hidden md:block">
            <Button variant="ghost" onClick={fetchPublicConfessions}>Refresh Feed</Button>
          </div>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {publicConfessions.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="break-inside-avoid"
            >
              <Card className="p-6 md:p-6 hover:bg-white/[0.07] transition-colors cursor-default group relative">
                <p className="text-slate-300 leading-relaxed italic mb-4">"{c.content}"</p>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-600 font-semibold">
                  <span>Anonymous</span>
                  <div className="flex items-center gap-3">
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                    <button 
                      onClick={() => shareConfession(c.content)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-indigo-400"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
        
        {publicConfessions.length === 0 && (
          <div className="text-center py-20 glass rounded-3xl">
            <p className="text-slate-500">The feed is currently quiet. Be the first to speak.</p>
          </div>
        )}
      </section>

      {/* Mental Health Resources */}
      <section id="resources" className="max-w-7xl mx-auto px-6 py-24 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">You're Not Alone</h2>
          <p className="text-slate-500">If you're going through a difficult time, please reach out to these professional resources.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center">
            <LifeBuoy className="w-10 h-10 text-indigo-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">Crisis Text Line</h3>
            <p className="text-slate-500 text-sm mb-6">Text HOME to 741741 to connect with a Crisis Counselor.</p>
            <a href="https://www.crisistextline.org" target="_blank" className="text-indigo-400 text-sm font-medium flex items-center justify-center gap-1 hover:underline">
              Visit Website <ExternalLink className="w-3 h-3" />
            </a>
          </Card>
          <Card className="text-center">
            <Phone className="w-10 h-10 text-indigo-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">National Lifeline</h3>
            <p className="text-slate-500 text-sm mb-6">Call or text 988 in the US and Canada for immediate support.</p>
            <a href="https://988lifeline.org" target="_blank" className="text-indigo-400 text-sm font-medium flex items-center justify-center gap-1 hover:underline">
              Visit Website <ExternalLink className="w-3 h-3" />
            </a>
          </Card>
          <Card className="text-center">
            <Heart className="w-10 h-10 text-indigo-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold mb-3">International Help</h3>
            <p className="text-slate-500 text-sm mb-6">Find local helplines and resources in your country.</p>
            <a href="https://www.befrienders.org" target="_blank" className="text-indigo-400 text-sm font-medium flex items-center justify-center gap-1 hover:underline">
              Find Support <ExternalLink className="w-3 h-3" />
            </a>
          </Card>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-white/[0.02] py-24 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Get in Touch</h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Have questions about our platform or want to report a concern? 
                Our team is here to listen.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-slate-400">
                  <Mail className="w-5 h-5 text-indigo-400" />
                  <span>support@midnightconfessions.com</span>
                </div>
                <div className="flex items-center gap-4 text-slate-400">
                  <Shield className="w-5 h-5 text-indigo-400" />
                  <span>Privacy & Safety Team</span>
                </div>
              </div>
            </div>
            <Card>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Name" 
                  required
                  value={contactForm.name}
                  onChange={e => setContactForm({...contactForm, name: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <input 
                  type="email" 
                  placeholder="Email" 
                  required
                  value={contactForm.email}
                  onChange={e => setContactForm({...contactForm, email: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <textarea 
                  placeholder="Message" 
                  required
                  value={contactForm.message}
                  onChange={e => setContactForm({...contactForm, message: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                />
                <Button type="submit" className="w-full" disabled={contactStatus !== 'idle'}>
                  {contactStatus === 'sending' ? 'Sending...' : contactStatus === 'sent' ? 'Message Sent!' : 'Send Message'}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const AdminDashboard = () => {
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [confessions, setConfessions] = useState<any[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
        fetchConfessions();
      } else {
        setError('Invalid password');
      }
    } catch (err) {
      setError('Login failed');
    }
  };

  const fetchConfessions = async () => {
    try {
      const res = await fetch('/api/admin/confessions');
      if (res.ok) {
        const data = await res.json();
        setConfessions(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/confessions/${id}/approve`, { method: 'PATCH' });
      if (res.ok) {
        setConfessions(confessions.map(c => c.id === id ? { ...c, status: 'approved' } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this confession?')) return;
    try {
      const res = await fetch(`/api/admin/confessions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setConfessions(confessions.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-midnight">
        <Card className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold">Admin Portal</h2>
            <p className="text-slate-500 text-sm mt-2">Enter secret key to moderate</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              autoFocus
            />
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            <Button type="submit" className="w-full">Enter Dashboard</Button>
            <button type="button" onClick={() => navigate('/')} className="w-full text-slate-500 text-sm hover:text-slate-300 transition-colors">Back to site</button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <header className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-3xl font-bold">Moderation Queue</h1>
          <p className="text-slate-500 mt-1">{confessions.filter(c => c.status === 'pending').length} pending review</p>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" onClick={fetchConfessions}>Refresh</Button>
          <Button variant="secondary" onClick={() => setIsLoggedIn(false)}>Logout</Button>
        </div>
      </header>

      <div className="grid gap-6">
        {confessions.map((c) => (
          <div key={c.id}>
            <Card className={cn("flex flex-col md:flex-row gap-6 items-start justify-between", c.status === 'approved' && 'opacity-60')}>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", c.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400')}>
                    {c.status}
                  </span>
                  <span className="text-xs text-slate-600">{new Date(c.created_at).toLocaleString()}</span>
                </div>
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{c.content}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {c.status === 'pending' && (
                  <Button variant="primary" onClick={() => handleApprove(c.id)} className="px-4 py-2 text-sm">
                    Approve
                  </Button>
                )}
                <Button variant="danger" onClick={() => handleDelete(c.id)} className="px-4 py-2 text-sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/admin-view" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
