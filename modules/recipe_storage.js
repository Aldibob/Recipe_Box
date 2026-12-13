 const fs = require('node:fs').promises
 const path = require('node:path');

 const filePath = path.join(__dirname, '..', 'data', 'recipe.json');

async function getAllRecipes() {
    try {
        const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data)
    } catch (error) {
        if (error.code === 'ENOENT') {
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            await fs.writeFile(filePath, '[]', 'utf-8');
            return [];
    }
    throw error;
    }
}

async function getById(id) {
    const recipes = await getAllRecipes();
    return recipes.find(item => item.id === Number(id));
}

async function saveRecipe(data) {
    const jsonString = JSON.stringify(data, null, 2);
    await fs.writeFile(filePath, jsonString, 'utf-8');
}

async function addRecipe(newRecipeData) {
    const recipes = await getAllRecipes();
    const maxId = recipes.length > 0
        ? Math.max(...recipes.map(item => item.id))
        : 0;
    const newRecipe = {
        id: maxId + 1,
        ...newRecipeData
    };

    recipes.push(newRecipe);
    await saveRecipe(recipes);

    return newRecipe;
}


module.exports = {
    getAllRecipes,
    getById,
    saveRecipe,
    addRecipe
};