const express = require("express");
const router = express.Router();

const Destination = require("../models/Destination");

const emitTravelEvent = (req, eventName, payload) => {
  const io = req.app.get("io");
  if (io) {
    io.emit(eventName, payload);
  }
};

// 1. Get all destinations
router.get("/", async (req, res) => {
  try {
    const destinations = await Destination.find();

    res.status(200).json({
      success: true,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 2. Search destination by name
router.get("/search", async (req, res) => {
  try {
    const search = req.query.name;

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Please enter a destination name"
      });
    }

    const destinations = await Destination.find({
      name: { $regex: search, $options: "i" }
    });

    res.status(200).json({
      success: true,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 3. Add a new destination (with Socket.IO real-time notification)
router.post("/", async (req, res) => {
  try {
    const {
      name,
      location,
      description,
      image,
      estimatedBudget,
      category
    } = req.body;

    const newDestination = new Destination({
      name,
      location,
      description,
      image,
      estimatedBudget,
      category
    });

    const savedDestination = await newDestination.save();

    emitTravelEvent(req, "destination:updated", {
      action: "created",
      destination: savedDestination
    });
    emitTravelEvent(req, "travel:notification", {
      id: `dest-add-${savedDestination._id}`,
      type: "destination",
      title: "New Destination Added",
      message: `${savedDestination.name} (${savedDestination.location}) is now live.`,
      timestamp: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: "Destination added successfully",
      data: savedDestination
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// 4. Delete destination by ID (with Socket.IO real-time notification)
router.delete("/:id", async (req, res) => {
  try {
    const deletedDestination = await Destination.findByIdAndDelete(
      req.params.id
    );

    if (!deletedDestination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found"
      });
    }

    emitTravelEvent(req, "destination:updated", {
      action: "deleted",
      destinationId: req.params.id
    });
    emitTravelEvent(req, "travel:notification", {
      id: `dest-del-${req.params.id}-${Date.now()}`,
      type: "warning",
      title: "Destination Removed",
      message: `${deletedDestination.name} was removed from TravelMate.`,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: "Destination deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Export router
module.exports = router;
