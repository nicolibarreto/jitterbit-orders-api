const app = require("./app");
const { initializeDatabase } = require("./database/sqlite");

// Porta HTTP da API (padrão 3000).
const PORT = process.env.PORT || 3000;

// Inicialização da API somente após banco SQL estar pronto.
async function start() {
  try {
    await initializeDatabase();
    console.log("SQLite database ready");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

start();
