// Mengganti gambar resep yang kosong atau masih dari picsum.photos
// dengan foto makanan/minuman sesuai kategorinya (server harus sedang berjalan).
// Pemakaian: node scripts/update-images.mjs
import { loadImagePools, pickImage } from './food-images.mjs';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

const pools = await loadImagePools();
const recipes = await (await fetch(`${API_URL}/recipes`)).json();

const counters = {};
let updated = 0;
for (const recipe of recipes) {
  if (recipe.image && !recipe.image.includes('picsum.photos')) continue;

  counters[recipe.category] = (counters[recipe.category] ?? 0) + 1;
  const image = pickImage(pools, recipe.category, counters[recipe.category] - 1);

  const res = await fetch(`${API_URL}/recipes/${recipe.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  });
  if (!res.ok) {
    console.error(`Gagal mengubah resep #${recipe.id}: ${res.status}`);
    process.exit(1);
  }
  updated++;
}
console.log(`${updated} gambar resep diperbarui.`);
