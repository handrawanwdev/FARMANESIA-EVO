const { v4: uuidv4 } = require('uuid');

/**
 * Log an audit event to the database
 * @param {Object} connection Database connection
 * @param {string} userId User ID
 * @param {string} username Username
 * @param {string} action Action performed (create, update, delete, etc.)
 * @param {string} entity Entity type (receipt, product, etc.)
 * @param {string} entityId Entity ID
 * @param {string} details Description of the event
 * @param {Object} metadata Additional data about the event
 * @param {string} ipAddress User's IP address
 * @param {string} branchId Branch ID
 * @returns {Promise<string>} ID of the created audit log
 */
async function logAuditEvent(
  connection,
  userId,
  username,
  action,
  entity,
  entityId,
  details,
  metadata = {},
  ipAddress = '127.0.0.1',
  branchId = null
) {
  try {
    const id = uuidv4();
    
    // Determine which audit log table to use based on entity
    let tableName = 'system_audit_logs'; // Default audit log table
    
    if (entity === 'receipt') {
      tableName = 'inventory_receipt_audit_logs';
    } else if (entity === 'product' || entity === 'stock') {
      tableName = 'inventory_product_audit_logs';
    } else if (entity === 'purchase_order') {
      tableName = 'purchasing_audit_logs';
    } else if (entity === 'invoice' || entity === 'payment') {
      tableName = 'finance_audit_logs';
    }
    
    // Insert into appropriate audit log table
    await connection.query(
      `INSERT INTO ${tableName} (
        id, timestamp, user_id, username, action, entity, entity_id,
        details, metadata, ip_address, branch_id
      ) VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        username,
        action,
        entity,
        entityId,
        details,
        JSON.stringify(metadata),
        ipAddress,
        branchId
      ]
    );
    
    return id;
  } catch (error) {
    console.error('Error logging audit event:', error);
    
    // If audit logging fails, we don't want to stop the main operation
    return null;
  }
}

/**
 * Get audit logs for a specific entity
 * @param {Object} pool Database pool
 * @param {string} entityId Entity ID
 * @param {string} entity Entity type
 * @param {string} module Module (inventory, finance, etc.)
 * @returns {Promise<Array>} Array of audit logs
 */
async function getEntityAuditLogs(pool, entityId, entity, module = null) {
  try {
    // Determine which audit log table to query based on entity and module
    let tableName = 'system_audit_logs'; // Default audit log table
    
    if (entity === 'receipt' || module === 'inventory') {
      tableName = 'inventory_receipt_audit_logs';
    } else if ((entity === 'product' || entity === 'stock') || module === 'inventory') {
      tableName = 'inventory_product_audit_logs';
    } else if (entity === 'purchase_order' || module === 'purchasing') {
      tableName = 'purchasing_audit_logs';
    } else if ((entity === 'invoice' || entity === 'payment') || module === 'finance') {
      tableName = 'finance_audit_logs';
    }
    
    // Build query conditions
    let whereClause = 'entity_id = ?';
    const params = [entityId];
    
    if (entity && entity !== '*') {
      whereClause += ' AND entity = ?';
      params.push(entity);
    }
    
    // Execute query
    const [logs] = await pool.query(
      `SELECT * FROM ${tableName} WHERE ${whereClause} ORDER BY timestamp DESC`,
      params
    );
    
    // Parse metadata JSON
    return logs.map(log => ({
      ...log,
      metadata: log.metadata ? JSON.parse(log.metadata) : {}
    }));
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
}

module.exports = {
  logAuditEvent,
  getEntityAuditLogs
};
