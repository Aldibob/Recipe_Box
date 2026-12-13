const recipesList = document.getElementById('recipes-list');
const categoryFilter = document.getElementById('category-filter');
const recipeForm = document.getElementById('recipe-form');
const errorMessage = document.getElementById('error-message');

// Отрисовка карточек рецептов
function renderRecipes(recipes) {
  recipesList.innerHTML = '';

  if (recipes.length === 0) {
    recipesList.innerHTML = '<p>No recipes found for this category.</p>';
    return;
  }

  recipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'card recipe-card';

    const ingredientsHtml = recipe.ingredients
      .map(ing => `<li>${ing}</li>`)
      .join('');

    card.innerHTML = `
      <h3>${recipe.title}</h3>
      <span class="badge">${recipe.category}</span>
      <p class="prep-time">Prep time: ${recipe.prepTimeMinutes} min</p>
      <strong>Ingredients:</strong>
      <ul class="ingredients-list">${ingredientsHtml}</ul>
    `;

    recipesList.appendChild(card);
  });
}

// Загрузка рецептов (с опциональным фильтром по категории)
async function loadRecipes(category = '') {
  const url = category
    ? `/api/recipes?category=${encodeURIComponent(category)}`
    : '/api/recipes';

  try {
    const response = await fetch(url);
    const data = await response.json();
    renderRecipes(data);
  } catch (err) {
    console.error('Error loading recipes:', err);
  }
}

// Фильтрация при выборе категории
categoryFilter.addEventListener('change', (e) => {
  loadRecipes(e.target.value);
});

// Добавление нового рецепта через POST /api/recipes
recipeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMessage.classList.add('hidden');

  const payload = {
    title: document.getElementById('title').value,
    category: document.getElementById('category').value,
    prepTimeMinutes: Number(document.getElementById('prepTimeMinutes').value),
    ingredients: document.getElementById('ingredients').value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
  };

  try {
    const response = await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      // Если сервер вернул 400, показываем сообщение об ошибке на странице
      errorMessage.textContent = data.error || 'Failed to add recipe';
      errorMessage.classList.remove('hidden');
      return;
    }

    // Очищаем форму и обновляем список без перезагрузки страницы
    recipeForm.reset();
    loadRecipes(categoryFilter.value);
  } catch (err) {
    errorMessage.textContent = 'Network error while sending request';
    errorMessage.classList.remove('hidden');
  }
});

// Начальная загрузка при открытии страницы
loadRecipes();
