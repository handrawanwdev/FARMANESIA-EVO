'use strict';

/**
 * Authentication and Authorization Middleware
 * Provides middleware functions for user authentication and permission checks
 */

import { getServerSession } from "next-auth/next";
import { authOptions } from "../pages/api/auth/[...nextauth]";
import permissionService from "../services/permissions";
import models from "../models";

// Initialize permission service with models
const permissions = permissionService(models);

/**
 * Middleware to check if user is authenticated
 * @param {function} handler - Next.js API route handler
 * @returns {function} - Middleware wrapped handler
 */
export const withAuth = (handler) => {
  return async (req, res) => {
    try {
      const session = await getServerSession(req, res, authOptions);

      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: "Unauthorized: User not authenticated",
          error: "AUTH_REQUIRED" 
        });
      }

      // Add user to request object
      req.user = session.user;
      return handler(req, res);
    } catch (error) {
      console.error("Authentication middleware error:", error);
      return res.status(500).json({ 
        success: false, 
        message: "Internal server error during authentication",
        error: "SERVER_ERROR" 
      });
    }
  };
};

/**
 * Middleware to check if user has required permissions
 * @param {string} resource - The resource being accessed
 * @param {string} action - The action being performed
 * @returns {function} - Middleware function
 */
export const withPermission = (resource, action) => {
  return (handler) => {
    return withAuth(async (req, res) => {
      try {
        // User is already authenticated by withAuth
        const userId = req.user.id;
        
        // Get context from request body and query
        const context = {
          ...req.body,
          ...req.query,
          user: req.user
        };

        const hasPermission = await permissions.hasPermission(
          userId,
          resource,
          action,
          context
        );

        if (!hasPermission) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: Insufficient permissions",
            error: "PERMISSION_DENIED"
          });
        }

        return handler(req, res);
      } catch (error) {
        console.error("Permission middleware error:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error during permission check",
          error: "SERVER_ERROR"
        });
      }
    });
  };
};

/**
 * Middleware to check if user has a specific role
 * @param {Array|string} roles - Required role(s) - can be a string or array of strings
 * @returns {function} - Middleware function
 */
export const withRole = (roles) => {
  return (handler) => {
    return withAuth(async (req, res) => {
      try {
        const userId = req.user.id;
        const user = await models.User.findByPk(userId, {
          include: [{
            model: models.Role,
            as: 'role'
          }]
        });

        if (!user || !user.role) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: No role assigned",
            error: "ROLE_REQUIRED"
          });
        }

        const userRole = user.role.name;
        const requiredRoles = Array.isArray(roles) ? roles : [roles];

        if (!requiredRoles.includes(userRole)) {
          return res.status(403).json({
            success: false,
            message: "Forbidden: Insufficient role",
            error: "ROLE_DENIED"
          });
        }

        return handler(req, res);
      } catch (error) {
        console.error("Role middleware error:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error during role check",
          error: "SERVER_ERROR"
        });
      }
    });
  };
};
