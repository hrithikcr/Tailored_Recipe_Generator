const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = 3001;

// Enable CORS for all routes
app.use(cors());

// SSE Endpoint
app.get("/recipeStream", async (req, res) => {
    const { ingredients, mealType, cuisine, cookingTime, complexity } = req.query;
  
    console.log(req.query);
  
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
  
    const prompt = `
      Generate a detailed recipe incorporating these details:
      - Ingredients: ${ingredients}
      - Meal Type: ${mealType}
      - Cuisine Preference: ${cuisine}
      - Cooking Time: ${cookingTime}
      - Complexity: ${complexity}
      Provide preparation steps and a name suitable for the cuisine.
    `;
  
    try {
      const genAI = new GoogleGenerativeAI("AIzaSyAdVlXS8mexa2TRxm18GUZWG9SLBgYDReQ");
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
      const result = await model.generateContent(prompt);
  
      // Stream the result
      const recipe = result.response.text();
      console.log("Generated Recipe:", recipe); // Log the response for debugging
      res.write(`data: ${JSON.stringify({ action: "complete", recipe })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error generating recipe:", error.message); // Log error details
      res.write(`data: ${JSON.stringify({ action: "error", message: error.message })}\n\n`);
      res.end();
    }
  });
  

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
