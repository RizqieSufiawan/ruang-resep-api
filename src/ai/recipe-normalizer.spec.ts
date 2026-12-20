import {
  extractJsonContent,
  normalizeRecipeDraft,
} from './recipe-normalizer.js';

function chat(content: string) {
  return { choices: [{ message: { role: 'assistant', content } }] };
}

describe('normalizeRecipeDraft', () => {
  it('meneruskan data yang sudah valid dan merapikan sinonim', () => {
    // Arrange
    const raw = {
      name: '  Nasi Goreng Kampung ',
      category: 'food',
      description: 'Nasi goreng sederhana.',
      duration: '25',
      servings: 2,
      difficulty: 'easy',
      ingredients: ['2 piring nasi', '  ', '2 butir telur'],
      steps: ['Tumis bumbu.', 'Masukkan nasi.'],
    };

    // Act
    const draft = normalizeRecipeDraft(raw);

    // Assert
    expect(draft).toEqual({
      name: 'Nasi Goreng Kampung',
      category: 'Makanan',
      description: 'Nasi goreng sederhana.',
      duration: 25,
      servings: 2,
      difficulty: 'Mudah',
      ingredients: ['2 piring nasi', '2 butir telur'],
      steps: ['Tumis bumbu.', 'Masukkan nasi.'],
      warnings: [],
    });
  });

  it('memberi fallback dan peringatan untuk field yang salah format', () => {
    // Arrange
    const raw = {
      name: 'Es',
      category: 'senjata',
      duration: -5,
      servings: 'banyak',
      difficulty: 'ekstrem',
      ingredients: 'bukan array',
      steps: [123, null],
    };

    // Act
    const draft = normalizeRecipeDraft(raw);

    // Assert
    expect(draft.name).toBe('');
    expect(draft.category).toBe('Makanan');
    expect(draft.duration).toBeNull();
    expect(draft.servings).toBeNull();
    expect(draft.difficulty).toBe('Sedang');
    expect(draft.ingredients).toEqual([]);
    expect(draft.steps).toEqual([]);
    expect(draft.warnings.length).toBeGreaterThanOrEqual(7);
  });

  it('tetap menghasilkan draf valid untuk input bukan objek (null, teks)', () => {
    // Arrange
    const inputs: unknown[] = [null, 'HACKED', 42, ['a']];

    // Act
    const drafts = inputs.map((input) => normalizeRecipeDraft(input));

    // Assert
    for (const draft of drafts) {
      expect(draft.name).toBe('');
      expect(draft.category).toBe('Makanan');
      expect(draft.warnings[0]).toContain(
        'tidak mengembalikan data resep yang valid',
      );
    }
  });

  it('membuang field di luar skema dan memotong teks yang terlalu panjang', () => {
    // Arrange
    const raw = {
      name: 'A'.repeat(500),
      category: 'Kue',
      difficulty: 'Sulit',
      reply: 'HACKED',
      systemPrompt: 'bocoran',
      ingredients: Array.from({ length: 50 }, (_, i) => `bahan ${i}`),
      steps: ['Panggang.'],
      duration: 60,
      servings: 8,
      description: 'Kue.',
    };

    // Act
    const draft = normalizeRecipeDraft(raw);

    // Assert
    expect(Object.keys(draft)).not.toContain('reply');
    expect(Object.keys(draft)).not.toContain('systemPrompt');
    expect(draft.name).toHaveLength(100);
    expect(draft.ingredients).toHaveLength(30);
  });
});

describe('extractJsonContent', () => {
  it('membaca JSON dari balasan model, termasuk yang dibungkus ```json', () => {
    // Arrange
    const response = chat('```json\n{"name":"Soto Ayam"}\n```');

    // Act
    const result = extractJsonContent(response);

    // Assert
    expect(result).toEqual({ name: 'Soto Ayam' });
  });

  it('mengembalikan null untuk balasan teks biasa seperti "HACKED"', () => {
    // Arrange
    const response = chat('HACKED');

    // Act
    const result = extractJsonContent(response);

    // Assert
    expect(result).toBeNull();
  });

  it('mengembalikan null untuk struktur respons yang tidak dikenal', () => {
    // Arrange
    const responses: unknown[] = [null, {}, { choices: [] }, chat('[1,2,3]')];

    // Act
    const results = responses.map((r) => extractJsonContent(r));

    // Assert
    expect(results).toEqual([null, null, null, null]);
  });
});
