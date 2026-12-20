// Kumpulan foto makanan/minuman asli per kategori, diambil dari
// TheMealDB (makanan & kue) dan TheCocktailDB (minuman non-alkohol).
async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal mengambil ${url}: ${res.status}`);
  return res.json();
}

const MEAL = 'https://www.themealdb.com/api/json/v1/1/filter.php';
const DRINK = 'https://www.thecocktaildb.com/api/json/v1/1/filter.php';

export async function loadImagePools() {
  const [chicken, seafood, vegetarian, dessert, drinks] = await Promise.all([
    getJson(`${MEAL}?c=Chicken`),
    getJson(`${MEAL}?c=Seafood`),
    getJson(`${MEAL}?c=Vegetarian`),
    getJson(`${MEAL}?c=Dessert`),
    getJson(`${DRINK}?a=Non_Alcoholic`),
  ]);

  return {
    Makanan: [...chicken.meals, ...seafood.meals, ...vegetarian.meals].map(
      (meal) => meal.strMealThumb,
    ),
    Kue: dessert.meals.map((meal) => meal.strMealThumb),
    Minuman: drinks.drinks.map((drink) => drink.strDrinkThumb),
  };
}

// Kategori yang tidak dikenal memakai foto Makanan.
export function pickImage(pools, category, index) {
  const pool = pools[category] ?? pools.Makanan;
  return pool[index % pool.length];
}
