$(document).ready(function () {
  // Realizamos una solicitud GET a nuestra api del backend para obtener los datos de symbols.json
  $.get("/api/symbols")
    .done(function (data) {
      // Creamos una tabla scrollable donde colocaremos nuestros datos que recibimos del backend
      const table = $(
        '<table class="table table-striped"><thead><tr><th>Símbolo</th><th>Nombre</th></tr></thead><tbody></tbody></table>'
      );

      const tbody = table.find("tbody");
      let rows = "";
      // Agregar filas al cuerpo de la tabla con nuestros datos
      data.forEach(function (item) {
        rows += `<tr data-symbol="${item.symbol}"><td>${item.symbol}</td><td>${item.name}</td></tr>`;
      });
      tbody.append(rows);

      // Mostramos la tabla con los símbolos y nombres (tabla de nemos)
      $("#dataSymbols").html(table);

      /* Al darle click a alguna fila de la tabla de nemos se ejecutara la siguiente 
      función que crea la tabla de precios y el gráfico correspondiente*/
      table.on("click", "tr", function () {
        // Obtener el símbolo almacenado en el atributo data-symbol
        const symbol = $(this).data("symbol");

        /* Realizar una solicitud GET a nuestra api del backend para obtener 
        los datos de historical.json dependiendo de la fila que dimos click */
        $.get(`/api/historical/${symbol}`)
          .done(function (historicalData) {
            // Inicializamos la tabla en la que iremos guardando los datos
            const tablePrices = $(
              '<table class="table table-striped"></table>'
            );
            const tbodyPrices = $("<tbody></tbody>");

            // Agregamos la cabecera como una fila
            const tableHead = $("<tr></tr>")
              .append($("<td></td>").html("<strong>Fecha</strong>"))
              .append($("<td></td>").html("<strong>Precio</strong>"));
            tbodyPrices.append(tableHead);

            /*Arreglo donde guardaremos los valores de date (fecha) y close (precio)
            Esto nos permitirá dibujar el gráfico con chartjs posteriormente */
            let xGraphValues = [];
            let yGraphValues = [];

            // LLenamos los valores en nuestra tabla de precios y en los arreglos anteriores
            historicalData.historical.forEach(function (entry) {
              const row = $("<tr></tr>")
                .append($("<td></td>").text(entry.date))
                .append($("<td></td>").text(entry.close));
              tbodyPrices.append(row);

              xGraphValues.push(entry.date);
              yGraphValues.push(entry.close);
            });

            // Mostramos la tabla de precios
            $("#dataPrices").html(tablePrices.append(tbodyPrices));

            /*Ahora trabajaremos con nuestro gráfico usando chartjs
            Algunos colores para mejorar legibilidad de nuestro gráfico */
            const barColors = ["red", "green", "blue", "orange", "brown"];

            /*Permite "destruir" el gráfico anteriormente creado (en un click anterior)
            De esta forma podemos graficar el siguiente gráfico sin problemas */
            let chartStatus = Chart.getChart("myChart");
            if (chartStatus != undefined) {
              chartStatus.destroy();
            }

            // Creamos el gráfico usando los arreglos xGraphValues, yGraphValues
            newChart = new Chart("myChart", {
              type: "bar",
              data: {
                labels: xGraphValues,
                datasets: [
                  {
                    label: "Gráfico fecha x precio",
                    backgroundColor: barColors,
                    data: yGraphValues,
                  },
                ],
              },
              options: {
                animation: false,
              },
            });
          })

          // Manejamos los errores 
          .fail(function (error) {
            console.error("Error al obtener datos de historical.json:", error);
            alert("Estimado usuario, ocurrió un error inesperado");
          });
      });
    })
    .fail(function (error) {
      console.error("Error al obtener datos de symbols.json:", error);
      alert("Estimado usuario, ocurrió un error inesperado");
    });
});
