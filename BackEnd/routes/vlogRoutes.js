import express from "express";
import mongoose from "mongoose";
import Vlog from "../models/Vlog.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

const ALLOWED_CATEGORIES = ["Tech", "Campus", "Tutorials"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateVlogPayload(body) {
  const title = (body.title || "").trim();
  const description = (body.description || "").trim();
  const videoUrl = (body.videoUrl || "").trim();
  const thumbnailUrl = (body.thumbnailUrl || "").trim();
  const category = (body.category || "Tech").trim();

  if (!title || !description || !videoUrl || !thumbnailUrl) {
    return {
      error: "Title, description, video URL, and thumbnail URL are required.",
    };
  }

  if (!isValidHttpUrl(videoUrl)) {
    return {
      error: "Video URL must start with http:// or https://.",
    };
  }

  if (!isValidHttpUrl(thumbnailUrl)) {
    return {
      error: "Thumbnail URL must start with http:// or https://.",
    };
  }

  if (!ALLOWED_CATEGORIES.includes(category)) {
    return {
      error: "Category must be Tech, Campus, or Tutorials.",
    };
  }

  return {
    data: { title, description, videoUrl, thumbnailUrl, category },
  };
}

router.get("/", async function handleGetVlogs(req, res) {
  try {
    const query = {};
    const category = (req.query.category || "").trim();
    const search = (req.query.search || "").trim();

    if (category && ALLOWED_CATEGORIES.includes(category)) {
      query.category = category;
    }

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), "i");
      query.$or = [{ title: safePattern }, { description: safePattern }];
    }

    const vlogs = await Vlog.find(query)
      .populate("author", "username avatarUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({ vlogs });
  } catch (error) {
    console.error("Get vlogs error:", error.message);
    return res.status(500).json({
      message: "Could not load vlogs.",
    });
  }
});

// Registered before /:id so "/mine" is never treated as a vlog ObjectId.
router.get("/mine", requireAuth, async function handleGetMyVlogs(req, res) {
  try {
    const vlogs = await Vlog.find({ author: req.userId })
      .populate("author", "username avatarUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({ vlogs });
  } catch (error) {
    console.error("Get my vlogs error:", error.message);
    return res.status(500).json({
      message: "Could not load your vlogs.",
    });
  }
});

router.post("/", requireAuth, async function handleCreateVlog(req, res) {
  try {
    const { data, error } = validateVlogPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const created = await Vlog.create({
      ...data,
      author: req.userId,
    });

    const populated = await created.populate("author", "username avatarUrl");

    return res.status(201).json({
      message: "Vlog published successfully.",
      vlog: populated,
    });
  } catch (error) {
    console.error("Create vlog error:", error.message);
    return res.status(500).json({
      message: "Could not create vlog.",
    });
  }
});

router.get("/:id", async function handleGetVlogById(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid vlog ID format.",
      });
    }

    const vlog = await Vlog.findById(id).populate(
      "author",
      "username avatarUrl"
    );

    if (!vlog) {
      return res.status(404).json({
        message: "Vlog not found.",
      });
    }

    return res.status(200).json({ vlog });
  } catch (error) {
    console.error("Get vlog detail error:", error.message);
    return res.status(500).json({
      message: "Could not load vlog details.",
    });
  }
});

router.put("/:id", requireAuth, async function handleUpdateVlog(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid vlog ID format.",
      });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({
        message: "Vlog not found.",
      });
    }

    if (vlog.author.toString() !== req.userId) {
      return res.status(403).json({
        message: "You can only edit your own vlogs.",
      });
    }

    const { data, error } = validateVlogPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    vlog.title = data.title;
    vlog.description = data.description;
    vlog.videoUrl = data.videoUrl;
    vlog.thumbnailUrl = data.thumbnailUrl;
    vlog.category = data.category;

    await vlog.save();
    const populated = await vlog.populate("author", "username avatarUrl");

    return res.status(200).json({
      message: "Vlog updated successfully.",
      vlog: populated,
    });
  } catch (error) {
    console.error("Update vlog error:", error.message);
    return res.status(500).json({
      message: "Could not update vlog.",
    });
  }
});

router.delete("/:id", requireAuth, async function handleDeleteVlog(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid vlog ID format.",
      });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({
        message: "Vlog not found.",
      });
    }

    if (vlog.author.toString() !== req.userId) {
      return res.status(403).json({
        message: "You can only delete your own vlogs.",
      });
    }

    await vlog.deleteOne();

    return res.status(200).json({
      message: "Vlog deleted successfully.",
    });
  } catch (error) {
    console.error("Delete vlog error:", error.message);
    return res.status(500).json({
      message: "Could not delete vlog.",
    });
  }
});

export default router;
