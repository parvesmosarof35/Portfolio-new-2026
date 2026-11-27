"use client";
import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

import { useCreateMessageMutation, useGetProfileQuery } from '@/store/apiSlice';

const Contact = () => {
  const { data: profileData } = useGetProfileQuery();
  const profile = profileData || {};
  const [createMessage] = useCreateMessageMutation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = 'Name is required.';
    if (!formData.email.trim()) {
      tempErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'Please provide a valid email address.';
    }
    if (!formData.subject.trim()) tempErrors.subject = 'Subject is required.';
    if (!formData.message.trim()) tempErrors.message = 'Message content is required.';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await createMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message
      }).unwrap();

      toast.success('Message sent successfully!');
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });

      setTimeout(() => {
        setSubmitted(false);
      }, 6000);
    } catch (err) {
      toast.error('Failed to send message: ' + (err?.data?.message || 'Please check your connection.'));
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#021329] text-[#041E42] dark:text-slate-100 transition-colors duration-300 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 animate-fade-in">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#041E42] dark:text-white">
            Get in Touch
          </h1>
          <p className="text-sm sm:text-base text-[#526680] dark:text-slate-300">
            Have a project in mind, want to hire me, or just want to connect? Send a message below.
          </p>
        </div>

        {/* Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          
          {/* Info Details Column */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-[#041E42] dark:text-white">Contact Information</h2>
            
            <div className="space-y-4">
              
              <div className="flex gap-4 p-4 rounded-xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-sm">
                <div className="p-2.5 rounded-lg bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">Email</h3>
                  <a href={profile.email ? `mailto:${profile.email}` : '#'} className="text-sm font-semibold text-[#041E42] dark:text-slate-200 hover:text-[#0084FF] transition-colors">
                    {profile.email || 'Loading...'}
                  </a>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-sm">
                <div className="p-2.5 rounded-lg bg-[#041E42]/8 dark:bg-[#0084FF]/15 text-[#041E42] dark:text-[#38A3FF] shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">Call / WhatsApp</h3>
                  <a href={profile.whatsapp || '#'} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#041E42] dark:text-slate-200 hover:text-[#0084FF] transition-colors">
                    {profile.phone || 'Loading...'}
                  </a>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38] shadow-sm">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#526680] dark:text-slate-400 uppercase tracking-wider">Location</h3>
                  <p className="text-sm font-semibold text-[#041E42] dark:text-slate-200">
                    {profile.location || 'Dhaka, Bangladesh'}
                  </p>
                </div>
              </div>

            </div>

            <div className="p-5 rounded-2xl bg-[#F7FAFE] dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] space-y-2">
              <h3 className="font-bold text-sm text-[#006EE6] dark:text-[#38A3FF] flex items-center gap-1">
                <MessageSquare size={16} /> Fast Response
              </h3>
              <p className="text-xs text-[#526680] dark:text-slate-300 leading-relaxed">
                Messages sent via this contact form go directly to my dashboard inbox. I typically reply within 24 hours.
              </p>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-3">
            <div className="p-6 sm:p-8 rounded-2xl border border-[#E2ECF7] dark:border-[#123361] bg-white dark:bg-[#051B38]/80 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-[#041E42] dark:text-white">Send a Message</h2>
              
              {submitted && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 animate-slide-up">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm">Message Sent Successfully!</h4>
                    <p className="text-xs text-emerald-600/90 dark:text-emerald-400/90 mt-1">
                      Thank you for contacting me. I have received your message and will review it in my dashboard.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="text-xs font-bold text-[#526680] dark:text-slate-300">Your Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors ${
                        errors.name ? 'border-red-500' : 'border-[#DCE8F6] dark:border-[#123361]'
                      }`}
                      placeholder="e.g. John Doe"
                    />
                    {errors.name && <p className="text-[10px] text-red-600 dark:text-red-400 font-medium">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-xs font-bold text-[#526680] dark:text-slate-300">Your Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors ${
                        errors.email ? 'border-red-500' : 'border-[#DCE8F6] dark:border-[#123361]'
                      }`}
                      placeholder="e.g. john@example.com"
                    />
                    {errors.email && <p className="text-[10px] text-red-600 dark:text-red-400 font-medium">{errors.email}</p>}
                  </div>

                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label htmlFor="subject" className="text-xs font-bold text-[#526680] dark:text-slate-300">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`w-full px-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors ${
                      errors.subject ? 'border-red-500' : 'border-[#DCE8F6] dark:border-[#123361]'
                    }`}
                    placeholder="How can I help you?"
                  />
                  {errors.subject && <p className="text-[10px] text-red-600 dark:text-red-400 font-medium">{errors.subject}</p>}
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <label htmlFor="message" className="text-xs font-bold text-[#526680] dark:text-slate-300">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    className={`w-full px-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] transition-colors resize-none ${
                      errors.message ? 'border-red-500' : 'border-[#DCE8F6] dark:border-[#123361]'
                    }`}
                    placeholder="Type details of your project, duration, budget, etc."
                  />
                  {errors.message && <p className="text-[10px] text-red-600 dark:text-red-400 font-medium">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/20 cursor-pointer hover:shadow-[#0084FF]/30 active:scale-99 transition-all"
                >
                  <Send size={15} />
                  Send Message
                </button>
              </form>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Contact;
