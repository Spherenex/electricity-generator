// src/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from './firebase.js'; // Ensure the .js extension is here
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import './App.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  // State for the current data values shown in cards
  const [data, setData] = useState({
    Battery: 0,
    Current: 0,
    Mixer: "0",
    Voltage: 0,
  });

  // State for the historical data used by the chart
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Battery (%)',
        data: [],
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
      },
      {
        label: 'Voltage (V)',
        data: [],
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        fill: true,
      },
      {
        label: 'Current (A)',
        data: [],
        borderColor: 'rgba(53, 162, 235, 1)',
        backgroundColor: 'rgba(53, 162, 235, 0.2)',
        fill: true,
      },
      {
        label: 'Mixer',
        data: [],
        borderColor: 'rgba(255, 206, 86, 1)',
        backgroundColor: 'rgba(255, 206, 86, 0.2)',
        fill: true,
      },
    ],
  });

  useEffect(() => {
    const electricityRef = ref(database, 'Electricity_Generation/');

    const unsubscribe = onValue(electricityRef, (snapshot) => {
      const fetchedData = snapshot.val();
      if (fetchedData) {
        // Update the cards' data
        setData(fetchedData);

        // Update the chart's data
        const now = new Date().toLocaleTimeString();
        setChartData((prevChartData) => {
          // Function to update a dataset
          const updateDataset = (dataset, newValue) => {
            const newData = [...dataset.data, newValue];
            if (newData.length > 20) newData.shift(); // Keep only the last 20 data points
            return { ...dataset, data: newData };
          };
          
          const newLabels = [...prevChartData.labels, now];
          if (newLabels.length > 20) newLabels.shift();

          return {
            labels: newLabels,
            datasets: [
              updateDataset(prevChartData.datasets[0], fetchedData.Battery),
              updateDataset(prevChartData.datasets[1], fetchedData.Voltage),
              updateDataset(prevChartData.datasets[2], fetchedData.Current),
              updateDataset(prevChartData.datasets[3], Number(fetchedData.Mixer)),
            ],
          };
        });
      }
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, []);

  // Configuration options for the chart
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
            color: '#ffffff'
        }
      },
      title: {
        display: true,
        text: 'Real-Time Electricity Generation',
        color: '#ffffff',
        font: {
            size: 18
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
            color: '#e0e0e0'
        },
        grid: {
            color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      x: {
        ticks: {
            color: '#e0e0e0'
        },
        grid: {
            color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    },
  };

  return (
    <div className="dashboard-container">
      <h1>Electricity Generation Dashboard</h1>
      <div className="card-grid">
        <div className="data-card">
          <h2>Battery</h2>
          <p>{data.Battery}%</p>
        </div>
        <div className="data-card">
          <h2>Voltage</h2>
          <p>{data.Voltage} V</p>
        </div>
        <div className="data-card">
          <h2>Current</h2>
          <p>{data.Current} A</p>
        </div>
        <div className="data-card">
          <h2>Mixer</h2>
          <p>{data.Mixer}</p>
        </div>
      </div>
      <div className="chart-container">
        <Line options={options} data={chartData} />
      </div>
    </div>
  );
};

export default Dashboard;
