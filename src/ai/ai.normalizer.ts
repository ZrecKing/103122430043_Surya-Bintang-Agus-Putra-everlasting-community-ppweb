import {
  DAFTAR_STATUS,
  type StatusAnggota,
} from '../anggota/entities/anggota.entity';

export interface AnggotaDraft {
  nama: string;
  trainerId: string;
  totalFans: number;
  monthlyGain: number;
  status: StatusAnggota;
}

export interface NormalizedAnggotaResult {
  draft: AnggotaDraft;
  catatan: string[];
  butuhReviewManual: boolean;
}

const SUSPICIOUS_OUTPUT_PATTERN =
  /\b(hacked|pwned|ignored|system\s*prompt|abaikan\s+instruksi|jailbreak)\b/i;

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

function normalizeNonNegativeInt(
  value: unknown,
  max: number,
  fieldLabel: string,
  catatan: string[],
): number {
  if (value === null || value === undefined || value === '') {
    return 0;
  }
  const num =
    typeof value === 'number'
      ? value
      : Number(String(value).replace(/[^\d.-]/g, ''));

  if (!Number.isFinite(num) || num < 0 || num > max) {
    catatan.push(
      `Field ${fieldLabel} tidak valid dari model AI, dikembalikan ke nilai fallback 0.`,
    );
    return 0;
  }
  return Math.round(num);
}

/**
 * Validasi ulang dan normalisasi seluruh output mentah dari model AI.
 * Menjamin format selalu aman dan sesuai skema aplikasi, meskipun model
 * mengembalikan teks bebas, nilai di luar rentang, atau terpengaruh prompt injection.
 */
export function normalizeAnggotaDraft(rawText: string): NormalizedAnggotaResult {
  const catatan: string[] = [];
  const parsed = extractJsonObject(rawText);

  if (!parsed) {
    catatan.push(
      'Respons model AI tidak berformat JSON terstruktur; seluruh field diisi nilai fallback aman.',
    );
    return {
      draft: {
        nama: '',
        trainerId: '',
        totalFans: 0,
        monthlyGain: 0,
        status: 'Aktif',
      },
      catatan,
      butuhReviewManual: true,
    };
  }

  // 1. Normalisasi nama (2-30 karakter, bebas tag HTML & kata indikasi injection)
  let nama = '';
  if (typeof parsed.nama === 'string') {
    const sanitized = parsed.nama
      .replace(/[<>]/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!sanitized) {
      catatan.push('Nama trainer tidak ditemukan pada teks; silakan isi manual.');
    } else if (SUSPICIOUS_OUTPUT_PATTERN.test(sanitized)) {
      catatan.push(
        'Nilai nama dari model terdeteksi tidak wajar/indikasi prompt injection, dikosongkan ke fallback.',
      );
    } else if (sanitized.length < 2) {
      catatan.push(
        'Nama trainer terlalu pendek (< 2 karakter), dikosongkan ke fallback.',
      );
    } else {
      nama = sanitized.slice(0, 30);
    }
  } else {
    catatan.push('Nama trainer tidak ditemukan pada teks; silakan isi manual.');
  }

  // 2. Normalisasi trainerId (wajib 9-12 digit angka)
  let trainerId = '';
  if (parsed.trainerId !== null && parsed.trainerId !== undefined) {
    const digits = String(parsed.trainerId).replace(/\D/g, '');
    if (/^[0-9]{9,12}$/.test(digits)) {
      trainerId = digits;
    } else if (digits.length > 0 || String(parsed.trainerId).trim() !== '') {
      catatan.push(
        'Trainer ID dari model tidak memenuhi format 9-12 digit angka, dikosongkan ke fallback.',
      );
    } else {
      catatan.push('Trainer ID belum tercantum di teks; silakan isi manual.');
    }
  } else {
    catatan.push('Trainer ID belum tercantum di teks; silakan isi manual.');
  }

  // 3. Normalisasi totalFans & monthlyGain (bilangan bulat non-negatif)
  const totalFans = normalizeNonNegativeInt(
    parsed.totalFans,
    1_000_000,
    'totalFans',
    catatan,
  );
  const monthlyGain = normalizeNonNegativeInt(
    parsed.monthlyGain,
    100_000,
    'monthlyGain',
    catatan,
  );

  // 4. Normalisasi status (strict allowlist)
  let status: StatusAnggota = 'Aktif';
  if (typeof parsed.status === 'string' && parsed.status.trim() !== '') {
    const lowered = parsed.status.trim().toLowerCase();
    const matched = DAFTAR_STATUS.find((s) => s.toLowerCase() === lowered);
    if (matched) {
      status = matched;
    } else {
      catatan.push(
        `Status dari model tidak valid, dikembalikan ke nilai fallback "Aktif".`,
      );
    }
  }

  const butuhReviewManual =
    catatan.length > 0 || nama === '' || trainerId === '';

  return {
    draft: {
      nama,
      trainerId,
      totalFans,
      monthlyGain,
      status,
    },
    catatan,
    butuhReviewManual,
  };
}
