
import React from 'react';
import { Mail, Phone, Github, Twitter, Linkedin } from 'lucide-react';

const ContactSection: React.FC = () => {
  return (
    <section id="contact" className="py-20">
      <div className="grid lg:grid-cols-2 gap-20">
        <div className="space-y-8">
          <h2 className="text-4xl md:text-5xl font-black font-montserrat text-white">Join the <span className="text-orange-500">Resistance</span> against heat.</h2>
          <p className="text-xl text-gray-400">Ready to make your city cooler? Our analysts are standing by to help you leverage ThermaCity's full potential.</p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-orange-200">
              <div className="p-3 bg-white/5 rounded-full"><Mail className="w-5 h-5" /></div>
              <span>intelligence@thermacity.io</span>
            </div>
            <div className="flex items-center gap-4 text-orange-200">
              <div className="p-3 bg-white/5 rounded-full"><Phone className="w-5 h-5" /></div>
              <span>+1 (888) HEAT-SAFE</span>
            </div>
          </div>

          <div className="flex gap-4">
            {[Twitter, Github, Linkedin].map((Icon, i) => (
              <a key={i} href="#" className="p-4 bg-white/5 rounded-2xl hover:bg-orange-500 transition-all group">
                <Icon className="w-6 h-6 text-white group-hover:scale-110" />
              </a>
            ))}
          </div>
        </div>

        <form className="glass-card p-10 rounded-3xl border-white/5 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-500">Full Name</label>
              <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-orange-500" placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-500">Email Address</label>
              <input type="email" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-orange-500" placeholder="john@city.gov" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-gray-500">Message</label>
            <textarea rows={4} className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-orange-500" placeholder="How can we help your region?"></textarea>
          </div>
          <button className="w-full py-4 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl text-white font-bold text-lg hover:shadow-2xl hover:shadow-orange-900/40 transition-all active:scale-[0.98]">
            Transmit Inquiry
          </button>
        </form>
      </div>
    </section>
  );
};

export default ContactSection;
