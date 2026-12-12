/**
 * Enforces server-verified resource ownership permissions after JWT authentication.
 * Must always follow the `protect` middleware.
 *
 * Usage:
 *   // Protect a route so only the resource owner (or admin) can access it:
 *   router.get("/:id", protect, authorize.verifyResourceOwnership("Product", "seller"));
 *   router.get("/:id", protect, authorize.verifyResourceOwnership("Harvest", "farmer"));
 *   router.get("/:id", protect, authorize.verifyResourceOwnership("Order", "user"));
 *
 * Admins (role === "admin") bypass the ownership check.
 * Non-admin users who don't match the expected owner field receive 403 Forbidden.
 */

function verifyResourceOwnership(modelName, ownerField = "farmer") {
  return async (req, res, next) => {
    try {
      // Admins bypass ownership check entirely
      if (req.user && req.user.role === "admin") {
        return next();
      }

      // If user is not authenticated or has no role, deny access
      if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const resourceId = req.params.id;
      if (!resourceId) {
        return res.status(400).json({ error: "Resource ID is required" });
      }

      // Import the model dynamically based on modelName
      let Model;
      try {
        Model = require(`../modules/${modelName.toLowerCase()}/${modelName.toLowerCase()}.model`);
        // Fallback: try the direct path if the module hasn't been cached
        if (!Model) {
          Model = require(`../modules/${modelName}/${modelName}.model`);
        }
      } catch (err) {
        return res.status(500).json({ error: `Model ${modelName} could not be loaded` });
      }

      const resource = await Model.findById(resourceId);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      // Check if the resource's owner field matches the authenticated user
      const ownerId = resource[ownerField];
      if (!ownerId) {
        return res.status(403).json({ error: "Resource has no owner field for permission check" });
      }

      const ownerIdString = ownerId.toString();
      const userIdString = req.user.id.toString();

      if (ownerIdString !== userIdString) {
        return res.status(403).json({
          error: "Access denied: you do not own this resource",
        });
      }

      // Attach the resource to req for downstream use if needed
      req.resource = resource;

      next();
    } catch (err) {
      console.error("[authorize-error]", err.message);
      return res.status(500).json({ error: "Authorization check failed" });
    }
  };
}

module.exports = { verifyResourceOwnership };