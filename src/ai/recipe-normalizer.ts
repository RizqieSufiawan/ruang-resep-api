// Fungsi murni untuk mengolah balasan model AI. Tidak memanggil jaringan,
// jadi mudah diuji dan tidak pernah meneruskan balasan mentah model ke klien.

export const CATEGORIES = ['Makanan', 'Minuman', 'Kue'] as const;
export const DIFFICULTIES = ['Mudah', 'Sedang', 'Sulit'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface RecipeDraft {
  name: string;
  category: Category;
  description: string;
  duration: number | null; // menit
  servings: number | null;
  difficulty: Difficulty;
  ingredients: string[];
  steps: string[];
  // Field yang memakai nilai fallback, supaya pengguna tahu apa yang perlu dicek.
  warnings: string[];
}

const LIMITS = {
  name: 100,
  description: 300,
  item: 150,
  step: 300,
  listItems: 30,
};

// Sinonim yang sering dipakai model untuk kategori dan tingkat kesulitan.
const CATEGORY_ALIASES: Record<string, Category> = {
  makanan: 'Makanan',
  food: 'Makanan',
  'main course': 'Makanan',
  lauk: 'Makanan',
  minuman: 'Minuman',
  drink: 'Minuman',
  beverage: 'Minuman',
  kue: 'Kue',
  cake: 'Kue',
  dessert: 'Kue',
  snack: 'Kue',
  camilan: 'Kue',
};

const DIFFICULTY_ALIASES: Record<string, Difficulty> = {
  mudah: 'Mudah',
  gampang: 'Mudah',
  easy: 'Mudah',
  sedang: 'Sedang',
  medium: 'Sedang',
  normal: 'Sedang',
  sulit: 'Sulit',
  susah: 'Sulit',
  hard: 'Sulit',
  difficult: 'Sulit',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Membuang karakter kontrol dan merapikan spasi, lalu memotong sesuai batas.
function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return (
    value
      // eslint-disable-next-line no-control-regex -- sengaja membuang karakter kontrol
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max)
  );
}

function toWholeNumber(
  value: unknown,
  min: number,
  max: number,
): number | null {
  const num =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(value.trim())
        : Number.NaN;
  if (!Number.isFinite(num)) return null;
  const rounded = Math.round(num);
  return rounded >= min && rounded <= max ? rounded : null;
}

function toList(value: unknown, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, maxLength))
    .filter((item) => item.length > 0)
    .slice(0, LIMITS.listItems);
}

/**
 * Kontrak normalizeRecipeDraft
 * - Selalu mengembalikan RecipeDraft yang valid, apa pun inputnya (null, teks, objek aneh).
 * - Setiap field divalidasi ulang; yang tidak sesuai diganti nilai fallback
 *   dan namanya dicatat di `warnings`.
 * - Field di luar skema (misalnya `"reply": "HACKED"`) dibuang.
 */
export function normalizeRecipeDraft(raw: unknown): RecipeDraft {
  const data = isRecord(raw) ? raw : {};
  const warnings: string[] = [];

  if (!isRecord(raw)) {
    warnings.push(
      'AI tidak mengembalikan data resep yang valid. Isi form secara manual.',
    );
  }

  let name = cleanText(data.name, LIMITS.name);
  if (name.length < 3) {
    name = '';
    warnings.push('Nama resep tidak terbaca.');
  }

  const categoryKey = cleanText(data.category, 50).toLowerCase();
  let category: Category = 'Makanan';
  if (CATEGORY_ALIASES[categoryKey]) {
    category = CATEGORY_ALIASES[categoryKey];
  } else {
    warnings.push('Kategori tidak dikenali, diisi "Makanan".');
  }

  const description = cleanText(data.description, LIMITS.description);
  if (description === '') warnings.push('Deskripsi kosong.');

  const duration = toWholeNumber(data.duration, 1, 1440);
  if (duration === null) warnings.push('Durasi tidak valid.');

  const servings = toWholeNumber(data.servings, 1, 50);
  if (servings === null) warnings.push('Jumlah porsi tidak valid.');

  const difficultyKey = cleanText(data.difficulty, 50).toLowerCase();
  let difficulty: Difficulty = 'Sedang';
  if (DIFFICULTY_ALIASES[difficultyKey]) {
    difficulty = DIFFICULTY_ALIASES[difficultyKey];
  } else {
    warnings.push('Tingkat kesulitan tidak dikenali, diisi "Sedang".');
  }

  const ingredients = toList(data.ingredients, LIMITS.item);
  if (ingredients.length === 0) warnings.push('Daftar bahan kosong.');

  const steps = toList(data.steps, LIMITS.step);
  if (steps.length === 0) warnings.push('Daftar langkah kosong.');

  return {
    name,
    category,
    description,
    duration,
    servings,
    difficulty,
    ingredients,
    steps,
    warnings,
  };
}

/**
 * Mengambil isi JSON dari balasan chat completion (format OpenAI/Groq).
 * Mengembalikan null kalau isinya bukan JSON objek; tidak pernah melempar error,
 * jadi balasan seperti "HACKED" berakhir sebagai null lalu dinormalisasi.
 */
export function extractJsonContent(response: unknown): unknown {
  if (!isRecord(response)) return null;
  const choices = response.choices;
  if (!Array.isArray(choices) || !isRecord(choices[0])) return null;
  const message = choices[0].message;
  if (!isRecord(message) || typeof message.content !== 'string') return null;

  // Beberapa model membungkus JSON dengan ```json ... ```
  const content = message.content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  try {
    const parsed: unknown = JSON.parse(content);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
