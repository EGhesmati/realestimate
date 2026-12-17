'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Clock, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('success');
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setFormStatus('idle'), 4000);
  };

  return (
    <div className="space-y-8 pb-8 animate-survey-settle">
      {/* Header */}
      <div className="pb-5 border-b border-[#DDD7CA] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#171F1C]">
            İletişim ve Destek
          </h1>
          <p className="text-sm sm:text-base text-[#48544F] mt-1.5 max-w-2xl">
            İlan süreçleri, hesap doğrulama veya kurumsal iş birlikleri hakkında ekibimize doğrudan ulaşabilirsiniz.
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-[#5C6762]">
          DESTEK HATTI · TR-34
        </span>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Dark Pine Contact Sheet */}
        <aside className="lg:col-span-5 bg-[#152520] text-[#F5F3EE] rounded-2xl border border-[#263C34] survey-contours-dark p-7 sm:p-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F5F3EE]">
                Doğrudan İletişim Kanalları
              </h2>
              <p className="text-sm text-[#A4B8AF] mt-1.5 leading-relaxed">
                Taleplerinize mesai saatleri içinde öncelikli olarak yanıt veriyoruz.
              </p>
            </div>

            <div className="space-y-5 pt-2 border-t border-[#263C34]">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#1E332C] border border-[#2C463D] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#5FD0A5]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F3EE]">Telefon</h3>
                  <p className="font-mono-tabular text-sm text-[#DCE8E2] mt-0.5">
                    +90 212 555 1234
                  </p>
                  <p className="text-xs text-[#8FA89C] mt-0.5">Hafta içi 09:00 – 18:00</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#1E332C] border border-[#2C463D] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#5FD0A5]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F3EE]">E-posta</h3>
                  <p className="text-sm text-[#DCE8E2] mt-0.5">info@realestimate.com</p>
                  <p className="text-xs text-[#8FA89C] mt-0.5">7/24 mesaj bırakabilirsiniz</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#1E332C] border border-[#2C463D] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#5FD0A5]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F3EE]">Merkez Ofis</h3>
                  <p className="text-sm text-[#DCE8E2] mt-0.5 leading-relaxed">
                    Levent Mah. Büyükdere Cad. No: 123 K: 5
                    <br />
                    Beşiktaş, İstanbul
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#263C34] flex items-center gap-2.5 text-xs text-[#A4B8AF]">
            <Clock className="w-4 h-4 text-[#5FD0A5] shrink-0" />
            <span>Ortalama dönüş süresi: 1 iş günü içinde</span>
          </div>
        </aside>

        {/* Right Alabaster Inquiry Form */}
        <section className="lg:col-span-7 bg-[#FCFBF8] border border-[#DDD7CA] rounded-2xl p-7 sm:p-8 shadow-[0_6px_20px_rgba(21,37,32,0.04)]">
          <h2 className="font-display text-xl font-bold text-[#171F1C] mb-1">
            Mesaj Gönderin
          </h2>
          <p className="text-sm text-[#5C6762] mb-6">
            Formu doldurun, ilgili birimimiz en kısa sürede sizinle iletişime geçsin.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-[#48544F] mb-1.5"
                >
                  Adınız Soyadınız
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors"
                  placeholder="Adınız Soyadınız"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#48544F] mb-1.5"
                >
                  E-posta Adresiniz
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors"
                  placeholder="ornek@eposta.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="block text-xs font-semibold text-[#48544F] mb-1.5"
              >
                Konu
              </label>
              <select
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-sm text-[#171F1C] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors cursor-pointer"
              >
                <option value="">Konu seçiniz...</option>
                <option value="buy">Satın Alma Danışmanlığı</option>
                <option value="sell">İlan Yayınlama ve Satış</option>
                <option value="rent">Kiralama Süreçleri</option>
                <option value="support">Hesap ve Teknik Destek</option>
                <option value="other">Diğer</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="message"
                className="block text-xs font-semibold text-[#48544F] mb-1.5"
              >
                Mesajınız
              </label>
              <textarea
                id="message"
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] border border-[#DDD7CA] text-sm text-[#171F1C] placeholder:text-[#7A847F] focus:bg-[#FCFBF8] focus:border-[#1B6B50] focus:outline-none transition-colors resize-none"
                placeholder="Sorunuzu veya talebinizi detaylı olarak yazınız..."
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1B6B50] hover:bg-[#14533E] text-[#F5F3EE] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Mesajı Gönder</span>
              </button>

              {formStatus === 'success' && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E3F1EB] border border-[#B7DBCD] text-[#124B38] text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Mesajınız başarıyla iletildi.</span>
                </div>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
