'use strict';

const orchestratorService = require('../services/orchestrator.service');

// GET /health
function health(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'orchestrator-service'
  });
}

// POST /executions
async function execute(req, res) {
  try {
    const result = await orchestratorService.execute();
    res.status(200).json(result);
  } catch (err) {
    const statusCode = err.status || 500;
    res.status(statusCode).json({
      error: err.message
    });
  }
}

module.exports = {
  health,
  execute
};