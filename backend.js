const express = require("express");
const app = express();
app.use(express.static("frontend"));

/* Debido a que la cantidad de datos es larga se opto por utilizar arboles de búsqueda
binarias para mejorar la eficiencia de las búsquedas */

// Función para crear los arboles
function createBST(symbolsList) {
  class Node {
    constructor(symbol, data) {
      this.symbol = symbol;
      this.data = data;
      this.left = null;
      this.right = null;
    }
  }

  const insertNode = (node, symbol, data) => {
    if (!node) {
      return new Node(symbol, data);
    }

    if (symbol < node.symbol) {
      node.left = insertNode(node.left, symbol, data);
    } else if (symbol > node.symbol) {
      node.right = insertNode(node.right, symbol, data);
    }

    return node;
  };

  let root = null;
  for (const symbolInfo of symbolsList) {
    root = insertNode(root, symbolInfo.symbol, symbolInfo);
  }

  return root;
}

// Función para buscar el símbolo (ejemplo SPY , CMCSA , etc.)
function searchSymbol(node, symbol) {
  if (!node || node.symbol === symbol) {
    return node ? node.data : null;
  }

  if (symbol < node.symbol) {
    return searchSymbol(node.left, symbol);
  } else {
    return searchSymbol(node.right, symbol);
  }
}

// Trabajamos primero con symbols.json
const symbolsData = require("./symbols.json");

// Convertimos la lista de símbolos en un árbol de búsqueda binaria
const symbolsBST = createBST(symbolsData.symbolsList);

// Ruta para obtener la lista completa de symbols.json
app.get("/api/symbols", (req, res) => {
  res.json(symbolsData.symbolsList);
});

/* Ruta para obtener información específica de symbols basado en un símbolo específico
Ejemplo: http://localhost:9090/api/symbols/CMCSA 
Para la búsqueda del símbolo utilizamos arboles de búsqueda binaria */
app.get("/api/symbols/:symbol", (req, res) => {
  const symbol = req.params.symbol;
  const symbolInfo = searchSymbol(symbolsBST, symbol);

  // Si no existe el símbolo que ingresamos nos muestra un error
  if (symbolInfo) {
    res.json(symbolInfo);
  } else {
    res
      .status(404)
      .json({ error: "Símbolo no encontrado en symbols.js" });
  }
});

// Trabajamos luego con historical.json
const historicalData = require("./historical.json");

// Convertimos la lista de datos históricos en un árbol de búsqueda binaria
const historicalBST = createBST(historicalData.historicalStockList);

// Ruta para obtener la lista completa de historical.json
app.get("/api/historical", (req, res) => {
  res.json(historicalData.historicalStockList);
});

/* Ruta para obtener información específica de historical basado en un símbolo específico
Ejemplo: http://localhost:9090/api/historical/SPY
Para la búsqueda del símbolo utilizamos arboles de búsqueda binaria */
app.get("/api/historical/:symbol", (req, res) => {
  const symbol = req.params.symbol;
  const symbolInfo = searchSymbol(historicalBST, symbol);

  if (symbolInfo) {
    res.json(symbolInfo);
  } else {
    res
      .status(404)
      .json({ error: "Símbolo no encontrado en historical.json" });
  }
});

// El puerto en el que nuestra aplicación se ejecuta
const PORT = 9090;

app.listen(PORT, () => {
  console.log(`Aplicación en ejecución http://localhost:${PORT}`);
});
