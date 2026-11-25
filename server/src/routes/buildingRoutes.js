const express = require("express");

const {
  getBuildings,
  getBuildingById,
  createBuilding,
  updateBuilding,
  deleteBuilding,
} = require("../controllers/buildingController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect, authorize("owner"));

router.route("/").get(getBuildings).post(createBuilding);

router
  .route("/:id")
  .get(getBuildingById)
  .put(updateBuilding)
  .delete(deleteBuilding);

module.exports = router;