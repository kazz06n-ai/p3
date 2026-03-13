import React from 'react';
import { Link } from 'react-router';
import { 
  Repeat, 
  Landmark, 
  ShieldCheck, 
  ArrowUpRight, 
  Twitter, 
  Linkedin, 
  Facebook,
  CreditCard,
  Building2,
  CheckCircle2
} from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans text-slate-900 selection:bg-teal-100 selection:text-teal-900">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-900 rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm flex items-center justify-center transform -rotate-12">
            <div className="w-4 h-4 border-2 border-white rounded-sm transform rotate-12"></div>
          </div>
          <span className="text-xl font-bold tracking-tight">Finpay</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#" className="hover:text-slate-900 transition-colors">Products</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Customers</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Pricing</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Learn</a>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-4 py-2">
            Login
          </Link>
          <Link to="/register" className="text-sm font-medium bg-[#2A8B9D] text-white px-5 py-2.5 rounded-full hover:bg-[#237584] transition-colors">
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 grid lg:grid-cols-2 gap-16 items-center">
        <div className="max-w-2xl">
          <h1 className="text-6xl sm:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Get paid early<br />
            save automatically<br />
            all your pay.
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-md leading-relaxed">
            Supports small businesses with simple invoicing, powerful integrations, and cash flow management tools.
          </p>
          
          <div className="flex items-center max-w-md bg-white p-2 rounded-full shadow-sm border border-slate-200 mb-16">
            <input 
              type="email" 
              placeholder="Your bussiness email" 
              className="flex-1 bg-transparent px-4 outline-none text-sm"
            />
            <button className="bg-[#2A8B9D] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#237584] transition-colors flex items-center gap-2">
              Get Started <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-8 opacity-60 grayscale">
            <div className="text-xl font-bold tracking-tighter">Klarna.</div>
            <div className="text-xl font-bold tracking-tight flex items-center gap-1">
              <div className="w-5 h-5 bg-current rounded-full"></div> coinbase
            </div>
            <div className="text-xl font-bold tracking-tight flex items-center gap-1">
              <span className="text-2xl">🥕</span> instacart
            </div>
          </div>
        </div>

        <div className="relative lg:h-[600px] flex items-center justify-center">
          {/* Background decorative blob */}
          <div className="absolute inset-0 bg-gradient-to-tr from-teal-50 to-slate-100 rounded-full blur-3xl opacity-50 transform -rotate-12 scale-150"></div>
          
          {/* Main Widget */}
          <div className="relative z-10 bg-white p-6 rounded-3xl shadow-xl border border-slate-100 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-[#2A8B9D] rounded-xl flex items-center justify-center text-white font-bold">
                D
              </div>
              <div>
                <div className="font-semibold text-sm">Dipa Inhouse</div>
                <div className="text-xs text-slate-500">dipainhouse@gmail.com</div>
              </div>
            </div>

            <div className="mb-8">
              <div className="text-xs text-slate-500 mb-1">Invoice</div>
              <div className="text-3xl font-bold mb-1">$1,876,580</div>
              <div className="text-xs text-slate-500">April 21, 2024</div>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex items-center justify-between p-4 rounded-2xl border-2 border-[#2A8B9D] bg-teal-50/30">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-slate-700" />
                  <span className="text-sm font-medium">Credit Card</span>
                </div>
                <div className="w-4 h-4 rounded-full border-4 border-[#2A8B9D] bg-white"></div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-slate-400" />
                  <span className="text-sm font-medium text-slate-600">Bank Account</span>
                </div>
                <div className="w-4 h-4 rounded-full border border-slate-300"></div>
              </div>
            </div>

            <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-medium hover:bg-slate-800 transition-colors">
              Pay
            </button>
          </div>

          {/* Floating Credit Card */}
          <div className="absolute top-10 -right-12 z-20 bg-[#2A8B9D] text-white p-6 rounded-2xl shadow-2xl w-64 transform rotate-6">
            <div className="text-xs opacity-80 mb-1">Credit Card</div>
            <div className="font-mono text-lg tracking-widest mb-12">234 **** ****</div>
            <div className="flex justify-between items-end">
              <div className="text-xl font-bold italic">VISA</div>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-white/50"></div>
                <div className="w-2 h-2 rounded-full bg-white/70"></div>
                <div className="w-2 h-2 rounded-full bg-white"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 bg-white rounded-[3rem] shadow-sm border border-slate-100 mb-24">
        <div className="grid lg:grid-cols-2 gap-16 mb-20 px-8">
          <div>
            <div className="text-[#2A8B9D] text-xs font-bold tracking-wider uppercase mb-4">Future Payment</div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Experience that grows<br />with your scale.
            </h2>
          </div>
          <div className="flex items-center">
            <p className="text-slate-600 text-lg leading-relaxed max-w-md">
              Design a financial operating system that works for your business and streamlined cash flow management
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-12 px-8">
          <div>
            <div className="w-12 h-12 rounded-2xl border border-slate-200 flex items-center justify-center mb-6">
              <Repeat className="w-6 h-6 text-slate-700" />
            </div>
            <h3 className="text-xl font-bold mb-3">Free transfers</h3>
            <p className="text-slate-600 leading-relaxed">
              Create a financial experienceay and automate repeat purchases by scheduling recurring payments.
            </p>
          </div>
          <div>
            <div className="w-12 h-12 rounded-2xl border border-slate-200 flex items-center justify-center mb-6">
              <Landmark className="w-6 h-6 text-slate-700" />
            </div>
            <h3 className="text-xl font-bold mb-3">Multiple account</h3>
            <p className="text-slate-600 leading-relaxed">
              Run your operations with cash from your account and generate yield on funds stored in your account.
            </p>
          </div>
          <div>
            <div className="w-12 h-12 rounded-2xl border border-slate-200 flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6 text-slate-700" />
            </div>
            <h3 className="text-xl font-bold mb-3">Unmatched security</h3>
            <p className="text-slate-600 leading-relaxed">
              Securely manage your finances with organization-wide MFA, card-locking, and account-level controls.
            </p>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="text-[#2A8B9D] text-xs font-bold tracking-wider uppercase mb-4">Why Us</div>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-16">Why they prefer Finpay</h2>

        <div className="grid md:grid-cols-2 gap-6 text-left">
          {/* Top Left */}
          <div className="bg-slate-50 rounded-[2rem] p-10 flex flex-col justify-center">
            <div className="text-7xl font-bold text-[#2A8B9D] mb-6">3k+</div>
            <div className="text-2xl font-medium text-slate-800 max-w-xs">
              Businesses already running on Finpay
            </div>
          </div>

          {/* Top Right */}
          <div className="bg-slate-50 rounded-[2rem] p-10 flex flex-col">
            <div className="text-2xl font-medium text-slate-800 mb-12 max-w-xs">
              Instant Withdraw your funds at any time
            </div>
            <div className="flex items-center justify-center gap-4 mt-auto">
              <div className="w-16 h-16 bg-[#2A8B9D] rounded-2xl flex items-center justify-center text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
                  <path d="M12 2L2 22l10-4 10 4L12 2z" />
                </svg>
              </div>
              <div className="flex-1 h-px bg-slate-300 relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 border-t-2 border-r-2 border-slate-300 transform rotate-45"></div>
              </div>
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-white">
                <Building2 className="w-8 h-8" />
              </div>
            </div>
          </div>

          {/* Bottom Left */}
          <div className="bg-slate-50 rounded-[2rem] p-10 flex flex-col justify-center">
            <h3 className="text-3xl font-bold mb-4">No asset volatility</h3>
            <p className="text-slate-600 leading-relaxed max-w-sm">
              Generate returns on your cash reserves without making any investments.
            </p>
          </div>

          {/* Bottom Right */}
          <div className="bg-slate-50 rounded-[2rem] p-10">
            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="text-sm text-slate-500 mb-1">Summary</div>
                <div className="text-2xl font-bold">$1,876,580</div>
              </div>
              <div className="text-sm text-slate-500 flex items-center gap-1">
                6 Months <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
            <div className="h-32 relative flex items-end">
              {/* Simple SVG Line Chart */}
              <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2A8B9D" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2A8B9D" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,100 L0,80 Q25,75 50,50 T100,20 L100,100 Z" fill="url(#chart-gradient)" />
                <path d="M0,80 Q25,75 50,50 T100,20" fill="none" stroke="#2A8B9D" strokeWidth="2" />
              </svg>
              <div className="absolute bottom-0 left-0 w-full flex justify-between text-xs text-slate-400 transform translate-y-6">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="bg-[#0A2533] text-white py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-[#2A8B9D] text-xs font-bold tracking-wider uppercase mb-6">Step</div>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-20 max-w-2xl leading-tight">
            Maximize your returns with a Reserve account that generates.
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/5 rounded-[2rem] p-10 relative overflow-hidden group hover:bg-white/10 transition-colors">
              <div className="absolute -top-10 -left-4 text-[12rem] font-bold text-white/[0.03] leading-none group-hover:text-white/[0.05] transition-colors">1</div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-4">Open your account</h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  Sign up to finpay and set up your account from the dashboard.
                </p>
              </div>
            </div>
            <div className="bg-white/5 rounded-[2rem] p-10 relative overflow-hidden group hover:bg-white/10 transition-colors">
              <div className="absolute -top-10 -left-4 text-[12rem] font-bold text-white/[0.03] leading-none group-hover:text-white/[0.05] transition-colors">2</div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-4">Transfer your money</h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  Move money from to another account into and start to earning up.
                </p>
              </div>
            </div>
            <div className="bg-white/5 rounded-[2rem] p-10 relative overflow-hidden group hover:bg-white/10 transition-colors">
              <div className="absolute -top-10 -left-4 text-[12rem] font-bold text-white/[0.03] leading-none group-hover:text-white/[0.05] transition-colors">3</div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-4">Watch your balance grow</h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  Accessed instantly and remain insulated from market volatility.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Stats */}
      <section className="max-w-7xl mx-auto px-6 py-32 text-center">
        <div className="text-[#2A8B9D] text-xs font-bold tracking-wider uppercase mb-6">Our Mission</div>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
          We've helped<br />innovative companies
        </h2>
        <p className="text-slate-600 max-w-md mx-auto mb-20">
          Hundreds of all sizes and across all industries have made a big improvements with us.
        </p>

        <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div>
            <div className="text-5xl font-bold mb-2">24%</div>
            <div className="text-sm text-slate-500">Revenue business</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">180K</div>
            <div className="text-sm text-slate-500">In annual revenue</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">10+</div>
            <div className="text-sm text-slate-500">Months of runway</div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-6 pb-32">
        <div className="text-center text-xs font-bold tracking-wider uppercase mb-12">Choose Plan:</div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-50 rounded-[2rem] p-10 flex flex-col justify-between h-64 group cursor-pointer hover:shadow-md transition-all">
            <h3 className="text-3xl font-bold">Plus</h3>
            <div className="flex justify-between items-end">
              <div className="text-2xl font-medium">£2.99/month</div>
              <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-slate-900 transition-colors" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#2A8B9D] to-[#1A5B6D] text-white rounded-[2rem] p-10 flex flex-col justify-between h-64 relative overflow-hidden group cursor-pointer shadow-lg">
            {/* Decorative geometric shapes */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 transform rotate-45 translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-10 w-32 h-32 bg-white/5 transform rotate-45 translate-y-1/2"></div>
            
            <h3 className="text-3xl font-bold relative z-10">Premium</h3>
            <div className="flex justify-between items-end relative z-10">
              <div className="text-2xl font-medium">£6.99/month</div>
              <ArrowUpRight className="w-6 h-6 text-white/70 group-hover:text-white transition-colors" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-32">
        <div className="bg-[#0A2533] rounded-[3rem] p-16 flex flex-col md:flex-row items-center justify-between gap-12 text-white">
          <div className="max-w-xl">
            <div className="text-[#2A8B9D] text-xs font-bold tracking-wider uppercase mb-6">Try it now</div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
              Ready to level up your payment process?
            </h2>
            <p className="text-slate-400 leading-relaxed">
              Supports small businesses with simple invoicing, powerful integrations, and cash flow management tools.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <button className="bg-[#2A8B9D] text-white px-8 py-4 rounded-full font-medium hover:bg-[#237584] transition-colors whitespace-nowrap">
              Get Started Now
            </button>
            <button className="px-8 py-4 rounded-full font-medium border border-white/20 hover:bg-white/5 transition-colors flex items-center gap-2 whitespace-nowrap">
              Learn More <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-6 h-6 bg-slate-900 rounded-tl-lg rounded-br-lg rounded-tr-sm rounded-bl-sm flex items-center justify-center transform -rotate-12">
                <div className="w-3 h-3 border-2 border-white rounded-sm transform rotate-12"></div>
              </div>
              <span className="text-lg font-bold tracking-tight">Finpay</span>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Solutions</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-slate-900 transition-colors">Small Bussiness</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Freelancers</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Customers</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Taxes</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-slate-900 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Career</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Contact</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Learn</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-slate-900 transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Ebooks</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Guides</a></li>
              <li><a href="#" className="hover:text-slate-900 transition-colors">Templates</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-slate-200 gap-4">
          <div className="text-xs text-slate-500">
            ©Finpay 2024. All Rights Reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500 mr-2">Follow us on</span>
            <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Twitter className="w-4 h-4" /></a>
            <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Linkedin className="w-4 h-4" /></a>
            <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Facebook className="w-4 h-4" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
