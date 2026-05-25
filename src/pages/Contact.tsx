import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('Support Query');
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12 pb-16">
      
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-1 px-3 py-1 bg-white dark:bg-gray-900 border border-indigo-100 dark:border-gray-800 text-xs font-semibold text-indigo-600 dark:text-cyan-400 rounded-full">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Connect with the Network operators</span>
        </div>
        <h1 className="font-sans font-black text-3xl sm:text-4xl text-gray-950 dark:text-white tracking-tight">
          Help & Support Terminal
        </h1>
        <p className="font-sans text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
          Encountering rendering glitches on custom browser engines? Drop us a query. Our moderator desk acts instantly and will answer within 24 standard hours.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left hand details cards */}
        <div className="md:col-span-1 space-y-4">
          <div className="rounded-2xl border border-gray-100 dark:border-gray-850 p-5 bg-white dark:bg-gray-900 space-y-2">
            <span className="text-[10px] font-bold text-indigo-650 dark:text-cyan-405 uppercase tracking-wider block">Server Support Desk</span>
            <p className="text-xs text-gray-500 leading-normal">Our system engineers maintain db.json file-locks and micro-runtimes 24/7/365.</p>
          </div>
          
          <div className="rounded-2xl border border-gray-101 dark:border-gray-850 p-5 bg-white dark:bg-gray-900 space-y-2">
            <span className="text-[10px] font-bold text-indigo-650 dark:text-cyan-405 uppercase tracking-wider block">Office Coordinates</span>
            <p className="text-xs text-gray-500 leading-normal">Cloud Native Sandbox Container, Cloud Run Port 3000, Web Engine</p>
          </div>

          <div className="rounded-2xl border border-red-101 dark:border-red-950/40 p-5 bg-red-50/20 dark:bg-red-950/10 space-y-2">
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider inline-flex items-center space-x-1">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Sandbox Notice</span>
            </span>
            <p className="text-[11px] text-gray-550 leading-normal">Requests do not bounce against actual email relays; state variables are safely dispatched onto our background server diagnostics log records.</p>
          </div>
        </div>

        {/* Right hand interactive form box */}
        <div className="md:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-805 rounded-3xl p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-12 space-y-4 animate-scaleUp">
              <CheckCircle2 className="h-14 w-14 text-emerald-500 mx-auto animate-bounce" />
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-gray-900 dark:text-white">Query dispatched successfully</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Our support engineers have received your message payload. Thank you for making BlogSphere awesome!</p>
              </div>
              <button
                onClick={() => setSubmitted(false)}
                className="inline-flex py-2 px-4 text-xs font-semibold rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-white transition cursor-pointer"
              >
                Draft Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-405 uppercase tracking-widest">Pen name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Rachel Adams"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3.5 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-405 uppercase tracking-widest">Email Contact</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3.5 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-450 uppercase tracking-widest">Query Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:outline-none"
                >
                  <option value="Support Query">Support/Technical Questions</option>
                  <option value="Author Application">Request Contributor Authorization</option>
                  <option value="Security Report">Report Vulnerabilities</option>
                  <option value="Feedback">Platform Suggestions</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-405 uppercase tracking-widest">Draft Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  placeholder="Share details of your support questions, code bugs, or rendering ideas here..."
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-3.5 text-sm text-gray-800 dark:text-gray-100"
                />
              </div>

              <button
                type="submit"
                disabled={isSending || !name || !email || !message}
                className="w-full inline-flex justify-center items-center space-x-1.5 py-2.5 bg-indigo-600 dark:bg-cyan-500 text-white dark:text-gray-950 text-xs font-bold rounded-xl shadow cursor-pointer transition active:scale-95 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{isSending ? 'Transmitting Message...' : 'Transmit Query Packet'}</span>
              </button>

            </form>
          )}
        </div>
      </div>

    </div>
  );
}
