/**
 * Single configuration constant for the n8n webhook used by both
 * the Book Appointment form and the AI Voice Assistant chat.
 */
export const WEBHOOK_URL =
  'https://nandhini06.app.n8n.cloud/webhook/213cb4e1-eaf9-4dce-90a2-1b6414bffaeb';

export interface AppointmentPayload {
  name: string;
  phone: string;
  email?: string;
  service: string;
  date: string;
  time: string;
}

export interface WebhookSubmissionResult {
  reply: string;
  confirmed: boolean;
  payload: AppointmentPayload;
}

function createSessionUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `booking-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Determines whether the agent's reply indicates a confirmed/booked slot
 * rather than a conflict, refusal, apology, or follow-up question.
 */
export function isReplyConfirmed(reply: string): boolean {
  const negativePattern =
    /\b(already\s+booked|not\s+available|unavailable|unable|cannot|can't|couldn't|sorry|taken|conflict|reschedule|another\s+time|different\s+time)\b/i;
  if (negativePattern.test(reply)) {
    return false;
  }
  return /\b(booked|confirmed)\b/i.test(reply);
}

/**
 * Sends a booking request message with a fresh random UUID sessionId
 * via POST to WEBHOOK_URL and returns the agent's exact reply.
 */
export async function sendBookingToWebhook(
  payload: AppointmentPayload,
): Promise<WebhookSubmissionResult> {
  const cleanPayload: AppointmentPayload = {
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || '',
    service: payload.service.trim(),
    date: payload.date.trim(),
    time: payload.time.trim(),
  };

  const baseMessage = `Book an appointment. Name: ${cleanPayload.name}. Phone: ${cleanPayload.phone}. Service: ${cleanPayload.service}. Date: ${cleanPayload.date}. Time: ${cleanPayload.time}.`;
  const message = cleanPayload.email
    ? `${baseMessage} Email: ${cleanPayload.email}.`
    : baseMessage;

  const response = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      sessionId: createSessionUuid(),
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const rawReply = await response.text();
  let replyText = rawReply.trim();

  try {
    const parsed = JSON.parse(rawReply) as { output?: unknown };
    if (
      parsed &&
      typeof parsed === 'object' &&
      'output' in parsed &&
      parsed.output !== undefined &&
      parsed.output !== null
    ) {
      replyText = String(parsed.output).trim();
    }
  } catch {
    // Plain text response; keep rawReply
  }

  if (!replyText) {
    throw new Error('Empty reply');
  }

  return {
    reply: replyText,
    confirmed: isReplyConfirmed(replyText),
    payload: cleanPayload,
  };
}
