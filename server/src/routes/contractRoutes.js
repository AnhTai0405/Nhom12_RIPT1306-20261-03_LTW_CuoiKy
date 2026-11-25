
const express = require("express");

const {
  getContracts,
  getContractById,
  createContract,
  updateContract,
} = require("../controllers/contractController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("owner"));

router.get("/", getContracts);
router.get("/:id", getContractById);
router.post("/", createContract);
router.put("/:id", updateContract);

module.exports = router;
