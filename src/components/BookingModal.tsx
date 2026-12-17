import { useEffect, useState, type FormEvent } from 'react';
import {
  Mic,
  X,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  sendBookingToWebhook,
  type AppointmentPayload,
  type WebhookSubmissionResult,
} from '../config/booking';
import { DENTAL_SERVICES } from './ServicesSection';

interface BookingModalProps {
  open: boolean;
  mode: 'standard' | 'ai-voice';
  initialService: string;
  onClose: () => void;
}

function getLocalTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const TIME_SLOTS: string[] = Array.from({ length: 25 }, (_, idx) => {
  const totalMinutes = 9 * 60 + idx * 30;
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${period}`;
});

export function BookingModal({
  open,
  mode,
  initialService,
  onClose,
}: BookingModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(initialService || DENTAL_SERVICES[0].title);
  const [date, setDate] = useState(getDefaultDate);
  const [time, setTime] = useState('');
  const [isListeningDemo, setIsListeningDemo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WebhookSubmissionResult | null>(null);

  useEffect(() => {
    if (open) {
      setService(initialService || DENTAL_SERVICES[0].title);
      setError(null);
      setResult(null);
      setIsListeningDemo(false);
    }
  }, [open, initialService]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSimulatedVoiceFill = () => {
    setIsListeningDemo(true);
    setError(null);
    setTimeout(() => {
      setName('Claire Bennett');
      setPhone('5553914820');
      setService(initialService || 'Teeth Cleaning');
      setDate(getDefaultDate());
      setTime('10:30 AM');
      setIsListeningDemo(false);
    }, 850);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const today = getLocalTodayDate();
    if (!date || date < today) {
      setError('Please select today or a future date.');
      return;
    }

    if (!time) {
      setError('Please select a preferred time.');
      return;
    }

    const payload: AppointmentPayload = {
      name,
      phone,
      email: trimmedEmail,
      service,
      date,
      time,
    };

    setSubmitting(true);
    try {
      const res = await sendBookingToWebhook(payload);
      setResult(res);
    } catch {
      setError('Sorry, we could not reach the booking system. Please call us.');
    } finally {
      setSubmitting(false);
    }
  };

  const todayMin = getLocalTodayDate();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20120a]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-lg rounded-2xl border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-[#FFF8EF] dark:bg-[#21140d] p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#A96F36] dark:text-[#D6A66A] mb-1">
              {mode === 'ai-voice' ? 'Voice Assistant Preview' : 'Dental Clinic'}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-2xl font-bold text-[#382114] dark:text-[#FFF8EF]"
            >
              {mode === 'ai-voice' ? 'Book with AI Assistant' : 'Book an Appointment'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 rounded-lg text-[#7a543a] dark:text-[#c7ab92] hover:bg-[#382114]/8 dark:hover:bg-[#FFF8EF]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {result ? (
          <div className="space-y-5">
            {result.confirmed ? (
              <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 dark:bg-emerald-500/15">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed whitespace-pre-line text-emerald-950 dark:text-emerald-100">
                  {result.reply}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/45 bg-amber-500/12 dark:bg-amber-500/15">
                <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed whitespace-pre-line text-amber-950 dark:text-amber-100">
                  {result.reply}
                </p>
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 text-sm rounded-xl border border-[#D6A66A]/25 dark:border-[#D6A66A]/20 p-4 bg-white dark:bg-[#160d08]">
              <div>
                <dt className="text-xs text-[#7a543a] dark:text-[#a88a70]">Patient</dt>
                <dd className="font-medium text-[#382114] dark:text-[#FFF8EF]">
                  {result.payload.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#7a543a] dark:text-[#a88a70]">Phone</dt>
                <dd className="font-medium tabular-nums text-[#382114] dark:text-[#FFF8EF]">
                  {result.payload.phone}
                </dd>
              </div>
              {result.payload.email && (
                <div className="col-span-2">
                  <dt className="text-xs text-[#7a543a] dark:text-[#a88a70]">Email</dt>
                  <dd className="font-medium text-[#382114] dark:text-[#FFF8EF]">
                    {result.payload.email}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-[#7a543a] dark:text-[#a88a70]">Service</dt>
                <dd className="font-medium text-[#382114] dark:text-[#FFF8EF]">
                  {result.payload.service}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#7a543a] dark:text-[#a88a70]">Preferred Slot</dt>
                <dd className="font-medium tabular-nums text-[#382114] dark:text-[#FFF8EF]">
                  {result.payload.date} at {result.payload.time}
                </dd>
              </div>
            </dl>

            <div className="flex justify-end gap-3 pt-2">
              {result.confirmed ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors"
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#5e3d28] dark:text-[#d5bda6] hover:text-[#382114] dark:hover:text-[#FFF8EF] transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors"
                  >
                    Edit details
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'ai-voice' && (
              <div className="rounded-xl border border-[#D6A66A]/40 bg-[#D6A66A]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#D6A66A]/25 text-[#A96F36] dark:text-[#D6A66A] shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
                    Voice intake connects directly to our n8n scheduling webhook. Fill below or test a sample voice capture.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSimulatedVoiceFill}
                  disabled={isListeningDemo}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#382114] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114] hover:bg-[#A96F36] hover:text-[#FFF8EF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isListeningDemo ? 'Listening...' : 'Fill Sample'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] placeholder:text-[#9c7d65] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="5552348910"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] placeholder:text-[#9c7d65] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-email"
                className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
              >
                Email (optional, for confirmation)
              </label>
              <input
                id="booking-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] placeholder:text-[#9c7d65] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
              >
                Treatment Service
              </label>
              <select
                id="booking-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
              >
                {DENTAL_SERVICES.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
                >
                  Preferred Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  min={todayMin}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-time"
                  className="block text-xs font-semibold text-[#5e3d28] dark:text-[#d5bda6] mb-1.5"
                >
                  Preferred Time
                </label>
                <select
                  id="booking-time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
                >
                  <option value="">Select a time</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#5e3d28] dark:text-[#d5bda6] hover:text-[#382114] dark:hover:text-[#FFF8EF] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4" />
                <span>{submitting ? 'Checking availability...' : 'Confirm Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
