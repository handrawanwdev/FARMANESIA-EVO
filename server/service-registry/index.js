require('dotenv').config();
const Consul = require('consul');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 8500;
const consul = new Consul({
  host: process.env.CONSUL_HOST || 'localhost',
  port: process.env.CONSUL_PORT || 8500
});

app.use(express.json());

// Register a service
app.post('/register', async (req, res) => {
  try {
    const { name, id, address, port, tags = [] } = req.body;
    
    if (!name || !address || !port) {
      return res.status(400).json({
        success: false,
        message: 'Nama, alamat, dan port service diperlukan'
      });
    }
    
    const serviceId = id || `${name}-${address}-${port}`;
    
    await consul.agent.service.register({
      name,
      id: serviceId,
      address,
      port: parseInt(port),
      tags,
      check: {
        http: `http://${address}:${port}/health`,
        interval: '15s',
        timeout: '5s'
      }
    });
    
    console.log(`Service ${name} registered with ID ${serviceId}`);
    
    res.status(201).json({
      success: true,
      message: `Service ${name} berhasil didaftarkan`,
      data: { id: serviceId }
    });
  } catch (error) {
    console.error('Error registering service:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendaftarkan service',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Deregister a service
app.delete('/deregister/:serviceId', async (req, res) => {
  try {
    const { serviceId } = req.params;
    
    await consul.agent.service.deregister(serviceId);
    console.log(`Service ${serviceId} deregistered`);
    
    res.status(200).json({
      success: true,
      message: `Service ${serviceId} berhasil dihapus dari registry`
    });
  } catch (error) {
    console.error('Error deregistering service:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus service dari registry',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get service by name
app.get('/services/:serviceName', async (req, res) => {
  try {
    const { serviceName } = req.params;
    const result = await consul.catalog.service.nodes(serviceName);
    
    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Service ${serviceName} tidak ditemukan`
      });
    }
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error getting service:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan informasi service',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all services
app.get('/services', async (req, res) => {
  try {
    const result = await consul.catalog.service.list();
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error getting services:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mendapatkan daftar service',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service Registry is running',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Service Registry running on port ${PORT}`);
});

module.exports = app;
