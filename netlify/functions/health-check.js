/**
 * Health check endpoint for Farmanesia-EVO
 * This serverless function returns basic deployment information
 */
exports.handler = async (event, context) => {
  const timestamp = new Date().toISOString();
  const environment = process.env.NODE_ENV || 'development';
  
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type'
    },
    body: JSON.stringify({
      status: 'online',
      environment: environment,
      timestamp: timestamp,
      service: 'Farmanesia-EVO',
      version: '1.0.0'
    })
  };
};
