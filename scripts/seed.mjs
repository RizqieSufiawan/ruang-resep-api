// Mengisi database dengan resep contoh lewat API (server harus sedang berjalan).
// Pemakaian: node scripts/seed.mjs [jumlah]   (default 60)
import { loadImagePools, pickImage } from './food-images.mjs';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';
const total = Number(process.argv[2] ?? 60);

const bases = [
  { name: 'Nasi Goreng', category: 'Makanan', ingredients: ['nasi putih', 'telur', 'kecap manis', 'bawang putih'] },
  { name: 'Mie Goreng', category: 'Makanan', ingredients: ['mie telur', 'sawi', 'kecap manis', 'bawang merah'] },
  { name: 'Soto Ayam', category: 'Makanan', ingredients: ['ayam', 'kunyit', 'serai', 'soun'] },
  { name: 'Ayam Geprek', category: 'Makanan', ingredients: ['ayam', 'tepung bumbu', 'cabai rawit', 'bawang putih'] },
  { name: 'Sayur Asem', category: 'Makanan', ingredients: ['labu siam', 'kacang panjang', 'asam jawa', 'jagung'] },
  { name: 'Telur Balado', category: 'Makanan', ingredients: ['telur', 'cabai merah', 'bawang merah', 'tomat'] },
  { name: 'Es Teh Manis', category: 'Minuman', ingredients: ['teh', 'gula', 'es batu'] },
  { name: 'Es Jeruk', category: 'Minuman', ingredients: ['jeruk peras', 'gula', 'es batu'] },
  { name: 'Wedang Jahe', category: 'Minuman', ingredients: ['jahe', 'gula merah', 'serai'] },
  { name: 'Kue Lumpur', category: 'Kue', ingredients: ['tepung terigu', 'santan', 'kentang', 'telur'] },
  { name: 'Bolu Pandan', category: 'Kue', ingredients: ['tepung terigu', 'telur', 'pasta pandan', 'gula'] },
  { name: 'Pisang Goreng', category: 'Kue', ingredients: ['pisang kepok', 'tepung terigu', 'gula'] },
];
const variants = ['Rumahan', 'Spesial', 'Pedas', 'Kampung', 'Praktis'];
const authors = ['Rizqie', 'Sofia', 'Fairuz', 'Daffer', 'Budi'];
const difficulties = ['Mudah', 'Sedang', 'Sulit'];
const pools = await loadImagePools();

for (let i = 0; i < total; i++) {
  const base = bases[i % bases.length];
  const variant = variants[Math.floor(i / bases.length) % variants.length];
  const body = {
    name: `${base.name} ${variant}`,
    category: base.category,
    author: authors[i % authors.length],
    image: pickImage(pools, base.category, i),
    description: `${base.name} versi ${variant.toLowerCase()} yang gampang dibuat di rumah.`,
    duration: 10 + ((i * 7) % 110),
    servings: 1 + (i % 6),
    difficulty: difficulties[i % difficulties.length],
    ingredients: base.ingredients,
    steps: ['Siapkan semua bahan.', 'Masak sesuai urutan.', 'Sajikan selagi hangat.'],
  };

  const res = await fetch(`${API_URL}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error(`Gagal menambah resep #${i + 1}: ${res.status}`);
    process.exit(1);
  }
}
console.log(`${total} resep contoh berhasil ditambahkan ke ${API_URL}.`);
