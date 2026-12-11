'use strict';

const crypto = require('crypto');

const ACQUISITION_URL = process.env.ACQUISITION_SERVICE_URL || 'http://localhost:3001';
const PREDICTION_URL = process.env.PREDICTION_SERVICE_URL || 'http://localhost:3002';

async function execute() {
  const correlationId = crypto.randomUUID();

  // 1. Llamar a acquisition-service (POST /samples)
  let acquireResponse;
  try {
    acquireResponse = await fetch(`${ACQUISITION_URL}/samples`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
  } catch (err) {
    const error = new Error(`No se pudo conectar con acquisition-service: ${err.message}`);
    error.status = 502;
    throw error;
  }

  if (!acquireResponse.ok) {
    const error = new Error(`Error en acquisition-service (${acquireResponse.status})`);
    error.status = 502;
    throw error;
  }

  const sampleData = await acquireResponse.json();
  const { dataId, features } = sampleData;

  // 2. Llamar a prediction-service (POST /predictions)
  let predictResponse;
  try {
    predictResponse = await fetch(`${PREDICTION_URL}/predictions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        features,
        meta: {
          dataId,
          source: 'orchestrator',
          correlationId
        }
      })
    });
  } catch (err) {
    const error = new Error(`No se pudo conectar con prediction-service: ${err.message}`);
    error.status = 502;
    throw error;
  }

  if (!predictResponse.ok) {
    const error = new Error(`Error en prediction-service (${predictResponse.status})`);
    error.status = 502;
    throw error;
  }

  const predictionData = await predictResponse.json();

  // 3. Devolver el objeto consolidado según el contrato
  return {
    dataId,
    predictionId: predictionData.predictionId,
    prediction: predictionData.prediction,
    timestamp: predictionData.timestamp || new Date().toISOString()
  };
}

module.exports = {
  execute
};