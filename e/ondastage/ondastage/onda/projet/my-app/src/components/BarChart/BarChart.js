import React, { useEffect, useRef } from "react";
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";

Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const BarChart = () => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");

    if (chartRef.current) {
      chartRef.current.destroy(); // détruire l'ancien graphique
    }

    chartRef.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Jan", "Fév", "Mars"],
        datasets: [
          {
            label: "Activité",
            data: [10, 20, 15],
            backgroundColor: "#4CAF50"
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "top"
          }
        }
      }
    });

    return () => {
      chartRef.current.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} />;
};

export default BarChart;
